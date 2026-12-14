import json
import os
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.models import Notice, User
from app.schemas.schemas import NoticeOut
from app.services.pdf_service import extract_text_from_pdf_bytes
from app.services.notice_analyzer import analyze_notice_text
from app.services.rag_service import ingest_document

router = APIRouter()

@router.get("/", response_model=List[NoticeOut])
def list_notices(
    query: Optional[str] = None,
    urgent_only: Optional[bool] = False,
    db: Session = Depends(get_db)
):
    q = db.query(Notice)
    if urgent_only:
        q = q.filter(Notice.is_urgent == True)
    if query:
        search_filter = f"%{query}%"
        q = q.filter(Notice.title.ilike(search_filter) | Notice.summary.ilike(search_filter))
    
    notices = q.order_by(Notice.created_at.desc()).all()
    results = []
    for n in notices:
        results.append(NoticeOut(
            id=n.id,
            title=n.title,
            original_filename=n.original_filename,
            summary=n.summary,
            important_dates=json.loads(n.important_dates or "[]"),
            deadlines=json.loads(n.deadlines or "[]"),
            eligibility=n.eligibility,
            venue=n.venue,
            required_actions=json.loads(n.required_actions or "[]"),
            is_urgent=n.is_urgent,
            created_at=n.created_at
        ))
    return results

@router.get("/{notice_id}", response_model=NoticeOut)
def get_notice_details(notice_id: int, db: Session = Depends(get_db)):
    n = db.query(Notice).filter(Notice.id == notice_id).first()
    if not n:
        raise HTTPException(status_code=404, detail="Notice not found")
    return NoticeOut(
        id=n.id,
        title=n.title,
        original_filename=n.original_filename,
        summary=n.summary,
        important_dates=json.loads(n.important_dates or "[]"),
        deadlines=json.loads(n.deadlines or "[]"),
        eligibility=n.eligibility,
        venue=n.venue,
        required_actions=json.loads(n.required_actions or "[]"),
        is_urgent=n.is_urgent,
        created_at=n.created_at
    )

@router.post("/upload", response_model=NoticeOut)
async def upload_and_analyze_notice(
    file: UploadFile = File(...),
    auto_publish: bool = Form(True),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF format files are supported for smart notice analysis."
        )

    try:
        content_bytes = await file.read()
        extracted_text = extract_text_from_pdf_bytes(content_bytes)
        if not extracted_text.strip():
            raise HTTPException(status_code=400, detail="The uploaded PDF contained no extractable text.")
        
        # Smart extraction
        analysis = analyze_notice_text(extracted_text, filename=file.filename)
        
        # Save to database
        notice = Notice(
            title=analysis.get("title", file.filename.replace(".pdf", "")),
            original_filename=file.filename,
            summary=analysis.get("summary", ""),
            important_dates=json.dumps(analysis.get("important_dates", [])),
            deadlines=json.dumps(analysis.get("deadlines", [])),
            eligibility=analysis.get("eligibility", ""),
            venue=analysis.get("venue", ""),
            required_actions=json.dumps(analysis.get("required_actions", [])),
            is_urgent=analysis.get("is_urgent", False)
        )
        db.add(notice)
        db.commit()
        db.refresh(notice)

        # Also index into RAG documents so Chatbot knows about it immediately
        try:
            ingest_document(
                db=db,
                title=f"Notice: {notice.title}",
                filename=file.filename,
                text=extracted_text,
                category="notices",
                uploaded_by=current_user.full_name
            )
        except Exception as e:
            print(f"Notice RAG indexing note: {e}")

        return NoticeOut(
            id=notice.id,
            title=notice.title,
            original_filename=notice.original_filename,
            summary=notice.summary,
            important_dates=analysis.get("important_dates", []),
            deadlines=analysis.get("deadlines", []),
            eligibility=notice.eligibility,
            venue=notice.venue,
            required_actions=analysis.get("required_actions", []),
            is_urgent=notice.is_urgent,
            created_at=notice.created_at
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Notice processing failed: {str(e)}"
        )
