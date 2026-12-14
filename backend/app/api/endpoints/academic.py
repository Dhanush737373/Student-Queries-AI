from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.models import AcademicSchedule, ExamInfo, Assignment, User
from app.schemas.schemas import (
    AttendanceCalcRequest, AttendanceCalcResponse,
    AcademicScheduleOut, ExamInfoOut, AssignmentOut
)
from app.services.attendance_service import calculate_attendance_status

router = APIRouter()

@router.post("/attendance/calculate", response_model=AttendanceCalcResponse)
def calculate_attendance(req: AttendanceCalcRequest):
    result = calculate_attendance_status(
        attended=req.attended_classes,
        total=req.total_classes,
        target=req.target_percentage
    )
    return AttendanceCalcResponse(**result)

@router.get("/timetable", response_model=List[AcademicScheduleOut])
def get_student_timetable(
    semester: int = Query(5),
    department: str = Query("Computer Science & Engineering"),
    day: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    q = db.query(AcademicSchedule).filter(
        AcademicSchedule.semester == semester,
        AcademicSchedule.department == department
    )
    if day:
        q = q.filter(AcademicSchedule.day_of_week.ilike(day))
    return q.all()

@router.get("/exams", response_model=List[ExamInfoOut])
def get_exam_schedule(
    semester: int = Query(5),
    department: str = Query("Computer Science & Engineering"),
    db: Session = Depends(get_db)
):
    return db.query(ExamInfo).filter(
        ExamInfo.semester == semester,
        ExamInfo.department == department
    ).order_by(ExamInfo.exam_date.asc()).all()

@router.get("/assignments", response_model=List[AssignmentOut])
def get_assignments(
    semester: int = Query(5),
    department: str = Query("Computer Science & Engineering"),
    db: Session = Depends(get_db)
):
    return db.query(Assignment).filter(
        Assignment.semester == semester,
        Assignment.department == department
    ).order_by(Assignment.due_date.asc()).all()
