from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional, List
from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate
from app.core.security import get_password_hash


class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, user_id: int) -> Optional[User]:
        return self.db.query(User).filter(User.id == user_id).first()

    def get_by_email(self, email: str) -> Optional[User]:
        return self.db.query(User).filter(User.email == email).first()

    def get_by_username(self, username: str) -> Optional[User]:
        return self.db.query(User).filter(User.username == username).first()

    def get_all(self, skip: int = 0, limit: int = 100) -> List[User]:
        return self.db.query(User).offset(skip).limit(limit).all()

    def count(self) -> int:
        return self.db.query(func.count(User.id)).scalar()

    def create(self, user_data: UserCreate) -> User:
        hashed_password = get_password_hash(user_data.password)
        db_user = User(
            email=user_data.email,
            username=user_data.username,
            full_name=user_data.full_name,
            hashed_password=hashed_password,
        )
        self.db.add(db_user)
        self.db.commit()
        self.db.refresh(db_user)
        return db_user

    def update(self, user_id: int, user_data: UserUpdate) -> Optional[User]:
        user = self.get_by_id(user_id)
        if not user:
            return None
        update_data = user_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(user, field, value)
        self.db.commit()
        self.db.refresh(user)
        return user

    def update_streak(self, user_id: int) -> Optional[User]:
        from datetime import datetime, timedelta
        user = self.get_by_id(user_id)
        if not user:
            return None
        now = datetime.utcnow()
        if user.last_active:
            diff = (now - user.last_active.replace(tzinfo=None)).days
            if diff == 1:
                user.streak_days += 1
            elif diff > 1:
                user.streak_days = 1
        else:
            user.streak_days = 1
        user.last_active = now
        self.db.commit()
        self.db.refresh(user)
        return user

    def add_points(self, user_id: int, points: int) -> Optional[User]:
        user = self.get_by_id(user_id)
        if not user:
            return None
        user.total_points += points
        self.db.commit()
        self.db.refresh(user)
        return user

    def add_badge(self, user_id: int, badge: dict) -> Optional[User]:
        user = self.get_by_id(user_id)
        if not user:
            return None
        badges = user.badges or []
        if badge not in badges:
            badges.append(badge)
            user.badges = badges
            self.db.commit()
            self.db.refresh(user)
        return user

    def delete(self, user_id: int) -> bool:
        user = self.get_by_id(user_id)
        if not user:
            return False
        self.db.delete(user)
        self.db.commit()
        return True
