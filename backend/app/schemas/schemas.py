from pydantic import BaseModel
from typing import Optional, List, Any, Dict
from datetime import datetime


# Assessment Schemas
class AssessmentCreate(BaseModel):
    answers: Dict[str, Any]


class AssessmentResponse(BaseModel):
    id: int
    user_id: int
    answers: Dict[str, Any]
    personality_type: Optional[str] = None
    top_skills: List[str] = []
    interests: List[str] = []
    work_style: Optional[str] = None
    score: float = 0.0
    completed_at: datetime

    class Config:
        from_attributes = True


# Resume Schemas
class ResumeResponse(BaseModel):
    id: int
    user_id: int
    filename: str
    extracted_skills: List[str] = []
    missing_skills: List[str] = []
    score: float = 0.0
    suggestions: List[str] = []
    education: List[Any] = []
    experience: List[Any] = []
    certifications: List[str] = []
    uploaded_at: datetime

    class Config:
        from_attributes = True


# Roadmap Schemas
class RoadmapCreate(BaseModel):
    target_career: str


class RoadmapResponse(BaseModel):
    id: int
    user_id: int
    target_career: str
    duration_months: int
    milestones: List[Any] = []
    courses: List[Any] = []
    projects: List[Any] = []
    is_active: bool
    progress_percent: int
    created_at: datetime

    class Config:
        from_attributes = True


class RoadmapProgressUpdate(BaseModel):
    progress_percent: int
    milestone_updates: Optional[List[Dict[str, Any]]] = None


# Chat Schemas
class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    session_id: str
    message: str


class ChatResponse(BaseModel):
    session_id: str
    reply: str
    messages: List[ChatMessage]


class ChatSessionResponse(BaseModel):
    id: int
    session_id: str
    title: Optional[str] = None
    messages: List[ChatMessage] = []
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Recommendation Schemas
class RecommendationResponse(BaseModel):
    id: int
    user_id: int
    careers: List[Any] = []
    generated_at: datetime

    class Config:
        from_attributes = True


# Salary Schemas
class SalaryRequest(BaseModel):
    job_title: str
    country: str
    years_experience: int = 0
    skills: List[str] = []


# Interview Schemas
class InterviewRequest(BaseModel):
    job_title: str
    difficulty: str = "medium"
    count: int = 10


# Career Comparison Schemas
class CareerCompareRequest(BaseModel):
    career1: str
    career2: str
    user_skills: List[str] = []
