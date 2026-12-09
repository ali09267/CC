import os

from fastapi import Request
from fastapi.responses import JSONResponse

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import models  # noqa: F401  (makes sure all tables are registered before create_all)
from database import Base, engine
from routers import applications, gigs, reviews, users, auth

ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
    if origin.strip()
]

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Campus Gig & SkillSwap API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(gigs.router)
app.include_router(applications.router)
app.include_router(reviews.router)
app.include_router(auth.router)


@app.middleware("http")
async def validate_request_origin(request: Request, call_next):
    if request.method in {"POST", "PUT", "PATCH", "DELETE"}:
        origin = request.headers.get("origin")

        # Require a trusted Origin for browser state-changing requests.
        if origin and origin not in ALLOWED_ORIGINS:
            return JSONResponse(
                status_code=403, content={"detail": "Untrusted request origin."}
            )

    return await call_next(request)


@app.get("/")
def home():
    return {"message": "Campus Gig FastAPI backend is running!"}


@app.get("/health")
def health_check():
    return {"status": "healthy", "backend": "FastAPI", "project": "Campus Gig"}


# Temporary: keeps your current App.jsx working until the next chat replaces it
@app.get("/test/{name}")
def test_name(name: str):
    return {"message": f"Hello, {name}!", "success": True}
