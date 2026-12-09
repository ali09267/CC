
from datetime import datetime, timezone

from fastapi import Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models import User, AuthSession
from security import hash_session_token

COOKIE_NAME = "campus_gig_session"

def get_current_user(
    request: Request,
    db: Session = Depends(get_db),
) -> User:

    token = request.cookies.get(COOKIE_NAME)

    if not token:
        raise HTTPException(
            status_code=401,
            detail="Please log in to continue."
        )

    session = db.scalar(
        select(AuthSession).where(
            AuthSession.token_hash == hash_session_token(token)
        )
    )

    if session is None or session.revoked_at is not None:
        raise HTTPException(
            status_code=401,
            detail="Invalid session."
        )

    expires_at = session.expires_at

    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if expires_at <= datetime.now(timezone.utc):
        raise HTTPException(
            status_code=401,
            detail="Session expired. Please log in again."
        )

    user = db.get(User, session.user_id)

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="User not found."
        )

    return user