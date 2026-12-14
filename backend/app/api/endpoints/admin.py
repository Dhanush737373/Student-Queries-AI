import json
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.api.deps import get_current_admin
from app.models.models import (
    User, StudentProfile, Document, DocumentChunk, Notice, Opportunity,
    Grievance, Conversation, ChatMessage, UnansweredQuery
)
from app.schemas.schemas import AdminStatsOut, DocumentOut, GrievanceOut, UnansweredQueryOut
from app.services.pdf_service import extract_text_from_pdf_bytes
from app.services.rag_service import ingest_document

router = APIRouter()

@router.get("/stats", response_model=AdminStatsOut)
def get_admin_dashboard_stats(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    total_students = db.query(User).filter(User.role == "student").count()
    total_docs = db.query(Document).count()
    total_notices = db.query(Notice).count()
    total_opps = db.query(Opportunity).count()
    pending_grievances = db.query(Grievance).filter(Grievance.status.in_(["Pending", "In Review"])).count()
    unanswered_q = db.query(UnansweredQuery).filter(UnansweredQuery.status == "Pending").count()
    total_conversations = db.query(Conversation).count()

    return AdminStatsOut(
        total_students=total_students,
        total_documents=total_docs,
        total_notices=total_notices,
        total_opportunities=total_opps,
        pending_grievances=pending_grievances,
        unanswered_queries=unanswered_q,
        total_conversations=total_conversations
    )

@router.get("/students")
def get_all_students(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    students = db.query(User).filter(User.role == "student").all()
    results = []
    for s in students:
        p = s.profile
        results.append({
            "id": s.id,
            "full_name": s.full_name,
            "email": s.email,
            "roll_number": p.roll_number if p else "N/A",
            "department": p.department if p else "N/A",
            "semester": p.semester if p else 1,
            "cgpa": p.cgpa if p else 0.0,
            "created_at": s.created_at
        })
    return results

@router.get("/documents", response_model=List[DocumentOut])
def get_documents_registry(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    docs = db.query(Document).order_by(Document.created_at.desc()).all()
    results = []
    for d in docs:
        results.append(DocumentOut(
            id=d.id,
            title=d.title,
            filename=d.filename,
            category=d.category,
            uploaded_by=d.uploaded_by,
            created_at=d.created_at,
            chunks_count=len(d.chunks)
        ))
    return results

@router.post("/documents/upload", response_model=DocumentOut)
async def upload_college_document_for_rag(
    title: str = Form(...),
    category: str = Form("academic"),
    file: UploadFile = File(...),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF format files can be ingested into the college document repository."
        )

    content_bytes = await file.read()
    extracted_text = extract_text_from_pdf_bytes(content_bytes)
    if not extracted_text.strip():
        raise HTTPException(status_code=400, detail="The PDF contained no readable text to index.")

    doc = ingest_document(
        db=db,
        title=title,
        filename=file.filename,
        text=extracted_text,
        category=category,
        uploaded_by=current_admin.full_name
    )

    return DocumentOut(
        id=doc.id,
        title=doc.title,
        filename=doc.filename,
        category=doc.category,
        uploaded_by=doc.uploaded_by,
        created_at=doc.created_at,
        chunks_count=len(doc.chunks)
    )

@router.get("/grievances", response_model=List[GrievanceOut])
def get_all_grievances(
    status_filter: Optional[str] = None,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    q = db.query(Grievance)
    if status_filter and status_filter != "all":
        q = q.filter(Grievance.status == status_filter)
    
    grievances = q.order_by(Grievance.created_at.desc()).all()
    results = []
    for g in grievances:
        results.append(GrievanceOut(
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
        ))
    return results

@router.get("/unanswered-queries", response_model=List[UnansweredQueryOut])
def get_unanswered_queries(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    queries = db.query(UnansweredQuery).order_by(UnansweredQuery.escalated_at.desc()).all()
    return queries

@router.post("/unanswered-queries/{query_id}/resolve")
def resolve_unanswered_query(
    query_id: int,
    payload: dict,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    q = db.query(UnansweredQuery).filter(UnansweredQuery.id == query_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Query record not found")
    
    q.status = "Answered"
    q.resolved_answer = payload.get("resolved_answer", "Answer provided by administration.")
    db.commit()
    return {"message": "Query marked as resolved with official answer."}
