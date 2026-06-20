from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.db.database import get_db
from app.core.security import get_current_admin
from app.models.user import User
from app.models.assessment import Assessment
from app.models.resume import Resume
from app.models.roadmap import Roadmap
from app.models.chat import ChatHistory
from typing import List
from app.schemas.user import UserResponse

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/stats")
def get_platform_stats(db: Session = Depends(get_db), _admin=Depends(get_current_admin)):
    return {
        "total_users": db.query(func.count(User.id)).scalar(),
        "active_users": db.query(func.count(User.id)).filter(User.is_active == True).scalar(),
        "total_assessments": db.query(func.count(Assessment.id)).scalar(),
        "total_resumes": db.query(func.count(Resume.id)).scalar(),
        "total_roadmaps": db.query(func.count(Roadmap.id)).scalar(),
        "total_chat_sessions": db.query(func.count(ChatHistory.id)).scalar(),
    }


@router.get("/users", response_model=List[UserResponse])
def get_all_users(skip: int = 0, limit: int = 50, db: Session = Depends(get_db), _admin=Depends(get_current_admin)):
    return db.query(User).offset(skip).limit(limit).all()


@router.put("/users/{user_id}/toggle-active")
def toggle_user_active(user_id: int, db: Session = Depends(get_db), _admin=Depends(get_current_admin)):
    user = db.query(User).filter_by(id=user_id).first()
    if not user:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = not user.is_active
    db.commit()
    return {"user_id": user_id, "is_active": user.is_active}


@router.put("/users/{user_id}/toggle-admin")
def toggle_admin(user_id: int, db: Session = Depends(get_db), _admin=Depends(get_current_admin)):
    user = db.query(User).filter_by(id=user_id).first()
    if not user:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="User not found")
    user.is_admin = not user.is_admin
    db.commit()
    return {"user_id": user_id, "is_admin": user.is_admin}
