from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.schemas.schemas import AssessmentCreate, AssessmentResponse
from app.core.security import get_current_user
from app.models.assessment import Assessment
from app.models.recommendation import Recommendation
from app.repositories.user_repository import UserRepository
from app.services.ai_service import AIService
from typing import List

router = APIRouter(prefix="/assessments", tags=["Assessments"])
ai = AIService()

PERSONALITY_MAP = {
    "analytical": "The Analyst",
    "creative": "The Innovator",
    "leadership": "The Leader",
    "collaborative": "The Collaborator",
    "detail": "The Perfectionist",
}


def compute_personality(answers: dict) -> tuple:
    scores = {"analytical": 0, "creative": 0, "leadership": 0, "collaborative": 0, "detail": 0}
    for val in answers.values():
        if isinstance(val, list):
            for v in val:
                if v in scores:
                    scores[v] += 1
        elif isinstance(val, str) and val in scores:
            scores[val] += 1
    top = max(scores, key=scores.get)
    return PERSONALITY_MAP.get(top, "The Explorer"), list(scores.keys())[:3]


@router.post("/submit", response_model=AssessmentResponse, status_code=201)
def submit_assessment(data: AssessmentCreate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    personality_type, top_skills = compute_personality(data.answers)
    assessment = Assessment(
        user_id=current_user.id,
        answers=data.answers,
        personality_type=personality_type,
        top_skills=top_skills,
        score=75.0,
    )
    db.add(assessment)
    db.commit()
    db.refresh(assessment)

    # Generate AI recommendations
    user_profile = {"skills": current_user.skills or [], "experience": current_user.years_experience, "current_role": current_user.current_role}
    careers = ai.get_career_recommendations(data.answers, user_profile)
    rec = Recommendation(user_id=current_user.id, careers=careers, based_on_assessment_id=assessment.id)
    db.add(rec)

    # Award points & badge
    repo = UserRepository(db)
    repo.add_points(current_user.id, 50)
    if len(db.query(Assessment).filter_by(user_id=current_user.id).all()) == 1:
        repo.add_badge(current_user.id, {"id": "first_assessment", "name": "Self-Aware", "icon": "🎯", "earned_at": str(assessment.completed_at)})

    db.commit()
    return assessment


@router.get("/my", response_model=List[AssessmentResponse])
def get_my_assessments(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return db.query(Assessment).filter_by(user_id=current_user.id).order_by(Assessment.completed_at.desc()).all()


@router.get("/{assessment_id}", response_model=AssessmentResponse)
def get_assessment(assessment_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    a = db.query(Assessment).filter_by(id=assessment_id, user_id=current_user.id).first()
    if not a:
        raise HTTPException(status_code=404, detail="Assessment not found")
    return a
