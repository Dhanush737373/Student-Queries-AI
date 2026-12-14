from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.models.models import Department, Faculty, CampusFacility
from app.schemas.schemas import DepartmentOut, FacultyOut, CampusFacilityOut

router = APIRouter()

@router.get("/departments", response_model=List[DepartmentOut])
def get_departments(db: Session = Depends(get_db)):
    return db.query(Department).all()

@router.get("/faculty", response_model=List[FacultyOut])
def get_faculty_directory(
    department_id: Optional[int] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    q = db.query(Faculty)
    if department_id:
        q = q.filter(Faculty.department_id == department_id)
    if search:
        term = f"%{search}%"
        q = q.filter(Faculty.name.ilike(term) | Faculty.designation.ilike(term) | Faculty.research_interests.ilike(term))
    
    faculty_list = q.all()
    results = []
    for f in faculty_list:
        results.append(FacultyOut(
            id=f.id,
            name=f.name,
            designation=f.designation,
            email=f.email,
            office_room=f.office_room,
            office_hours=f.office_hours,
            research_interests=f.research_interests,
            department_name=f.department.name if f.department else "University Faculty"
        ))
    return results

@router.get("/facilities", response_model=List[CampusFacilityOut])
def get_facilities(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    q = db.query(CampusFacility)
    if category and category != "all":
        q = q.filter(CampusFacility.category == category.lower())
    if search:
        term = f"%{search}%"
        q = q.filter(CampusFacility.name.ilike(term) | CampusFacility.building.ilike(term) | CampusFacility.description.ilike(term))
    return q.all()

@router.get("/search")
def unified_campus_search(q: str = Query(..., min_length=2), db: Session = Depends(get_db)):
    term = f"%{q}%"
    departments = db.query(Department).filter(Department.name.ilike(term) | Department.location.ilike(term)).all()
    faculty = db.query(Faculty).filter(Faculty.name.ilike(term) | Faculty.research_interests.ilike(term)).all()
    facilities = db.query(CampusFacility).filter(CampusFacility.name.ilike(term) | CampusFacility.building.ilike(term)).all()

    return {
        "query": q,
        "departments": [{"id": d.id, "name": d.name, "location": d.location, "hod": d.head_of_dept} for d in departments],
        "faculty": [{"id": f.id, "name": f.name, "designation": f.designation, "office": f.office_room, "email": f.email} for f in faculty],
        "facilities": [{"id": fac.id, "name": fac.name, "category": fac.category, "building": fac.building, "hours": fac.open_hours} for fac in facilities]
    }
