from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.schemas.schemas import ResumeResponse
from app.core.security import get_current_user
from app.models.resume import Resume
from app.repositories.user_repository import UserRepository
from app.services.ai_service import AIService
from typing import List
import PyPDF2
import io

router = APIRouter(prefix="/resumes", tags=["Resume"])
ai = AIService()


def extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
        text = ""
        for page in reader.pages:
            text += page.extract_text() or ""
        return text.strip()
    except Exception:
        return ""


@router.post("/upload", response_model=ResumeResponse, status_code=201)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    if file.size and file.size > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size exceeds 5MB")

    file_bytes = await file.read()
    raw_text = extract_text_from_pdf(file_bytes)

    target = current_user.target_career or ""
    analysis = ai.analyze_resume(raw_text, target)

    resume = Resume(
        user_id=current_user.id,
        filename=file.filename,
        raw_text=raw_text[:5000],
        extracted_skills=analysis.get("extracted_skills", []),
        missing_skills=analysis.get("missing_skills", []),
        score=analysis.get("score", 0),
        suggestions=analysis.get("suggestions", []),
        education=analysis.get("education", []),
        experience=analysis.get("experience", []),
        certifications=analysis.get("certifications", []),
    )
    db.add(resume)

    repo = UserRepository(db)
    repo.add_points(current_user.id, 30)

    db.commit()
    db.refresh(resume)
    return resume


@router.get("/my", response_model=List[ResumeResponse])
def get_my_resumes(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return db.query(Resume).filter_by(user_id=current_user.id).order_by(Resume.uploaded_at.desc()).all()


@router.get("/{resume_id}", response_model=ResumeResponse)
def get_resume(resume_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    r = db.query(Resume).filter_by(id=resume_id, user_id=current_user.id).first()
    if not r:
        raise HTTPException(status_code=404, detail="Resume not found")
    return r
