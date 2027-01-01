-- ============================================================================
-- StudyOS · Initial schema migration (PostgreSQL 15+)
-- 23 normalized tables. SQLAlchemy create_all() produces the same schema for
-- SQLite/local dev; this file is the reviewed production migration.
-- Apply: psql $DATABASE_URL -f migrations/001_initial.sql
-- ============================================================================

CREATE TABLE users (
    id              BIGSERIAL PRIMARY KEY,
    email           VARCHAR(255) UNIQUE NOT NULL,
    name            VARCHAR(120) NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    salt            VARCHAR(64) NOT NULL,
    avatar_color    VARCHAR(16) DEFAULT '#6366f1',
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT NOW()
);

CREATE TABLE user_profiles (
    id                  BIGSERIAL PRIMARY KEY,
    user_id             BIGINT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    college             VARCHAR(200) DEFAULT 'RK College of Engineering',
    branch              VARCHAR(200) DEFAULT 'B.Tech Data Science',
    year                VARCHAR(40) DEFAULT '3rd Year',
    goal                TEXT DEFAULT '',
    target_role         VARCHAR(200) DEFAULT '',
    daily_goal_minutes  INTEGER DEFAULT 240,
    settings            JSONB DEFAULT '{}',
    career_state        JSONB DEFAULT '{}'
);

CREATE TABLE subjects (
    id            BIGSERIAL PRIMARY KEY,
    code          VARCHAR(20) UNIQUE NOT NULL,
    name          VARCHAR(200) NOT NULL,
    category      VARCHAR(30) DEFAULT 'regular',
    icon          VARCHAR(60) DEFAULT 'book-open',
    color         VARCHAR(20) DEFAULT 'indigo',
    active        BOOLEAN DEFAULT TRUE,
    priority      SMALLINT DEFAULT 2,
    credits       SMALLINT DEFAULT 3,
    description   TEXT DEFAULT '',
    why_important TEXT DEFAULT '',
    outcomes      JSONB DEFAULT '[]',
    resources     JSONB DEFAULT '[]',
    created_at    TIMESTAMP DEFAULT NOW()
);
CREATE INDEX ix_subjects_name ON subjects(name);

CREATE TABLE syllabus_units (
    id          BIGSERIAL PRIMARY KEY,
    subject_id  BIGINT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    order_index INTEGER DEFAULT 0,
    title       VARCHAR(300) NOT NULL
);
CREATE INDEX ix_units_subject ON syllabus_units(subject_id);

CREATE TABLE topics (
    id          BIGSERIAL PRIMARY KEY,
    unit_id     BIGINT NOT NULL REFERENCES syllabus_units(id) ON DELETE CASCADE,
    order_index INTEGER DEFAULT 0,
    title       VARCHAR(300) NOT NULL,
    summary     TEXT DEFAULT '',
    points      JSONB DEFAULT '[]',
    example     TEXT,
    diagram     JSONB,
    questions   JSONB DEFAULT '[]',
    minutes     INTEGER DEFAULT 45,
    level       VARCHAR(20) DEFAULT 'intermediate'
);
CREATE INDEX ix_topics_unit ON topics(unit_id);
CREATE INDEX ix_topics_title ON topics(title);

CREATE TABLE study_plans (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day_type    VARCHAR(20) DEFAULT 'weekday',
    start       VARCHAR(5) NOT NULL,
    "end"       VARCHAR(5) NOT NULL,
    title       VARCHAR(200) NOT NULL,
    kind        VARCHAR(20) DEFAULT 'study',
    subject_id  BIGINT REFERENCES subjects(id),
    topic       VARCHAR(300),
    created_at  TIMESTAMP DEFAULT NOW()
);
CREATE INDEX ix_plans_user_type ON study_plans(user_id, day_type);

