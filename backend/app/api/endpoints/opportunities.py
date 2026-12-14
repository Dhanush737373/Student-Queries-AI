import json
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.api.deps import get_current_admin
from app.models.models import Opportunity, User
from app.schemas.schemas import OpportunityOut, OpportunityCreate

router = APIRouter()

@router.get("/", response_model=List[OpportunityOut])
def list_opportunities(
    type: Optional[str] = Query(None, description="Filter by type (hackathon, internship, scholarship, workshop, competition)"),
    skill: Optional[str] = Query(None, description="Filter by required skill keyword"),
    search: Optional[str] = Query(None, description="Search term for title or organizer"),
    db: Session = Depends(get_db)
):
    q = db.query(Opportunity).filter(Opportunity.is_active == True)
    
    if type and type != "all":
        q = q.filter(Opportunity.type == type.lower())
    
    if search:
        s_filter = f"%{search}%"
        q = q.filter(Opportunity.title.ilike(s_filter) | Opportunity.organizer.ilike(s_filter))

    opportunities = q.order_by(Opportunity.created_at.desc()).all()
    results = []
    
    for opp in opportunities:
        skills = json.loads(opp.required_skills or "[]")
        if skill and skill.lower() not in [s.lower() for s in skills]:
            continue

        results.append(OpportunityOut(
            id=opp.id,
            title=opp.title,
            type=opp.type,
            organizer=opp.organizer,
            deadline=opp.deadline,
            eligibility=opp.eligibility,
            required_skills=skills,
            stipend_or_prize=opp.stipend_or_prize,
            link=opp.link,
            is_active=opp.is_active,
            created_at=opp.created_at
        ))
    return results

@router.post("/", response_model=OpportunityOut)
def create_opportunity(
    opp_in: OpportunityCreate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    opp = Opportunity(
        title=opp_in.title,
        type=opp_in.type.lower(),
        organizer=opp_in.organizer,
        deadline=opp_in.deadline,
        eligibility=opp_in.eligibility,
        required_skills=json.dumps(opp_in.required_skills),
        stipend_or_prize=opp_in.stipend_or_prize,
        link=opp_in.link,
        is_active=True
    )
    db.add(opp)
    db.commit()
    db.refresh(opp)

    return OpportunityOut(
        id=opp.id,
        title=opp.title,
        type=opp.type,
        organizer=opp.organizer,
        deadline=opp.deadline,
        eligibility=opp.eligibility,
        required_skills=opp_in.required_skills,
        stipend_or_prize=opp.stipend_or_prize,
        link=opp.link,
        is_active=opp.is_active,
        created_at=opp.created_at
    )
