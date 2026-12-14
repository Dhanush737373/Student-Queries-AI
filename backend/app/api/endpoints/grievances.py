import random
import string
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.api.deps import get_current_user, get_current_admin
from app.models.models import Grievance, User
from app.schemas.schemas import GrievanceCreate, GrievanceOut, GrievanceStatusUpdate

router = APIRouter()

def generate_tracking_id() -> str:
    year = datetime.utcnow().year
    suffix = ''.join(random.choices(string.ascii_uppercase + string.digits, k=5))
    return f"GRV-{year}-{suffix}"

@router.post("/submit", response_model=GrievanceOut)
def submit_grievance(
    g_in: GrievanceCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    tracking_id = generate_tracking_id()
    while db.query(Grievance).filter(Grievance.tracking_id == tracking_id).first():
        tracking_id = generate_tracking_id()

    grievance = Grievance(
        tracking_id=tracking_id,
        user_id=current_user.id,
        category=g_in.category,
        title=g_in.title,
        description=g_in.description,
        status="Pending"
    )
    db.add(grievance)
    db.commit()
    db.refresh(grievance)

    return GrievanceOut(
        id=grievance.id,
        tracking_id=grievance.tracking_id,
        user_id=grievance.user_id,
        category=grievance.category,
        title=grievance.title,
        description=grievance.description,
        status=grievance.status,
        admin_response=grievance.admin_response,
        created_at=grievance.created_at,
        updated_at=grievance.updated_at,
        user_name=current_user.full_name
    )

@router.get("/my", response_model=List[GrievanceOut])
def get_student_grievance_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    grievances = db.query(Grievance).filter(Grievance.user_id == current_user.id).order_by(Grievance.created_at.desc()).all()
    return [
        GrievanceOut(
            id=g.id,
            tracking_id=g.tracking_id,
            user_id=g.user_id,
            category=g.category,
            title=g.title,
            description=g.description,
            status=g.status,
            admin_response=g.admin_response,
            created_at=g.created_at,
            updated_at=g.updated_at,
            user_name=current_user.full_name
        )
        for g in grievances
    ]

@router.get("/track/{tracking_id}", response_model=GrievanceOut)
def track_grievance_by_id(tracking_id: str, db: Session = Depends(get_db)):
    g = db.query(Grievance).filter(Grievance.tracking_id == tracking_id.upper()).first()
    if not g:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No grievance record found with tracking ID: {tracking_id}"
        )
    return GrievanceOut(
        id=g.id,
        tracking_id=g.tracking_id,
        user_id=g.user_id,
        category=g.category,
        title=g.title,
        description=g.description,
        status=g.status,
        admin_response=g.admin_response,
        created_at=g.created_at,
        updated_at=g.updated_at,
        user_name=g.user.full_name if g.user else "Anonymous Student"
    )

@router.patch("/{grievance_id}/status", response_model=GrievanceOut)
def update_grievance_status(
    grievance_id: int,
    update_data: GrievanceStatusUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    g = db.query(Grievance).filter(Grievance.id == grievance_id).first()
    if not g:
        raise HTTPException(status_code=404, detail="Grievance record not found.")

    g.status = update_data.status
    if update_data.admin_response:
        g.admin_response = update_data.admin_response
    db.commit()
    db.refresh(g)

    return GrievanceOut(
        id=g.id,
        tracking_id=g.tracking_id,
        user_id=g.user_id,
        category=g.category,
        title=g.title,
        description=g.description,
        status=g.status,
        admin_response=g.admin_response,
        created_at=g.created_at,
        updated_at=g.updated_at,
        user_name=g.user.full_name if g.user else "Student"
    )
