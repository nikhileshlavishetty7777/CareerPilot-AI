from fastapi import APIRouter, Depends
from app.core.security import get_current_user
from app.schemas.schemas import SalaryRequest, InterviewRequest, CareerCompareRequest
from app.services.ai_service import AIService
from sqlalchemy.orm import Session
from app.db.database import get_db

router = APIRouter(prefix="/ai", tags=["AI Tools"])
ai = AIService()


@router.post("/recommendations")
def get_recommendations(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    from app.models.recommendation import Recommendation
    latest = db.query(Recommendation).filter_by(user_id=current_user.id).order_by(Recommendation.generated_at.desc()).first()
    if latest:
        return {"careers": latest.careers, "generated_at": latest.generated_at}
    # Generate fresh
    user_profile = {"skills": current_user.skills or [], "experience": current_user.years_experience, "current_role": current_user.current_role}
    careers = ai.get_career_recommendations({}, user_profile)
    rec = Recommendation(user_id=current_user.id, careers=careers)
    db.add(rec)
    db.commit()
    return {"careers": careers, "generated_at": rec.generated_at}


@router.post("/salary")
def salary_insights(data: SalaryRequest, current_user=Depends(get_current_user)):
    result = ai.get_salary_insights(data.job_title, data.country, data.years_experience, data.skills)
    return result


@router.post("/interview-questions")
def interview_questions(data: InterviewRequest, current_user=Depends(get_current_user)):
    questions = ai.generate_interview_questions(data.job_title, data.difficulty, data.count)
    return {"questions": questions, "job_title": data.job_title, "count": len(questions)}


@router.post("/compare-careers")
def compare_careers(data: CareerCompareRequest, current_user=Depends(get_current_user)):
    skills = data.user_skills or current_user.skills or []
    return ai.compare_careers(data.career1, data.career2, skills)


@router.post("/skill-gap")
def skill_gap(target_career: str, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    skills = current_user.skills or []
    return ai.analyze_skill_gap(target_career, skills)


@router.get("/skill-gap")
def skill_gap_get(target_career: str, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    skills = current_user.skills or []
    return ai.analyze_skill_gap(target_career, skills)
