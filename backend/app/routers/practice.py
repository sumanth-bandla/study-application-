import subprocess
import sys
import tempfile
import os

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.deps import get_current_user, row_to_dict
from app.models import User, CodingChallenge, CodingSubmission, QuizQuestion, QuizAttempt
from app.schemas import CodeRunIn

router = APIRouter(prefix="/api", tags=["Practice & Assessment"])


# ---- Challenges -------------------------------------------------------------
@router.get("/challenges")
def list_challenges(language: str | None = None, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    q = select(CodingChallenge)
    if language:
        q = q.where(CodingChallenge.language == language)
    return [row_to_dict(c) for c in db.scalars(q.order_by(CodingChallenge.id)).all()]


@router.get("/challenges/{key}")
def get_challenge(key: str, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    c = db.scalar(select(CodingChallenge).where(CodingChallenge.key == key))
    if not c:
        raise HTTPException(404, "Challenge not found")
    return row_to_dict(c)


@router.get("/submissions")
def list_submissions(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return [row_to_dict(s) for s in db.scalars(
        select(CodingSubmission).where(CodingSubmission.user_id == user.id)
        .order_by(CodingSubmission.created_at.desc()).limit(200)).all()]


@router.post("/submissions", status_code=201)
def create_submission(payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    s = CodingSubmission(
        user_id=user.id,
        challenge_key=payload.get("challenge_key", "free"),
        language=payload.get("language", "python"),
        code=payload.get("code", ""),
        status=payload.get("status", "run"),
        output=payload.get("output", ""),
        passed_count=int(payload.get("passed_count", 0)),
        total_tests=int(payload.get("total_tests", 0)),
        duration_ms=int(payload.get("duration_ms", 0)),
    )
    db.add(s); db.commit(); db.refresh(s)
    return row_to_dict(s)


# ---- Quizzes ----------------------------------------------------------------
@router.get("/quiz-questions")
def list_questions(subject_id: int | None = None, tag: str | None = None,
                   db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    q = select(QuizQuestion)
    if subject_id:
        q = q.where(QuizQuestion.subject_id == subject_id)
    if tag:
        q = q.where(QuizQuestion.topic_tag == tag)
    return [row_to_dict(x) for x in db.scalars(q.limit(500)).all()]


@router.get("/quiz-attempts")
def list_attempts(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return [row_to_dict(a) for a in db.scalars(
        select(QuizAttempt).where(QuizAttempt.user_id == user.id).order_by(QuizAttempt.ended_at.desc()).limit(200)
    ).all()]


@router.post("/quiz-attempts", status_code=201)
def create_attempt(payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    a = QuizAttempt(
        user_id=user.id, title=payload.get("title", "Quiz"), mode=payload.get("mode", "topic"),
        subject_id=payload.get("subject_id"), total=int(payload.get("total", 0)),
        correct=int(payload.get("correct", 0)), score_pct=int(payload.get("score_pct", 0)),
        duration_sec=int(payload.get("duration_sec", 0)), answers=payload.get("answers", []),
        weak_tags=payload.get("weak_tags", []),
    )
    db.add(a); db.commit(); db.refresh(a)
    return row_to_dict(a)


# ---- Optional sandboxed code execution --------------------------------------
@router.post("/code/run")
def run_code(body: CodeRunIn, _: User = Depends(get_current_user)):
    if not settings.enable_code_exec:
        raise HTTPException(
            503,
            "Server-side code execution is disabled. JavaScript/Python/SQL run safely in the browser; "
            "enable ENABLE_CODE_EXEC=true only for local trusted development.",
        )
    if body.language != "python":
        raise HTTPException(501, "The bundled runner executes Python. Run Java/Node in the provided Docker sandbox.")
    if len(body.code) > 50_000:
        raise HTTPException(413, "Code too large")
    with tempfile.TemporaryDirectory() as tmp:
        path = os.path.join(tmp, "main.py")
        with open(path, "w", encoding="utf-8") as f:
            f.write(body.code)
        try:
            proc = subprocess.run(
                [sys.executable, "-I", path],
                capture_output=True, text=True, timeout=settings.code_exec_timeout_seconds,
                cwd=tmp, env={"PATH": os.environ.get("PATH", ""), "SYSTEMROOT": os.environ.get("SYSTEMROOT", "")},
            )
        except subprocess.TimeoutExpired:
            raise HTTPException(408, "Execution timed out")
    return {"status": "ok" if proc.returncode == 0 else "error", "stdout": proc.stdout, "stderr": proc.stderr}
