import re

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user, row_to_dict
from app.models import User, UserProfile
from app.schemas import LoginIn, RegisterIn, TokenOut
from app.security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["Authentication"])
EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


@router.post("/register", response_model=TokenOut)
def register(body: RegisterIn, db: Session = Depends(get_db)):
    email = body.email.strip().lower()
    if not EMAIL_RE.match(email):
        raise HTTPException(422, "Invalid email address")
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(409, "An account with this email already exists")
    password_hash, salt = hash_password(body.password)
    user = User(name=body.name.strip(), email=email, password_hash=password_hash, salt=salt)
    user.profile = UserProfile()
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token(str(user.id))
    return TokenOut(access_token=token, user=row_to_dict(user))


@router.post("/login", response_model=TokenOut)
def login(body: LoginIn, db: Session = Depends(get_db)):
    email = body.email.strip().lower()
    user = db.scalar(select(User).where(User.email == email))
    if not user or not verify_password(body.password, user.password_hash, user.salt):
        raise HTTPException(401, "Incorrect email or password")
    token = create_access_token(str(user.id))
    return TokenOut(access_token=token, user=row_to_dict(user))


@router.get("/me")
def me(user: User = Depends(get_current_user)):
    data = row_to_dict(user)
    if user.profile:
        data["profile"] = row_to_dict(user.profile, exclude={"user_id"})
    return data
