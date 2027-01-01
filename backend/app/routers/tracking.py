from datetime import date, datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user, row_to_dict
from app.models import (
    User, StudyPlan, StudySession, LearningProgress, RevisionTask,
    Examination, Assignment, Notification, DailyAnalytic,
)

router = APIRouter(prefix="/api", tags=["Study Tracking"])


def d(value) -> date:
    if isinstance(value, date):
        return value
    return date.fromisoformat(str(value)[:10])


def dt(value):
    if isinstance(value, datetime):
        return value
    return datetime.fromisoformat(str(value).replace("Z", "+00:00")).replace(tzinfo=None)


def own_or_404(db: Session, model, item_id: int, user: User):
    obj = db.get(model, item_id)
    if not obj or getattr(obj, "user_id", None) != user.id:
        raise HTTPException(404, f"{model.__name__} not found")
    return obj


# ---- Study plans ------------------------------------------------------------
@router.get("/planner")
def list_plans(day_type: str | None = None, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    q = select(StudyPlan).where(StudyPlan.user_id == user.id)
    if day_type:
        q = q.where(StudyPlan.day_type == day_type)
    return [row_to_dict(p) for p in db.scalars(q.order_by(StudyPlan.start)).all()]


@router.post("/planner", status_code=201)
def create_plan(payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    p = StudyPlan(user_id=user.id, **{k: v for k, v in payload.items() if hasattr(StudyPlan, k)})
    db.add(p); db.commit(); db.refresh(p)
    return row_to_dict(p)


@router.put("/planner/{plan_id}")
def update_plan(plan_id: int, payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    p = own_or_404(db, StudyPlan, plan_id, user)
    for k, v in payload.items():
        if hasattr(StudyPlan, k) and k not in ("id", "user_id"):
            setattr(p, k, v)
    db.commit(); return row_to_dict(p)


@router.delete("/planner/{plan_id}", status_code=204)
def delete_plan(plan_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.delete(own_or_404(db, StudyPlan, plan_id, user)); db.commit()


# ---- Sessions ---------------------------------------------------------------
@router.get("/sessions")
def list_sessions(limit: int = 500, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.scalars(
        select(StudySession).where(StudySession.user_id == user.id)
        .order_by(StudySession.started_at.desc()).limit(limit)
    ).all()
    return [row_to_dict(s) for s in rows]


@router.post("/sessions", status_code=201)
def create_session(payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    payload = dict(payload)
    payload["user_id"] = user.id
    if payload.get("date"):
        payload["date"] = d(payload["date"])
    if payload.get("started_at"):
        payload["started_at"] = dt(payload["started_at"])
    if payload.get("ended_at"):
        payload["ended_at"] = dt(payload["ended_at"])
    s = StudySession(**{k: v for k, v in payload.items() if hasattr(StudySession, k)})
    db.add(s); db.commit(); db.refresh(s)
    return row_to_dict(s)


@router.delete("/sessions/{session_id}", status_code=204)
def delete_session(session_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.delete(own_or_404(db, StudySession, session_id, user)); db.commit()


# ---- Learning progress ------------------------------------------------------
@router.get("/progress")
def list_progress(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return [row_to_dict(p) for p in db.scalars(select(LearningProgress).where(LearningProgress.user_id == user.id)).all()]


@router.put("/progress/{topic_id}")
def upsert_progress(topic_id: int, payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    p = db.scalar(select(LearningProgress).where(
        LearningProgress.user_id == user.id, LearningProgress.topic_id == topic_id))
    if not p:
        p = LearningProgress(user_id=user.id, topic_id=topic_id)
        db.add(p)
    for k, v in payload.items():
        if hasattr(LearningProgress, k) and k not in ("id", "user_id", "topic_id"):
            setattr(p, k, v)
    if p.completed and not p.completed_at:
        p.completed_at = datetime.utcnow()
    db.commit(); db.refresh(p)
    return row_to_dict(p)


# ---- Revisions --------------------------------------------------------------
@router.get("/revisions")
def list_revisions(status: str | None = None, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    q = select(RevisionTask).where(RevisionTask.user_id == user.id)
    if status:
        q = q.where(RevisionTask.status == status)
    return [row_to_dict(r) for r in db.scalars(q.order_by(RevisionTask.due)).all()]


@router.post("/revisions", status_code=201)
def create_revision(payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    payload = dict(payload); payload["user_id"] = user.id
    if payload.get("due"):
        payload["due"] = d(payload["due"])
    r = RevisionTask(**{k: v for k, v in payload.items() if hasattr(RevisionTask, k)})
    db.add(r); db.commit(); db.refresh(r)
    return row_to_dict(r)


@router.post("/revisions/{revision_id}/review")
def review_revision(revision_id: int, payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    r = own_or_404(db, RevisionTask, revision_id, user)
    quality = int(payload.get("quality", 4))
    # SM-2 inspired scheduling
    if quality < 3:
        r.repetitions = 0; r.interval_days = 1
    else:
        r.repetitions += 1
        r.interval_days = {1: 1, 2: 3}.get(r.repetitions, max(1, round(r.interval_days * r.ease)))
        r.ease = max(1.3, round(r.ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)), 2))
    r.status = "done"; r.quality = quality; r.completed_at = datetime.utcnow()
    db.commit(); db.refresh(r)
    return row_to_dict(r)


@router.delete("/revisions/{revision_id}", status_code=204)
def delete_revision(revision_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.delete(own_or_404(db, RevisionTask, revision_id, user)); db.commit()


# ---- Exams ------------------------------------------------------------------
@router.get("/exams")
def list_exams(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return [row_to_dict(e) for e in db.scalars(select(Examination).where(Examination.user_id == user.id).order_by(Examination.date)).all()]


@router.post("/exams", status_code=201)
def create_exam(payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    payload = dict(payload); payload["user_id"] = user.id
    if payload.get("date"):
        payload["date"] = d(payload["date"])
    e = Examination(**{k: v for k, v in payload.items() if hasattr(Examination, k)})
    db.add(e); db.commit(); db.refresh(e)
    return row_to_dict(e)


@router.put("/exams/{exam_id}")
def update_exam(exam_id: int, payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    e = own_or_404(db, Examination, exam_id, user)
    for k, v in payload.items():
        if k == "date" and v:
            e.date = d(v)
        elif hasattr(Examination, k) and k not in ("id", "user_id"):
            setattr(e, k, v)
    db.commit(); return row_to_dict(e)


@router.delete("/exams/{exam_id}", status_code=204)
def delete_exam(exam_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.delete(own_or_404(db, Examination, exam_id, user)); db.commit()


# ---- Assignments ------------------------------------------------------------
@router.get("/assignments")
def list_assignments(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return [row_to_dict(a) for a in db.scalars(select(Assignment).where(Assignment.user_id == user.id).order_by(Assignment.due)).all()]


@router.post("/assignments", status_code=201)
def create_assignment(payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    payload = dict(payload); payload["user_id"] = user.id
    if payload.get("due"):
        payload["due"] = d(payload["due"])
    a = Assignment(**{k: v for k, v in payload.items() if hasattr(Assignment, k)})
    db.add(a); db.commit(); db.refresh(a)
    return row_to_dict(a)


@router.patch("/assignments/{assignment_id}")
def update_assignment(assignment_id: int, payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    a = own_or_404(db, Assignment, assignment_id, user)
    for k, v in payload.items():
        if k == "due" and v:
            a.due = d(v)
        elif hasattr(Assignment, k):
            setattr(a, k, v)
    db.commit(); return row_to_dict(a)


@router.delete("/assignments/{assignment_id}", status_code=204)
def delete_assignment(assignment_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.delete(own_or_404(db, Assignment, assignment_id, user)); db.commit()


# ---- Notifications ----------------------------------------------------------
@router.get("/notifications")
def list_notifications(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return [row_to_dict(n) for n in db.scalars(
        select(Notification).where(Notification.user_id == user.id).order_by(Notification.created_at.desc()).limit(100)
    ).all()]


@router.post("/notifications/read-all")
def read_all(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    for n in db.scalars(select(Notification).where(Notification.user_id == user.id, Notification.read.is_(False))):
        n.read = True
    db.commit()
    return {"ok": True}


# ---- Analytics --------------------------------------------------------------
@router.get("/analytics/summary")
def analytics_summary(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    sessions = db.scalars(select(StudySession).where(StudySession.user_id == user.id)).all()
    productive = [s for s in sessions if s.productive]
    total_min = round(sum(s.duration_sec for s in productive) / 60)
    today = date.today()
    today_min = round(sum(s.duration_sec for s in productive if s.date == today) / 60)
    week_ago = today - timedelta(days=7)
    week_min = round(sum(s.duration_sec for s in productive if s.date >= week_ago) / 60)
    topics_done = db.scalar(select(func.count(LearningProgress.id)).where(
        LearningProgress.user_id == user.id, LearningProgress.completed.is_(True))) or 0
    revisions_done = db.scalar(select(func.count(RevisionTask.id)).where(
        RevisionTask.user_id == user.id, RevisionTask.status == "done")) or 0
    exams_upcoming = db.scalar(select(func.count(Examination.id)).where(
        Examination.user_id == user.id, Examination.date >= today)) or 0
    return {
        "total_minutes": total_min,
        "today_minutes": today_min,
        "week_minutes": week_min,
        "sessions": len(sessions),
        "topics_completed": topics_done,
        "revisions_done": revisions_done,
        "exams_upcoming": exams_upcoming,
    }
