from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.schemas.user import UserCreate, UserLogin, Token, UserResponse, UserUpdate, ForgotPasswordRequest
from app.repositories.user_repository import UserRepository
from app.core.security import verify_password, create_access_token, get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    repo = UserRepository(db)
    if repo.get_by_email(user_data.email):
        raise HTTPException(status_code=400, detail="Email already registered")
    if repo.get_by_username(user_data.username):
        raise HTTPException(status_code=400, detail="Username already taken")
    user = repo.create(user_data)
    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer", "user": user}


@router.post("/login", response_model=Token)
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    repo = UserRepository(db)
    user = repo.get_by_email(credentials.email)
    if not user or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is deactivated")
    repo.update_streak(user.id)
    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer", "user": user}


@router.get("/me", response_model=UserResponse)
def get_me(current_user=Depends(get_current_user)):
    return current_user


@router.put("/me", response_model=UserResponse)
def update_me(update_data: UserUpdate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    repo = UserRepository(db)
    user = repo.update(current_user.id, update_data)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.post("/forgot-password")
def forgot_password(request: ForgotPasswordRequest, db: Session = Depends(get_db)):
    repo = UserRepository(db)
    user = repo.get_by_email(request.email)
    # Always return success to prevent email enumeration
    return {"message": "If this email exists, a reset link has been sent."}


@router.post("/verify-token")
def verify_token(current_user=Depends(get_current_user)):
    return {"valid": True, "user_id": current_user.id}