CREATE TABLE study_sessions (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date            DATE NOT NULL,
    started_at      TIMESTAMP NOT NULL,
    ended_at        TIMESTAMP NOT NULL,
    duration_sec    INTEGER DEFAULT 0,
    productive      BOOLEAN DEFAULT TRUE,
    kind            VARCHAR(20) DEFAULT 'focus',
    subject_id      BIGINT REFERENCES subjects(id),
    topic_id        BIGINT REFERENCES topics(id),
    challenge_id    VARCHAR(40),
    note            TEXT,
    pomodoro_cycle  SMALLINT,
    created_at      TIMESTAMP DEFAULT NOW()
);
CREATE INDEX ix_sessions_user_date ON study_sessions(user_id, date);
CREATE INDEX ix_sessions_subject ON study_sessions(subject_id);

CREATE TABLE learning_progress (
    id            BIGSERIAL PRIMARY KEY,
    user_id       BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    topic_id      BIGINT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
    completed     BOOLEAN DEFAULT FALSE,
    mastery       SMALLINT DEFAULT 0,
    revised       INTEGER DEFAULT 0,
    notes         TEXT,
    completed_at  TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT NOW(),
    UNIQUE (user_id, topic_id)
);

CREATE TABLE skills (
    id             BIGSERIAL PRIMARY KEY,
    key            VARCHAR(60) UNIQUE NOT NULL,
    name           VARCHAR(120) NOT NULL,
    category       VARCHAR(60) NOT NULL,
    level          VARCHAR(20) DEFAULT 'beginner',
    icon           VARCHAR(60) DEFAULT 'sparkles',
    color          VARCHAR(20) DEFAULT 'indigo',
    tagline        TEXT DEFAULT '',
    what           TEXT DEFAULT '',
    why            TEXT DEFAULT '',
    prerequisites  JSONB DEFAULT '[]',
    first_steps    JSONB DEFAULT '[]',
    resources      JSONB DEFAULT '[]',
    exercises      JSONB DEFAULT '[]',
    mini_projects  JSONB DEFAULT '[]',
    recommended    BOOLEAN DEFAULT FALSE
);
CREATE INDEX ix_skills_category ON skills(category);

CREATE TABLE skill_progress (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    skill_id    BIGINT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    status      VARCHAR(20) DEFAULT 'not-started',
    progress    SMALLINT DEFAULT 0,
    score       SMALLINT,
    updated_at  TIMESTAMP DEFAULT NOW(),
    UNIQUE (user_id, skill_id)
);

CREATE TABLE assignments (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject_id  BIGINT NOT NULL REFERENCES subjects(id),
    title       VARCHAR(300) NOT NULL,
    due         DATE NOT NULL,
    status      VARCHAR(20) DEFAULT 'todo',
    priority    VARCHAR(10) DEFAULT 'medium',
    marks       SMALLINT,
    description TEXT,
    created_at  TIMESTAMP DEFAULT NOW()
);
CREATE INDEX ix_assignments_user_due ON assignments(user_id, due);

CREATE TABLE coding_challenges (
    id              BIGSERIAL PRIMARY KEY,
    key             VARCHAR(60) UNIQUE NOT NULL,
    title           VARCHAR(200) NOT NULL,
    language        VARCHAR(20) NOT NULL,
    difficulty      VARCHAR(10) DEFAULT 'Easy',
    category        VARCHAR(80) DEFAULT '',
    description     TEXT DEFAULT '',
    starter_code    TEXT DEFAULT '',
    solution        TEXT DEFAULT '',
    hints           JSONB DEFAULT '[]',
    cases           JSONB DEFAULT '[]',
    expected_output TEXT,
    sql_setup       TEXT,
    expected_rows   JSONB,
    tags            JSONB DEFAULT '[]',
    xp              INTEGER DEFAULT 10
);
CREATE INDEX ix_challenges_lang ON coding_challenges(language);

