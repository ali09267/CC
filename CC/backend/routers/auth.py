
from datetime import datetime, timedelta, timezone
import os

from fastapi import APIRouter, Depends, HTTPException, Response, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models import User, AuthSession
from schemas import RegisterRequest, LoginRequest, UserOut
from security import (
    hash_password,
    verify_password,
    create_session_token,
    hash_session_token,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

COOKIE_NAME = "campus_gig_session"
SESSION_DAYS = 14

IS_PRODUCTION = os.getenv("ENVIRONMENT") == "production"

def set_session_cookie(response: Response, token: str):
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        secure=IS_PRODUCTION,
        samesite="none" if IS_PRODUCTION else "lax",
        max_age=SESSION_DAYS * 24 * 60 * 60,
        path="/",
    )

def create_user_session(db: Session, user_id: int, response: Response):
    token = create_session_token()

    session = AuthSession(
        user_id=user_id,
        token_hash=hash_session_token(token),
        expires_at=datetime.now(timezone.utc)
        + timedelta(days=SESSION_DAYS),
    )

    db.add(session)
    db.commit()

    set_session_cookie(response, token)

@router.post("/register", response_model=UserOut, status_code=201)
def register(
    payload: RegisterRequest,
    response: Response,
    db: Session = Depends(get_db),
):
    email = str(payload.email).strip().lower()

    existing_user = db.scalar(
        select(User).where(User.email == email)
    )

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    user_data = payload.model_dump(
        exclude={"email", "password"}
    )

    user = User(
        **user_data,
        email=email,
        password_hash=hash_password(payload.password),
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    create_user_session(db, user.id, response)

    return user

@router.post("/login", response_model=UserOut)
def login(
    payload: LoginRequest,
    response: Response,
    db: Session = Depends(get_db),
):
    email = str(payload.email).strip().lower()

    user = db.scalar(
        select(User).where(User.email == email)
    )

    if user is None or not verify_password(
        payload.password, user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    create_user_session(db, user.id, response)

    return user

@router.post("/logout")
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    token = request.cookies.get(COOKIE_NAME)

    if token:
        session = db.scalar(
            select(AuthSession).where(
                AuthSession.token_hash == hash_session_token(token)
            )
        )

        if session and session.revoked_at is None:
            session.revoked_at = datetime.now(timezone.utc)
            db.commit()

    response.delete_cookie(
        key=COOKIE_NAME,
        path="/",
        secure=IS_PRODUCTION,
        httponly=True,
        samesite="none" if IS_PRODUCTION else "lax",
    )

    return {"message": "Logged out successfully"}

@router.get("/me", response_model=UserOut)
def get_authenticated_user(
    request: Request,
    db: Session = Depends(get_db),
):
    token = request.cookies.get(COOKIE_NAME)

    if not token:
        raise HTTPException(
            status_code=401,
            detail="Not authenticated."
        )

    session = db.scalar(
        select(AuthSession).where(
            AuthSession.token_hash == hash_session_token(token)
        )
    )

    if session is None or session.revoked_at is not None:
        raise HTTPException(
            status_code=401,
            detail="Session is invalid."
        )

    expires_at = session.expires_at

    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if expires_at <= datetime.now(timezone.utc):
        raise HTTPException(
            status_code=401,
            detail="Session has expired."
        )

    user = db.get(User, session.user_id)

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Account not found."
        )

    return user