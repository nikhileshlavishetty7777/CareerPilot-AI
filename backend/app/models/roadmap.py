from sqlalchemy import Column, Integer, String, DateTime, JSON, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.database import Base


class Roadmap(Base):
    __tablename__ = "roadmaps"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    target_career = Column(String(200), nullable=False)
    duration_months = Column(Integer, default=12)
    milestones = Column(JSON, default=list)
    courses = Column(JSON, default=list)
    projects = Column(JSON, default=list)
    is_active = Column(Boolean, default=True)
    progress_percent = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", back_populates="roadmaps")