CREATE TABLE coding_submissions (
    id             BIGSERIAL PRIMARY KEY,
    user_id        BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    challenge_key  VARCHAR(60) NOT NULL,
    language       VARCHAR(20) NOT NULL,
    code           TEXT NOT NULL,
    status         VARCHAR(20) DEFAULT 'run',
    output         TEXT DEFAULT '',
    passed_count   INTEGER DEFAULT 0,
    total_tests    INTEGER DEFAULT 0,
    duration_ms    INTEGER DEFAULT 0,
    created_at     TIMESTAMP DEFAULT NOW()
);
CREATE INDEX ix_submissions_user ON coding_submissions(user_id, created_at DESC);

CREATE TABLE quizzes (
    id          BIGSERIAL PRIMARY KEY,
    title       VARCHAR(200) NOT NULL,
    mode        VARCHAR(20) DEFAULT 'topic',
    subject_id  BIGINT REFERENCES subjects(id),
    created_at  TIMESTAMP DEFAULT NOW()
);

CREATE TABLE quiz_questions (
    id           BIGSERIAL PRIMARY KEY,
    quiz_id      BIGINT REFERENCES quizzes(id) ON DELETE CASCADE,
    subject_id   BIGINT REFERENCES subjects(id),
    topic_tag    VARCHAR(120) DEFAULT 'General',
    question     TEXT NOT NULL,
    options      JSONB NOT NULL,
    answer       SMALLINT NOT NULL,
    explanation  TEXT DEFAULT '',
    marks        SMALLINT DEFAULT 1,
    difficulty   VARCHAR(10) DEFAULT 'Easy'
);
CREATE INDEX ix_qq_subject ON quiz_questions(subject_id);
CREATE INDEX ix_qq_tag ON quiz_questions(topic_tag);

CREATE TABLE quiz_attempts (
    id            BIGSERIAL PRIMARY KEY,
    user_id       BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title         VARCHAR(200) NOT NULL,
    mode          VARCHAR(20) DEFAULT 'topic',
    subject_id    BIGINT REFERENCES subjects(id),
    started_at    TIMESTAMP DEFAULT NOW(),
    ended_at      TIMESTAMP DEFAULT NOW(),
    total         INTEGER DEFAULT 0,
    correct       INTEGER DEFAULT 0,
    score_pct     SMALLINT DEFAULT 0,
    duration_sec  INTEGER DEFAULT 0,
    answers       JSONB DEFAULT '[]',
    weak_tags     JSONB DEFAULT '[]'
);
CREATE INDEX ix_attempts_user ON quiz_attempts(user_id, ended_at DESC);

CREATE TABLE examinations (
    id           BIGSERIAL PRIMARY KEY,
    user_id      BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject_id   BIGINT NOT NULL REFERENCES subjects(id),
    title        VARCHAR(200) NOT NULL,
    date         DATE NOT NULL,
    time         VARCHAR(5),
    type         VARCHAR(20) DEFAULT 'unit',
    total_marks  SMALLINT DEFAULT 25,
    syllabus     TEXT DEFAULT '',
    topic_ids    JSONB DEFAULT '[]',
    created_at   TIMESTAMP DEFAULT NOW()
);
CREATE INDEX ix_exams_user_date ON examinations(user_id, date);

CREATE TABLE revision_tasks (
    id             BIGSERIAL PRIMARY KEY,
    user_id        BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject_id     BIGINT REFERENCES subjects(id),
    topic_id       BIGINT REFERENCES topics(id),
    title          VARCHAR(300) NOT NULL,
    kind           VARCHAR(20) DEFAULT 'topic',
    stage          SMALLINT DEFAULT 1,
    due            DATE NOT NULL,
    interval_days  INTEGER DEFAULT 1,
    repetitions    INTEGER DEFAULT 0,
    ease           REAL DEFAULT 2.5,
    status         VARCHAR(20) DEFAULT 'pending',
    quality        SMALLINT,
    completed_at   TIMESTAMP,
    created_at     TIMESTAMP DEFAULT NOW()
);
CREATE INDEX ix_revision_user_due ON revision_tasks(user_id, due);
CREATE INDEX ix_revision_status ON revision_tasks(status);

