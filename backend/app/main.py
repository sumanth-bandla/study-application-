import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine, SessionLocal
from app.seed import run_seed
from app.routers import auth, curriculum, tracking, practice, career, ai

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("studyos")

app = FastAPI(
    title="StudyOS API",
    description="AI-Powered Personal Study, Learning, Practice & Career Management System",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list + ["*"] if settings.env == "development" else settings.cors_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(curriculum.router)
app.include_router(tracking.router)
app.include_router(practice.router)
app.include_router(career.router)
app.include_router(ai.router)


@app.on_event("startup")
def on_startup() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        run_seed(db)
        logger.info("Database ready and seed ensured.")
    finally:
        db.close()


@app.get("/health", tags=["System"])
def health():
    return {"status": "ok", "app": settings.app_name, "env": settings.env}


@app.get("/", tags=["System"])
def root():
    return {"name": "StudyOS API", "docs": "/docs", "health": "/health"}
