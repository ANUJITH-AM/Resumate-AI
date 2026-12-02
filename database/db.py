# ============================================================
# RESUMATE AI — database/db.py
# Database initialisation and all CRUD helpers.
# ============================================================

import sqlite3
import json
import uuid
from pathlib import Path
from contextlib import contextmanager
from typing import Any, Optional

from config import DATABASE_PATH
from database.models import ALL_TABLES


# ── Connection helper ────────────────────────────────────────

@contextmanager
def get_connection():
    """Yield a SQLite connection with WAL mode and row_factory."""
    conn = sqlite3.connect(str(DATABASE_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


# ── Initialisation ───────────────────────────────────────────

def init_db() -> None:
    """Create all tables if they do not exist."""
    with get_connection() as conn:
        for stmt in ALL_TABLES:
            conn.execute(stmt)


# ── Users ────────────────────────────────────────────────────

def get_or_create_user(session_id: str) -> int:
    """Return the user id for session_id, creating a row if needed."""
    with get_connection() as conn:
        row = conn.execute(
            "SELECT id FROM users WHERE session_id = ?", (session_id,)
        ).fetchone()
        if row:
            return row["id"]
        cur = conn.execute(
            "INSERT INTO users (session_id) VALUES (?)", (session_id,)
        )
        return cur.lastrowid


# ── Profiles ─────────────────────────────────────────────────

def save_profile(user_id: int, profile: dict) -> None:
    with get_connection() as conn:
        existing = conn.execute(
            "SELECT id FROM profiles WHERE user_id = ?", (user_id,)
        ).fetchone()
        if existing:
            conn.execute(
                """UPDATE profiles SET full_name=?, email=?, phone=?, location=?,
                   linkedin=?, github=?, portfolio=?, updated_at=datetime('now')
                   WHERE user_id=?""",
                (
                    profile.get("full_name"), profile.get("email"),
                    profile.get("phone"), profile.get("location"),
                    profile.get("linkedin"), profile.get("github"),
                    profile.get("portfolio"), user_id,
                ),
            )
        else:
            conn.execute(
                """INSERT INTO profiles
                   (user_id,full_name,email,phone,location,linkedin,github,portfolio)
                   VALUES (?,?,?,?,?,?,?,?)""",
                (
                    user_id, profile.get("full_name"), profile.get("email"),
                    profile.get("phone"), profile.get("location"),
                    profile.get("linkedin"), profile.get("github"),
                    profile.get("portfolio"),
                ),
            )


def get_profile(user_id: int) -> Optional[dict]:
    with get_connection() as conn:
        row = conn.execute(
            "SELECT * FROM profiles WHERE user_id = ?", (user_id,)
        ).fetchone()
        return dict(row) if row else None


# ── Resumes ──────────────────────────────────────────────────

def save_resume(user_id: int, resume_data: dict, resume_id: Optional[int] = None,
                title: str = "My Resume", template_id: str = "modern_professional",
                accent_color: str = "#7C3AED",
                ai_summary: str = "", ai_objective: str = "") -> int:
    data_json = json.dumps(resume_data, ensure_ascii=False)
    with get_connection() as conn:
        if resume_id:
            conn.execute(
                """UPDATE resumes SET title=?, template_id=?, accent_color=?,
                   resume_data=?, ai_summary=?, ai_objective=?,
                   updated_at=datetime('now'), version=version+1
                   WHERE id=? AND user_id=?""",
                (title, template_id, accent_color, data_json,
                 ai_summary, ai_objective, resume_id, user_id),
            )
            return resume_id
        cur = conn.execute(
            """INSERT INTO resumes
               (user_id,title,template_id,accent_color,resume_data,ai_summary,ai_objective)
               VALUES (?,?,?,?,?,?,?)""",
            (user_id, title, template_id, accent_color,
             data_json, ai_summary, ai_objective),
        )
        return cur.lastrowid


def get_resume(resume_id: int, user_id: int) -> Optional[dict]:
    with get_connection() as conn:
        row = conn.execute(
            "SELECT * FROM resumes WHERE id=? AND user_id=?",
            (resume_id, user_id),
        ).fetchone()
        if not row:
            return None
        r = dict(row)
        r["resume_data"] = json.loads(r["resume_data"] or "{}")
        return r


def list_resumes(user_id: int) -> list[dict]:
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT id,title,template_id,accent_color,version,created_at,updated_at "
            "FROM resumes WHERE user_id=? AND is_active=1 ORDER BY updated_at DESC",
            (user_id,),
        ).fetchall()
        return [dict(r) for r in rows]


def delete_resume(resume_id: int, user_id: int) -> None:
    with get_connection() as conn:
        conn.execute(
            "UPDATE resumes SET is_active=0 WHERE id=? AND user_id=?",
            (resume_id, user_id),
        )


# ── Cover Letters ────────────────────────────────────────────

def save_cover_letter(user_id: int, data: dict, cl_id: Optional[int] = None) -> int:
    with get_connection() as conn:
        if cl_id:
            conn.execute(
                """UPDATE cover_letters SET company_name=?,job_title=?,job_description=?,
                   tone=?,content=?,updated_at=datetime('now') WHERE id=? AND user_id=?""",
                (data.get("company_name"), data.get("job_title"),
                 data.get("job_description"), data.get("tone"),
                 data.get("content"), cl_id, user_id),
            )
            return cl_id
        cur = conn.execute(
            """INSERT INTO cover_letters
               (user_id,resume_id,company_name,job_title,job_description,tone,content)
               VALUES (?,?,?,?,?,?,?)""",
            (user_id, data.get("resume_id"), data.get("company_name"),
             data.get("job_title"), data.get("job_description"),
             data.get("tone"), data.get("content")),
        )
        return cur.lastrowid


def list_cover_letters(user_id: int) -> list[dict]:
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM cover_letters WHERE user_id=? ORDER BY updated_at DESC",
            (user_id,),
        ).fetchall()
        return [dict(r) for r in rows]


