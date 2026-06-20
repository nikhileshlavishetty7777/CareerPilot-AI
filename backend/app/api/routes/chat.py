from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.schemas.schemas import ChatRequest, ChatResponse, ChatSessionResponse
from app.core.security import get_current_user
from app.models.chat import ChatHistory
from app.services.ai_service import AIService
from typing import List
import uuid

router = APIRouter(prefix="/chat", tags=["AI Chat"])
ai = AIService()


@router.post("/message", response_model=ChatResponse)
def send_message(data: ChatRequest, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    session = db.query(ChatHistory).filter_by(session_id=data.session_id, user_id=current_user.id).first()

    if not session:
        session = ChatHistory(
            user_id=current_user.id,
            session_id=data.session_id,
            messages=[],
            title=data.message[:50] + "..." if len(data.message) > 50 else data.message,
        )
        db.add(session)

    messages = session.messages or []
    messages.append({"role": "user", "content": data.message})

    user_context = {
        "name": current_user.full_name,
        "current_role": current_user.current_role,
        "target_career": current_user.target_career,
        "skills": current_user.skills or [],
        "years_experience": current_user.years_experience,
    }

    reply = ai.chat(messages, user_context)
    messages.append({"role": "assistant", "content": reply})
    session.messages = messages

    db.commit()
    db.refresh(session)

    return {"session_id": data.session_id, "reply": reply, "messages": messages}


@router.get("/sessions", response_model=List[ChatSessionResponse])
def get_sessions(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return db.query(ChatHistory).filter_by(user_id=current_user.id).order_by(ChatHistory.updated_at.desc()).limit(20).all()


@router.get("/sessions/{session_id}", response_model=ChatSessionResponse)
def get_session(session_id: str, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    s = db.query(ChatHistory).filter_by(session_id=session_id, user_id=current_user.id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Session not found")
    return s


@router.delete("/sessions/{session_id}")
def delete_session(session_id: str, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    s = db.query(ChatHistory).filter_by(session_id=session_id, user_id=current_user.id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Session not found")
    db.delete(s)
    db.commit()
    return {"message": "Session deleted"}


@router.post("/new-session")
def new_session(current_user=Depends(get_current_user)):
    return {"session_id": str(uuid.uuid4())}
