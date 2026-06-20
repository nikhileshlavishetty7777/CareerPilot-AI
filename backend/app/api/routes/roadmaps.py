from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.schemas.schemas import RoadmapCreate, RoadmapResponse, RoadmapProgressUpdate
from app.core.security import get_current_user
from app.models.roadmap import Roadmap
from app.repositories.user_repository import UserRepository
from app.services.ai_service import AIService
from typing import List

router = APIRouter(prefix="/roadmaps", tags=["Roadmaps"])
ai = AIService()


@router.post("/generate", response_model=RoadmapResponse, status_code=201)
def generate_roadmap(data: RoadmapCreate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    skills = current_user.skills or []
    exp = current_user.years_experience or 0
    roadmap_data = ai.generate_roadmap(data.target_career, skills, exp)

    roadmap = Roadmap(
        user_id=current_user.id,
        target_career=data.target_career,
        duration_months=roadmap_data.get("duration_months", 12),
        milestones=roadmap_data.get("milestones", []),
        courses=roadmap_data.get("courses", []),
        projects=roadmap_data.get("projects", []),
        is_active=True,
        progress_percent=0,
    )
    db.add(roadmap)

    repo = UserRepository(db)
    repo.add_points(current_user.id, 20)

    db.commit()
    db.refresh(roadmap)
    return roadmap


@router.get("/my", response_model=List[RoadmapResponse])
def get_my_roadmaps(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return db.query(Roadmap).filter_by(user_id=current_user.id).order_by(Roadmap.created_at.desc()).all()


@router.get("/{roadmap_id}", response_model=RoadmapResponse)
def get_roadmap(roadmap_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    r = db.query(Roadmap).filter_by(id=roadmap_id, user_id=current_user.id).first()
    if not r:
        raise HTTPException(status_code=404, detail="Roadmap not found")
    return r


@router.put("/{roadmap_id}/progress", response_model=RoadmapResponse)
def update_progress(roadmap_id: int, data: RoadmapProgressUpdate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    r = db.query(Roadmap).filter_by(id=roadmap_id, user_id=current_user.id).first()
    if not r:
        raise HTTPException(status_code=404, detail="Roadmap not found")
    r.progress_percent = max(0, min(100, data.progress_percent))
    if data.milestone_updates:
        milestones = r.milestones or []
        for upd in data.milestone_updates:
            for m in milestones:
                if m.get("month") == upd.get("month"):
                    m.update(upd)
        r.milestones = milestones
    db.commit()
    db.refresh(r)
    return r
