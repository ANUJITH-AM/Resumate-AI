# ============================================================
# RESUMATE AI — database/models.py
# SQLite schema definitions (CREATE TABLE statements).
# ============================================================

CREATE_USERS_TABLE = """
CREATE TABLE IF NOT EXISTS users (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id  TEXT    UNIQUE NOT NULL,
    created_at  TEXT    DEFAULT (datetime('now')),
    updated_at  TEXT    DEFAULT (datetime('now'))
);
"""

CREATE_PROFILES_TABLE = """
CREATE TABLE IF NOT EXISTS profiles (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    full_name       TEXT,
    email           TEXT,
    phone           TEXT,
    location        TEXT,
    linkedin        TEXT,
    github          TEXT,
    portfolio       TEXT,
    created_at      TEXT DEFAULT (datetime('now')),
    updated_at      TEXT DEFAULT (datetime('now'))
);
"""

CREATE_RESUMES_TABLE = """
CREATE TABLE IF NOT EXISTS resumes (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title           TEXT    NOT NULL DEFAULT 'My Resume',
    template_id     TEXT    NOT NULL DEFAULT 'modern_professional',
    accent_color    TEXT    NOT NULL DEFAULT '#7C3AED',
    resume_data     TEXT,          -- JSON blob of all resume sections
    ai_summary      TEXT,          -- AI-generated professional summary
    ai_objective    TEXT,          -- AI-generated career objective
    version         INTEGER DEFAULT 1,
    is_active       INTEGER DEFAULT 1,
    created_at      TEXT DEFAULT (datetime('now')),
    updated_at      TEXT DEFAULT (datetime('now'))
);
"""

CREATE_COVER_LETTERS_TABLE = """
CREATE TABLE IF NOT EXISTS cover_letters (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    resume_id       INTEGER REFERENCES resumes(id) ON DELETE SET NULL,
    company_name    TEXT,
    job_title       TEXT,
    job_description TEXT,
    tone            TEXT DEFAULT 'Professional',
    content         TEXT,
    created_at      TEXT DEFAULT (datetime('now')),
    updated_at      TEXT DEFAULT (datetime('now'))
);
"""

CREATE_CHAT_HISTORY_TABLE = """
CREATE TABLE IF NOT EXISTS chat_history (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role        TEXT    NOT NULL,  -- 'user' | 'assistant'
    content     TEXT    NOT NULL,
    created_at  TEXT DEFAULT (datetime('now'))
);
"""

CREATE_ATS_ANALYSES_TABLE = """
CREATE TABLE IF NOT EXISTS ats_analyses (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    resume_id       INTEGER REFERENCES resumes(id) ON DELETE SET NULL,
    job_description TEXT,
    ats_score       REAL,
    keyword_score   REAL,
    analysis_data   TEXT,   -- JSON blob
    created_at      TEXT DEFAULT (datetime('now'))
);
"""

ALL_TABLES = [
    CREATE_USERS_TABLE,
    CREATE_PROFILES_TABLE,
    CREATE_RESUMES_TABLE,
    CREATE_COVER_LETTERS_TABLE,
    CREATE_CHAT_HISTORY_TABLE,
    CREATE_ATS_ANALYSES_TABLE,
]
