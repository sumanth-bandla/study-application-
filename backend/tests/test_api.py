"""Core API tests: auth, curriculum, sessions, analytics, revision, code gate."""


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_register_and_me(client):
    r = client.post("/api/auth/register", json={"name": "Test User", "email": "tester@example.com", "password": "secret123"})
    assert r.status_code == 200, r.text
    token = r.json()["access_token"]
    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["email"] == "tester@example.com"


def test_login_bad_password(client):
    r = client.post("/api/auth/login", json={"email": "demo@studyos.app", "password": "wrong"})
    assert r.status_code == 401


def test_subjects_seeded(client, auth_headers):
    r = client.get("/api/subjects", headers=auth_headers)
    assert r.status_code == 200
    codes = [s["code"] for s in r.json()]
    assert "CN" in codes and "ML" in codes
    ml = next(s for s in r.json() if s["code"] == "ML")
    assert ml["units"] and ml["units"][0]["topics"]


def test_session_create_and_analytics(client, auth_headers):
    payload = {
        "date": "2027-01-01", "started_at": "2027-01-01T18:00:00", "ended_at": "2027-01-01T19:00:00",
        "duration_sec": 3600, "productive": True, "kind": "focus",
    }
    r = client.post("/api/sessions", json=payload, headers=auth_headers)
    assert r.status_code == 201, r.text
    summary = client.get("/api/analytics/summary", headers=auth_headers).json()
    assert summary["sessions"] >= 1
    assert summary["total_minutes"] >= 60


def test_revision_review_schedules(client, auth_headers):
    rev = client.get("/api/revisions", headers=auth_headers).json()
    assert rev, "seeded revision expected"
    rid = rev[0]["id"]
    r = client.post(f"/api/revisions/{rid}/review", json={"quality": 5}, headers=auth_headers)
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "done"
    assert body["interval_days"] >= 1


def test_exam_crud(client, auth_headers):
    subjects = client.get("/api/subjects", headers=auth_headers).json()
    sid = subjects[0]["id"]
    created = client.post("/api/exams", json={
        "subject_id": sid, "title": "Test Exam", "date": "2027-02-01", "type": "unit", "total_marks": 30,
    }, headers=auth_headers)
    assert created.status_code == 201
    eid = created.json()["id"]
    assert client.delete(f"/api/exams/{eid}", headers=auth_headers).status_code == 204


def test_code_exec_disabled_by_default(client, auth_headers):
    r = client.post("/api/code/run", json={"language": "python", "code": "print(1)"}, headers=auth_headers)
    assert r.status_code == 503


def test_ai_offline(client, auth_headers):
    r = client.post("/api/ai/chat", json={"messages": [{"role": "user", "content": "hello"}]}, headers=auth_headers)
    assert r.status_code == 200
    assert "reply" in r.json()