CREATE TABLE projects (
    id            BIGSERIAL PRIMARY KEY,
    key           VARCHAR(60) UNIQUE NOT NULL,
    title         VARCHAR(200) NOT NULL,
    level         VARCHAR(20) NOT NULL,
    category      VARCHAR(80) DEFAULT '',
    icon          VARCHAR(60) DEFAULT 'rocket',
    color         VARCHAR(20) DEFAULT 'indigo',
    tagline       TEXT DEFAULT '',
    problem       TEXT DEFAULT '',
    objectives    JSONB DEFAULT '[]',
    technologies  JSONB DEFAULT '[]',
    languages     JSONB DEFAULT '[]',
    architecture  TEXT DEFAULT '',
    modules       JSONB DEFAULT '[]',
    stages        JSONB DEFAULT '[]',
    testing       JSONB DEFAULT '[]',
    deployment    JSONB DEFAULT '[]',
    github_guide  JSONB DEFAULT '[]',
    outcomes      JSONB DEFAULT '[]'
);

CREATE TABLE project_tasks (
    id            BIGSERIAL PRIMARY KEY,
    user_id       BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_key   VARCHAR(60) NOT NULL,
    status        VARCHAR(20) DEFAULT 'idea',
    progress      SMALLINT DEFAULT 0,
    tasks         JSONB DEFAULT '{}',
    repo_url      VARCHAR(400),
    notes         TEXT,
    started_at    TIMESTAMP,
    completed_at  TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT NOW(),
    UNIQUE (user_id, project_key)
);

CREATE TABLE learning_resources (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT REFERENCES users(id) ON DELETE CASCADE,
    subject_id  BIGINT REFERENCES subjects(id),
    title       VARCHAR(400) NOT NULL,
    type        VARCHAR(20) DEFAULT 'link',
    topic       VARCHAR(300),
    url         TEXT,
    file_name   VARCHAR(400),
    file_size   BIGINT,
    tags        JSONB DEFAULT '[]',
    description TEXT,
    rating      SMALLINT DEFAULT 0,
    bookmarked  BOOLEAN DEFAULT FALSE,
    completed   BOOLEAN DEFAULT FALSE,
    notes       TEXT,
    builtin     BOOLEAN DEFAULT FALSE,
    created_at  TIMESTAMP DEFAULT NOW()
);
CREATE INDEX ix_resources_user ON learning_resources(user_id);
CREATE INDEX ix_resources_subject ON learning_resources(subject_id);
CREATE INDEX ix_resources_title ON learning_resources(title);

CREATE TABLE notifications (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type        VARCHAR(20) DEFAULT 'system',
    title       VARCHAR(300) NOT NULL,
    body        TEXT DEFAULT '',
    read        BOOLEAN DEFAULT FALSE,
    dedupe_key  VARCHAR(200),
    created_at  TIMESTAMP DEFAULT NOW()
);
CREATE INDEX ix_notifications_user_read ON notifications(user_id, read);

CREATE TABLE daily_analytics (
    id                  BIGSERIAL PRIMARY KEY,
    user_id             BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date                DATE NOT NULL,
    study_minutes       INTEGER DEFAULT 0,
    productive_minutes  INTEGER DEFAULT 0,
    sessions_count      INTEGER DEFAULT 0,
    topics_completed    INTEGER DEFAULT 0,
    quizzes_taken       INTEGER DEFAULT 0,
    questions_solved    INTEGER DEFAULT 0,
    revisions_done      INTEGER DEFAULT 0,
    streak              INTEGER DEFAULT 0,
    payload             JSONB DEFAULT '{}',
    updated_at          TIMESTAMP DEFAULT NOW(),
    UNIQUE (user_id, date)
);
CREATE INDEX ix_daily_user_date ON daily_analytics(user_id, date);
