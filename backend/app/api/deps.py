import json
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from jose import jwt, JWTError

from app.core.config import settings
from app.core.database import get_db
from app.core.security import decode_access_token
from app.models.models import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/login")

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    payload = decode_access_token(token)
    if payload is None:
        # Check if Firebase Token
        try:
            import firebase_admin
            from firebase_admin import auth as fb_auth
            decoded_fb = fb_auth.verify_id_token(token)
            email = decoded_fb.get("email")
            if not email:
                raise credentials_exception
            user = db.query(User).filter(User.email == email).first()
            if not user:
                # Auto provision from firebase if valid email
                role = "admin" if email == settings.ADMIN_EMAIL else "student"
                user = User(
                    email=email,
                    hashed_password="firebase_authenticated_account",
                    full_name=decoded_fb.get("name", email.split("@")[0]),
                    role=role
                )
                db.add(user)
                db.commit()
                db.refresh(user)
            return user
        except Exception:
            raise credentials_exception

    user_id = payload.get("sub")
    if user_id is None:
        raise credentials_exception
    
    # Can be user.id or email
    user = None
    if str(user_id).isdigit():
        user = db.query(User).filter(User.id == int(user_id)).first()
    if not user:
        user = db.query(User).filter(User.email == str(user_id)).first()

    if user is None:
        raise credentials_exception
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    return user

def get_current_student(current_user: User = Depends(get_current_user)) -> User:
    return current_user

def get_current_admin(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required. Students are not authorized to perform this operation."
        )
    return current_user