def get_cover_letter(cl_id: int, user_id: int) -> Optional[dict]:
    with get_connection() as conn:
        row = conn.execute(
            "SELECT * FROM cover_letters WHERE id=? AND user_id=?",
            (cl_id, user_id),
        ).fetchone()
        return dict(row) if row else None


# ── Chat History ─────────────────────────────────────────────

def add_chat_message(user_id: int, role: str, content: str) -> None:
    with get_connection() as conn:
        conn.execute(
            "INSERT INTO chat_history (user_id,role,content) VALUES (?,?,?)",
            (user_id, role, content),
        )


def get_chat_history(user_id: int, limit: int = 50) -> list[dict]:
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT role,content,created_at FROM chat_history "
            "WHERE user_id=? ORDER BY created_at ASC LIMIT ?",
            (user_id, limit),
        ).fetchall()
        return [dict(r) for r in rows]


def clear_chat_history(user_id: int) -> None:
    with get_connection() as conn:
        conn.execute("DELETE FROM chat_history WHERE user_id=?", (user_id,))


# ── ATS Analyses ─────────────────────────────────────────────

def save_ats_analysis(user_id: int, job_description: str,
                      ats_score: float, keyword_score: float,
                      analysis_data: dict,
                      resume_id: Optional[int] = None) -> int:
    with get_connection() as conn:
        cur = conn.execute(
            """INSERT INTO ats_analyses
               (user_id,resume_id,job_description,ats_score,keyword_score,analysis_data)
               VALUES (?,?,?,?,?,?)""",
            (user_id, resume_id, job_description, ats_score, keyword_score,
             json.dumps(analysis_data, ensure_ascii=False)),
        )
        return cur.lastrowid


def list_ats_analyses(user_id: int) -> list[dict]:
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM ats_analyses WHERE user_id=? ORDER BY created_at DESC",
            (user_id,),
        ).fetchall()
        result = []
        for r in rows:
            d = dict(r)
            d["analysis_data"] = json.loads(d["analysis_data"] or "{}")
            result.append(d)
        return result
