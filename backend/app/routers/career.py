from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user, row_to_dict
from app.models import User, Project, ProjectTask, UserProfile

router = APIRouter(prefix="/api", tags=["Projects & Career"])


@router.get("/projects")
def list_projects(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return [row_to_dict(p) for p in db.scalars(select(Project).order_by(Project.id)).all()]


@router.get("/project-tasks")
def list_project_tasks(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return [row_to_dict(t) for t in db.scalars(select(ProjectTask).where(ProjectTask.user_id == user.id)).all()]


@router.put("/project-tasks/{project_key}")
def upsert_project_task(project_key: str, payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    t = db.scalar(select(ProjectTask).where(
        ProjectTask.user_id == user.id, ProjectTask.project_key == project_key))
    if not t:
        t = ProjectTask(user_id=user.id, project_key=project_key)
        db.add(t)
    for k, v in payload.items():
        if hasattr(ProjectTask, k) and k not in ("id", "user_id", "project_key"):
            setattr(t, k, v)
    db.commit(); db.refresh(t)
    return row_to_dict(t)


@router.get("/career-state")
def get_career_state(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    profile = db.scalar(select(UserProfile).where(UserProfile.user_id == user.id))
    return profile.career_state if profile else {}


@router.put("/career-state")
def update_career_state(payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    profile = db.scalar(select(UserProfile).where(UserProfile.user_id == user.id))
    if not profile:
        profile = UserProfile(user_id=user.id)
        db.add(profile)
    # Merge checklist/interviews/applications keys.
    state = dict(profile.career_state or {})
    for key in ("checklist", "interviews", "applications"):
        if key in payload:
            state[key] = payload[key]
    profile.career_state = state
    db.commit()
    return state
