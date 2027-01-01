from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.deps import get_current_user, row_to_dict
from app.models import Subject, SyllabusUnit, Topic, Skill, LearningResource, User

router = APIRouter(prefix="/api", tags=["Curriculum"])


# ---- Subjects ---------------------------------------------------------------
@router.get("/subjects")
def list_subjects(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    subjects = db.scalars(
        select(Subject).options(selectinload(Subject.units).selectinload(SyllabusUnit.topics)).order_by(Subject.id)
    ).unique().all()
    out = []
    for s in subjects:
        d = row_to_dict(s)
        d["units"] = []
        for u in sorted(s.units, key=lambda x: x.order_index):
            ud = row_to_dict(u, exclude={"subject_id"})
            ud["topics"] = [row_to_dict(t, exclude={"unit_id"}) for t in sorted(u.topics, key=lambda x: x.order_index)]
            d["units"].append(ud)
        out.append(d)
    return out


@router.get("/subjects/{subject_id}")
def get_subject(subject_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    s = db.scalar(
        select(Subject).where(Subject.id == subject_id)
        .options(selectinload(Subject.units).selectinload(SyllabusUnit.topics))
    )
    if not s:
        raise HTTPException(404, "Subject not found")
    d = row_to_dict(s)
    d["units"] = []
    for u in sorted(s.units, key=lambda x: x.order_index):
        ud = row_to_dict(u, exclude={"subject_id"})
        ud["topics"] = [row_to_dict(t, exclude={"unit_id"}) for t in sorted(u.topics, key=lambda x: x.order_index)]
        d["units"].append(ud)
    return d


@router.post("/subjects", status_code=201)
def create_subject(payload: dict, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    units = payload.pop("units", [])
    s = Subject(**{k: v for k, v in payload.items() if hasattr(Subject, k)})
    for ui, u in enumerate(units):
        unit = SyllabusUnit(title=u.get("title", f"Unit {ui+1}"), order_index=ui)
        for ti, t in enumerate(u.get("topics", [])):
            if isinstance(t, str):
                t = {"title": t}
            unit.topics.append(Topic(
                title=t.get("title", "Untitled"), summary=t.get("summary", ""),
                points=t.get("points", []), example=t.get("example"),
                diagram=t.get("diagram"), questions=t.get("questions", []),
                minutes=t.get("minutes", 45), level=t.get("level", "intermediate"),
                order_index=ti,
            ))
        s.units.append(unit)
    db.add(s)
    db.commit()
    db.refresh(s)
    return row_to_dict(s)


# ---- Skills -----------------------------------------------------------------
@router.get("/skills")
def list_skills(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return [row_to_dict(s) for s in db.scalars(select(Skill).order_by(Skill.id)).all()]


# ---- Resources --------------------------------------------------------------
@router.get("/resources")
def list_resources(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.scalars(
        select(LearningResource).where(
            (LearningResource.user_id == user.id) | (LearningResource.builtin.is_(True))
        ).order_by(LearningResource.id.desc())
    ).all()
    return [row_to_dict(r) for r in rows]


@router.post("/resources", status_code=201)
def create_resource(payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    payload["user_id"] = user.id
    payload.setdefault("builtin", False)
    r = LearningResource(**{k: v for k, v in payload.items() if hasattr(LearningResource, k)})
    db.add(r)
    db.commit()
    db.refresh(r)
    return row_to_dict(r)


@router.patch("/resources/{resource_id}")
def update_resource(resource_id: int, payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    r = db.get(LearningResource, resource_id)
    if not r or (r.user_id not in (None, user.id)):
        raise HTTPException(404, "Resource not found")
    for k, v in payload.items():
        if hasattr(LearningResource, k) and k not in ("id", "user_id"):
            setattr(r, k, v)
    db.commit()
    return row_to_dict(r)


@router.delete("/resources/{resource_id}", status_code=204)
def delete_resource(resource_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    r = db.get(LearningResource, resource_id)
    if r and r.user_id == user.id:
        db.delete(r)
        db.commit()
