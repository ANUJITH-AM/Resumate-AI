# ============================================================
# RESUMATE AI — api_server.py
# FastAPI backend providing real SQLite authentication,
# per-user document isolation, PDF/DOCX parsing, and secure
# server-side Gemini AI endpoints.
# ============================================================

import hashlib
import hmac
import io
import json
import os
import re
import secrets
import uuid
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from database.db import get_connection, init_db

load_dotenv()

try:
    from google import genai
    from google.genai import types
    _GENAI_AVAILABLE = True
except ImportError:
    _GENAI_AVAILABLE = False

try:
    from pypdf import PdfReader
except ImportError:
    PdfReader = None

try:
    import docx as python_docx
except ImportError:
    python_docx = None

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "").strip() or "gemini-3-flash-preview"

app = FastAPI(title="Resumate AI Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _init_auth_tables() -> None:
    init_db()
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS auth_users (
                id            TEXT PRIMARY KEY,
                full_name     TEXT NOT NULL,
                email         TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                password_salt TEXT NOT NULL,
                avatar_url    TEXT,
                created_at    TEXT NOT NULL
            );
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS auth_sessions (
                token      TEXT PRIMARY KEY,
                user_id    TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
                created_at TEXT NOT NULL,
                expires_at TEXT NOT NULL
            );
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS user_resumes (
                id         TEXT PRIMARY KEY,
                user_id    TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
                title      TEXT NOT NULL,
                data_json  TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS user_cover_letters (
                id           TEXT PRIMARY KEY,
                user_id      TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
                company_name TEXT,
                job_title    TEXT,
                data_json    TEXT NOT NULL,
                created_at   TEXT NOT NULL,
                updated_at   TEXT NOT NULL
            );
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS user_activities (
                id        TEXT PRIMARY KEY,
                user_id   TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
                type      TEXT NOT NULL,
                title     TEXT NOT NULL,
                timestamp TEXT NOT NULL
            );
            """
        )


@app.on_event("startup")
def on_startup() -> None:
    _init_auth_tables()


# ── Password & Session Helpers ───────────────────────────────

def _hash_password(password: str, salt: Optional[str] = None) -> tuple[str, str]:
    actual_salt = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        actual_salt.encode("utf-8"),
        120_000,
    ).hex()
    return digest, actual_salt


def _verify_password(password: str, expected_hash: str, salt: str) -> bool:
    computed, _ = _hash_password(password, salt)
    return hmac.compare_digest(computed, expected_hash)


def _public_user(row: Any) -> Dict[str, Any]:
    return {
        "id": row["id"],
        "fullName": row["full_name"],
        "email": row["email"],
        "avatarUrl": row["avatar_url"],
        "createdAt": row["created_at"],
    }


def _create_session(user_id: str) -> str:
    token = secrets.token_urlsafe(32)
    now = datetime.now(timezone.utc)
    expires = now + timedelta(days=7)
    with get_connection() as conn:
        conn.execute(
            "INSERT INTO auth_sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
            (token, user_id, now.isoformat(), expires.isoformat()),
        )
    return token


def _require_user(authorization: Optional[str] = Header(default=None)) -> Dict[str, Any]:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authentication required.")
    token = authorization.split(" ", 1)[1].strip()
    if not token:
        raise HTTPException(status_code=401, detail="Authentication required.")

    with get_connection() as conn:
        row = conn.execute(
            """
            SELECT u.*, s.expires_at
            FROM auth_sessions s
            JOIN auth_users u ON u.id = s.user_id
            WHERE s.token = ?
            """,
            (token,),
        ).fetchone()

        if not row:
            raise HTTPException(status_code=401, detail="Invalid or expired session.")

        expires_at = datetime.fromisoformat(row["expires_at"])
        if expires_at < datetime.now(timezone.utc):
            conn.execute("DELETE FROM auth_sessions WHERE token = ?", (token,))
            raise HTTPException(status_code=401, detail="Session expired. Please sign in again.")

        return _public_user(row)


def _log_activity(user_id: str, act_type: str, title: str) -> None:
    with get_connection() as conn:
        conn.execute(
            "INSERT INTO user_activities (id, user_id, type, title, timestamp) VALUES (?, ?, ?, ?, ?)",
            (f"act_{uuid.uuid4().hex[:12]}", user_id, act_type, title, _now_iso()),
        )


# ── Gemini Helper ────────────────────────────────────────────

def _call_gemini(prompt: str, system_instruction: str = "", temperature: float = 0.6) -> str:
    if not (_GENAI_AVAILABLE and GEMINI_API_KEY and GEMINI_API_KEY != "your_gemini_api_key_here"):
        return ""
    try:
        client = genai.Client(api_key=GEMINI_API_KEY)
        for model_name in [GEMINI_MODEL, "gemini-3-flash-preview", "gemini-flash-latest", "gemini-3.1-flash-lite"]:
            try:
                cfg = types.GenerateContentConfig(
                    temperature=temperature,
                    max_output_tokens=2048,
                    system_instruction=system_instruction or None,
                )
                resp = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=cfg,
                )
                if resp and resp.text:
                    return resp.text.strip()
            except Exception:
                continue
    except Exception:
        return ""
    return ""


# ── Request Models ───────────────────────────────────────────

class RegisterRequest(BaseModel):
    fullName: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


class ResetPasswordRequest(BaseModel):
    email: str
    newPassword: str


class UpdateProfileRequest(BaseModel):
    fullName: Optional[str] = None
    password: Optional[str] = None


class ResumeSaveRequest(BaseModel):
    data: Dict[str, Any]


class CoverLetterSaveRequest(BaseModel):
    data: Dict[str, Any]


class CoverLetterAIRequest(BaseModel):
    fullName: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""
    linkedin: str = ""
    education: str = ""
    projects: str = ""
    targetCompany: str
    jobPosition: str
    jobDescription: str = ""
    relevantSkills: str = ""
    experience: str = ""
    tone: str = "Professional"
    previousContent: Optional[str] = None
    regenerationAttempt: int = 0


class ATSAnalyzeRequest(BaseModel):
    resumeText: str
    jobDescription: str = ""


class ATSImproveRequest(BaseModel):
    resumeText: str
    jobDescription: str = ""
    missingKeywords: List[str] = []


# ── Health & Auth Endpoints ──────────────────────────────────

@app.get("/api/health")
def health() -> Dict[str, Any]:
    _init_auth_tables()
    return {"status": "ok", "aiConfigured": bool(GEMINI_API_KEY)}


@app.post("/api/auth/register")
def register(req: RegisterRequest) -> Dict[str, Any]:
    _init_auth_tables()
    full_name = req.fullName.strip()
    email = req.email.strip().lower()
    password = req.password

    if not full_name:
        raise HTTPException(status_code=400, detail="Full name is required.")
    if not re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")
    if len(password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")

    with get_connection() as conn:
        existing = conn.execute("SELECT id FROM auth_users WHERE email = ?", (email,)).fetchone()
        if existing:
            raise HTTPException(status_code=409, detail="An account with this email already exists.")

        user_id = f"usr_{uuid.uuid4().hex[:16]}"
        pw_hash, salt = _hash_password(password)
        created_at = _now_iso()
        conn.execute(
            """
            INSERT INTO auth_users (id, full_name, email, password_hash, password_salt, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (user_id, full_name, email, pw_hash, salt, created_at),
        )
        row = conn.execute("SELECT * FROM auth_users WHERE id = ?", (user_id,)).fetchone()

    token = _create_session(user_id)
    _log_activity(user_id, "auth", "Created Resumate AI account")
    return {"user": _public_user(row), "token": token}


@app.post("/api/auth/login")
def login(req: LoginRequest) -> Dict[str, Any]:
    _init_auth_tables()
    email = req.email.strip().lower()
    if not email or not req.password:
        raise HTTPException(status_code=400, detail="Email and password are required.")

    with get_connection() as conn:
        row = conn.execute("SELECT * FROM auth_users WHERE email = ?", (email,)).fetchone()
        if not row:
            raise HTTPException(
                status_code=401,
                detail="No account found for this email. Please switch to Sign Up to create one.",
            )
        if not _verify_password(req.password, row["password_hash"], row["password_salt"]):
            raise HTTPException(
                status_code=401,
                detail="Incorrect password. Use the eye icon to check or click Forgot password?",
            )

    token = _create_session(row["id"])
    _log_activity(row["id"], "auth", "Signed in to Resumate AI")
    return {"user": _public_user(row), "token": token}


@app.post("/api/auth/reset-password")
def reset_password(req: ResetPasswordRequest) -> Dict[str, Any]:
    _init_auth_tables()
    email = req.email.strip().lower()
    if not re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")
    if len(req.newPassword) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters.")

    with get_connection() as conn:
        row = conn.execute("SELECT * FROM auth_users WHERE email = ?", (email,)).fetchone()
        if not row:
            raise HTTPException(
                status_code=404,
                detail="No account found for this email. Please switch to Sign Up to create one.",
            )
        new_hash, new_salt = _hash_password(req.newPassword)
        conn.execute(
            "UPDATE auth_users SET password_hash = ?, password_salt = ? WHERE id = ?",
            (new_hash, new_salt, row["id"]),
        )
        conn.execute("DELETE FROM auth_sessions WHERE user_id = ?", (row["id"],))
        updated = conn.execute("SELECT * FROM auth_users WHERE id = ?", (row["id"],)).fetchone()

    token = _create_session(row["id"])
    _log_activity(row["id"], "auth", "Reset account password")
    return {"user": _public_user(updated), "token": token}


@app.get("/api/auth/me")
def get_me(user: Dict[str, Any] = Depends(_require_user)) -> Dict[str, Any]:
    return {"user": user}


@app.post("/api/auth/logout")
def logout(authorization: Optional[str] = Header(default=None)) -> Dict[str, bool]:
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ", 1)[1].strip()
        if token:
            with get_connection() as conn:
                conn.execute("DELETE FROM auth_sessions WHERE token = ?", (token,))
    return {"ok": True}


@app.put("/api/auth/profile")
def update_profile(
    req: UpdateProfileRequest,
    user: Dict[str, Any] = Depends(_require_user),
) -> Dict[str, Any]:
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM auth_users WHERE id = ?", (user["id"],)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="User not found.")

        new_name = req.fullName.strip() if req.fullName and req.fullName.strip() else row["full_name"]
        new_hash = row["password_hash"]
        new_salt = row["password_salt"]
        if req.password:
            if len(req.password) < 6:
                raise HTTPException(status_code=400, detail="New password must be at least 6 characters.")
            new_hash, new_salt = _hash_password(req.password)

        conn.execute(
            "UPDATE auth_users SET full_name = ?, password_hash = ?, password_salt = ? WHERE id = ?",
            (new_name, new_hash, new_salt, user["id"]),
        )
        updated = conn.execute("SELECT * FROM auth_users WHERE id = ?", (user["id"],)).fetchone()
    return {"user": _public_user(updated)}


# ── Per-User Documents Endpoints ─────────────────────────────

@app.get("/api/documents")
def get_documents(user: Dict[str, Any] = Depends(_require_user)) -> Dict[str, Any]:
    uid = user["id"]
    with get_connection() as conn:
        res_rows = conn.execute(
            "SELECT data_json FROM user_resumes WHERE user_id = ? ORDER BY updated_at DESC",
            (uid,),
        ).fetchall()
        cl_rows = conn.execute(
            "SELECT data_json FROM user_cover_letters WHERE user_id = ? ORDER BY updated_at DESC",
            (uid,),
        ).fetchall()
        act_rows = conn.execute(
            "SELECT id, user_id, type, title, timestamp FROM user_activities WHERE user_id = ? ORDER BY timestamp DESC LIMIT 25",
            (uid,),
        ).fetchall()

    resumes = [json.loads(r["data_json"]) for r in res_rows]
    cover_letters = [json.loads(r["data_json"]) for r in cl_rows]
    activities = [
        {
            "id": a["id"],
            "userId": a["user_id"],
            "activityType": a["type"],
            "description": a["title"],
            "createdAt": a["timestamp"],
        }
        for a in act_rows
    ]
    last_updated = "No activity yet"
    if activities:
        try:
            dt = datetime.fromisoformat(activities[0]["timestamp"])
            last_updated = dt.strftime("%b %d, %Y")
        except Exception:
            last_updated = "Today"

    return {
        "resumes": resumes,
        "coverLetters": cover_letters,
        "activities": activities,
        "stats": {
            "totalResumes": len(resumes),
            "totalCoverLetters": len(cover_letters),
            "totalDocuments": len(resumes) + len(cover_letters),
            "lastUpdated": last_updated,
        },
    }


@app.post("/api/resumes")
def save_resume_endpoint(
    req: ResumeSaveRequest,
    user: Dict[str, Any] = Depends(_require_user),
) -> Dict[str, Any]:
    uid = user["id"]
    now = _now_iso()
    payload = dict(req.data)
    payload.setdefault("templateId", "modern_professional")
    payload.setdefault("accentColor", "#145BDB")
    doc_id = payload.get("id")
    personal = payload.get("personal") or {}
    career = payload.get("career") or {}
    title = payload.get("title") or career.get("targetRole") or personal.get("fullName") or "Untitled Resume"

    with get_connection() as conn:
        if doc_id:
            existing = conn.execute(
                "SELECT id, created_at FROM user_resumes WHERE id = ? AND user_id = ?",
                (doc_id, uid),
            ).fetchone()
        else:
            existing = None

        if existing:
            payload["id"] = existing["id"]
            payload["userId"] = uid
            payload["title"] = title
            payload["createdAt"] = existing["created_at"]
            payload["updatedAt"] = now
            conn.execute(
                "UPDATE user_resumes SET title = ?, data_json = ?, updated_at = ? WHERE id = ? AND user_id = ?",
                (title, json.dumps(payload), now, existing["id"], uid),
            )
            act_title = f"Updated resume: {title}"
        else:
            new_id = f"res_{uuid.uuid4().hex[:14]}"
            payload["id"] = new_id
            payload["userId"] = uid
            payload["title"] = title
            payload["createdAt"] = now
            payload["updatedAt"] = now
            conn.execute(
                "INSERT INTO user_resumes (id, user_id, title, data_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
                (new_id, uid, title, json.dumps(payload), now, now),
            )
            act_title = f"Created resume: {title}"

    _log_activity(uid, "resume", act_title)
    return {"resume": payload}


@app.delete("/api/resumes/{doc_id}")
def delete_resume_endpoint(doc_id: str, user: Dict[str, Any] = Depends(_require_user)) -> Dict[str, bool]:
    with get_connection() as conn:
        row = conn.execute(
            "SELECT title FROM user_resumes WHERE id = ? AND user_id = ?",
            (doc_id, user["id"]),
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Resume not found.")
        conn.execute("DELETE FROM user_resumes WHERE id = ? AND user_id = ?", (doc_id, user["id"]))
    _log_activity(user["id"], "resume", f"Deleted resume: {row['title']}")
    return {"ok": True}


@app.post("/api/cover-letters")
def save_cover_letter_endpoint(
    req: CoverLetterSaveRequest,
    user: Dict[str, Any] = Depends(_require_user),
) -> Dict[str, Any]:
    uid = user["id"]
    now = _now_iso()
    payload = dict(req.data)
    payload.setdefault("templateId", "modern_professional")
    payload.setdefault("accentColor", "#145BDB")
    doc_id = payload.get("id")
    company = payload.get("companyName") or "Company"
    job_title = payload.get("jobTitle") or "Role"

    with get_connection() as conn:
        if doc_id:
            existing = conn.execute(
                "SELECT id, created_at FROM user_cover_letters WHERE id = ? AND user_id = ?",
                (doc_id, uid),
            ).fetchone()
        else:
            existing = None

        if existing:
            payload["id"] = existing["id"]
            payload["userId"] = uid
            payload["createdAt"] = existing["created_at"]
            payload["updatedAt"] = now
            conn.execute(
                """
                UPDATE user_cover_letters
                SET company_name = ?, job_title = ?, data_json = ?, updated_at = ?
                WHERE id = ? AND user_id = ?
                """,
                (company, job_title, json.dumps(payload), now, existing["id"], uid),
            )
            act_title = f"Updated cover letter for {company}"
        else:
            new_id = f"cl_{uuid.uuid4().hex[:14]}"
            payload["id"] = new_id
            payload["userId"] = uid
            payload["createdAt"] = now
            payload["updatedAt"] = now
            conn.execute(
                """
                INSERT INTO user_cover_letters (id, user_id, company_name, job_title, data_json, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (new_id, uid, company, job_title, json.dumps(payload), now, now),
            )
            act_title = f"Generated cover letter for {company} ({job_title})"

    _log_activity(uid, "cover_letter", act_title)
    return {"coverLetter": payload}


@app.delete("/api/cover-letters/{doc_id}")
def delete_cover_letter_endpoint(doc_id: str, user: Dict[str, Any] = Depends(_require_user)) -> Dict[str, bool]:
    with get_connection() as conn:
        row = conn.execute(
            "SELECT company_name FROM user_cover_letters WHERE id = ? AND user_id = ?",
            (doc_id, user["id"]),
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Cover letter not found.")
        conn.execute("DELETE FROM user_cover_letters WHERE id = ? AND user_id = ?", (doc_id, user["id"]))
    _log_activity(user["id"], "cover_letter", f"Deleted cover letter for {row['company_name'] or 'Company'}")
    return {"ok": True}


# ── AI & ATS Endpoints (Protected, Server-Side Key) ──────────

@app.post("/api/ai/resume-enhance")
def ai_resume_enhance(
    resume: Dict[str, Any],
    user: Dict[str, Any] = Depends(_require_user),
) -> Dict[str, Any]:
    personal = resume.get("personal") or {}
    career = resume.get("career") or {}
    skills_obj = resume.get("skills") or {}
    full_name = personal.get("fullName") or "the candidate"
    role = career.get("targetRole") or "Professional"
    skills = ", ".join(
        (skills_obj.get("technical") or [])
        + (skills_obj.get("programmingLanguages") or [])
        + (skills_obj.get("frameworks") or [])
    )

    system = (
        "You are an executive resume writer and ATS specialist. "
        "Never invent facts, names, degrees, companies, or metrics not provided by the user. "
        "Enhance descriptions using strong action verbs (XYZ format). "
        "Respond strictly in valid JSON without markdown code fences."
    )
    prompt = f"""
Create ATS-optimized resume content strictly from the user's real inputs:
Candidate: {full_name}
Target Role: {role}
Key Skills: {skills}
Raw Experience: {json.dumps(resume.get("experience") or [])}
Raw Projects: {json.dumps(resume.get("projects") or [])}

Return JSON:
{{
  "summary": "3-sentence high-impact professional summary",
  "objective": "2-sentence career objective",
  "improvedExperience": [
    {{ "id": "entry-id", "bullets": ["Action verb bullet 1", "Action verb bullet 2"] }}
  ],
  "improvedProjects": [
    {{ "id": "project-id", "bullets": ["Technical achievement bullet 1"] }}
  ]
}}
"""
    raw = _call_gemini(prompt, system, temperature=0.4)
    if raw:
        cleaned = re.sub(r"^```(?:json)?\s*", "", raw.strip(), flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```$", "", cleaned.strip())
        try:
            return json.loads(cleaned)
        except Exception:
            pass

    return {
        "summary": (
            f"Results-oriented {role} with hands-on experience in {skills or 'modern software engineering'}. "
            "Focused on building reliable, scalable solutions and delivering measurable impact."
        ),
        "objective": (
            f"Dedicated {role} seeking to apply proven technical expertise and problem-solving skills "
            "to drive high-impact outcomes."
        ),
        "improvedExperience": [
            {
                "id": exp.get("id", ""),
                "bullets": [b.strip() for b in (exp.get("responsibilities") or "").split("\n") if b.strip()]
                or [f"Delivered core technical initiatives as {exp.get('position') or role} at {exp.get('company') or 'the organization'}."],
            }
            for exp in (resume.get("experience") or [])
        ],
        "improvedProjects": [
            {
                "id": proj.get("id", ""),
                "bullets": [proj.get("description")] if proj.get("description") else [
                    f"Built {proj.get('title') or 'project'} using {proj.get('technologies') or 'modern technologies'}."
                ],
            }
            for proj in (resume.get("projects") or [])
        ],
    }


@app.post("/api/ai/cover-letter")
def ai_cover_letter(
    req: CoverLetterAIRequest,
    user: Dict[str, Any] = Depends(_require_user),
) -> Dict[str, str]:
    date_str = datetime.now().strftime("%B %d, %Y")
    is_regen = bool(req.previousContent and len(req.previousContent.strip()) > 50)
    regen_inst = ""
    if is_regen:
        regen_inst = (
            f"\nREGENERATION REQUIREMENT (Attempt #{req.regenerationAttempt or 1}):\n"
            "Produce a GENUINELY IMPROVED version of the previous draft. "
            "Do NOT reuse the same opening sentence or phrasing with minor word swaps. "
            "Sharpen how the candidate's real skills and projects address the job requirements.\n"
            f"Previous draft:\n{(req.previousContent or '')[:1800]}"
        )

    system = f"""You are an expert career counselor writing a formal, one-page A4 business cover letter.
STRICT RULES:
- Never invent qualifications, degrees, companies, names, or skills not provided by the user.
- Connect the candidate's actual skills, projects, and experience directly to the target job requirements.
- Keep length between 240 and 320 words so it fits cleanly on ONE A4 page.
- Zero emojis, zero markdown symbols (*, #).{regen_inst}
- Follow this structure:
Date: {date_str}

To
The Hiring Manager
{req.targetCompany}

Subject: Application for the {req.jobPosition} Position

Dear Hiring Manager,

[Opening paragraph]

[Main paragraph 1]

[Main paragraph 2]

[Closing paragraph]

Sincerely,
{req.fullName or '[Your Full Name]'}"""

    prompt = (
        f"Tone: {req.tone}\n"
        f"Candidate Name: {req.fullName or '[Your Full Name]'}\n"
        f"Education: {req.education or 'Not specified'}\n"
        f"Target Company: {req.targetCompany}\n"
        f"Role: {req.jobPosition}\n"
        f"Job Description: {req.jobDescription or 'Not provided'}\n"
        f"Skills: {req.relevantSkills or 'Not specified'}\n"
        f"Experience: {req.experience or 'Not specified'}\n"
        f"Projects: {req.projects or 'Not specified'}"
    )
    text = _call_gemini(prompt, system, temperature=0.75 if is_regen else 0.6)
    if text and len(text) > 120:
        return {"content": text}

    edu_clause = f" with a background in {req.education}" if req.education else ""
    proj_clause = (
        f" Through projects such as {req.projects},"
        if req.projects
        else " Through my academic projects and practical experience,"
    )
    fallback = (
        f"Date: {date_str}\n\n"
        f"To\nThe Hiring Manager\n{req.targetCompany}\n\n"
        f"Subject: Application for the {req.jobPosition} Position\n\n"
        "Dear Hiring Manager,\n\n"
        f"I am writing to express my strong interest in the {req.jobPosition} position at {req.targetCompany}. "
        f"I am a dedicated candidate{edu_clause}, with hands-on capabilities in {req.relevantSkills or 'software engineering and problem solving'}.\n\n"
        f"{proj_clause} I have applied {req.relevantSkills or 'modern engineering practices'}"
        f"{f', complemented by {req.experience}' if req.experience else ''}, to build reliable, user-focused solutions aligned with this role.\n\n"
        f"I welcome the opportunity to bring my analytical mindset and technical execution to {req.targetCompany}'s engineering team.\n\n"
        "Thank you for considering my application. I look forward to discussing how I can contribute to your organization.\n\n"
        f"Sincerely,\n{req.fullName or '[Your Full Name]'}"
    )
    return {"content": fallback}


@app.post("/api/ats/extract")
async def extract_resume_file(
    file: UploadFile = File(...),
    user: Dict[str, Any] = Depends(_require_user),
) -> Dict[str, str]:
    raw_bytes = await file.read()
    filename = (file.filename or "").lower()
    if filename.endswith(".pdf"):
        if PdfReader is None:
            raise HTTPException(status_code=500, detail="PDF parser unavailable on server.")
        reader = PdfReader(io.BytesIO(raw_bytes))
        pages = [p.extract_text() or "" for p in reader.pages]
        return {"text": "\n".join(pages).strip()}
    if filename.endswith(".docx"):
        if python_docx is None:
            raise HTTPException(status_code=500, detail="DOCX parser unavailable on server.")
        document = python_docx.Document(io.BytesIO(raw_bytes))
        parts = [p.text for p in document.paragraphs if p.text.strip()]
        for table in document.tables:
            for row in table.rows:
                row_txt = " | ".join(c.text.strip() for c in row.cells if c.text.strip())
                if row_txt:
                    parts.append(row_txt)
        return {"text": "\n".join(parts).strip()}
    raise HTTPException(status_code=400, detail="Unsupported file format. Upload PDF or DOCX.")


_STOP_WORDS = {
    "with", "that", "this", "from", "your", "will", "have", "more", "about", "work",
    "team", "experience", "skills", "years", "role", "company", "required", "preferred",
    "ability", "strong", "using", "including", "into", "such", "other", "their", "they",
    "what", "when", "where", "which", "while", "also", "well", "good", "great", "must",
}


def _extract_keywords(text: str) -> List[str]:
    words = [
        w for w in re.sub(r"[^a-z0-9+#.\s-]", " ", text.lower()).split()
        if len(w) >= 3 and w not in _STOP_WORDS
    ]
    freq: Dict[str, int] = {}
    for w in words:
        freq[w] = freq.get(w, 0) + 1
    return [k for k, _ in sorted(freq.items(), key=lambda x: -x[1])[:28]]


@app.post("/api/ai/ats-analyze")
def ai_ats_analyze(
    req: ATSAnalyzeRequest,
    user: Dict[str, Any] = Depends(_require_user),
) -> Dict[str, Any]:
    resume_text = req.resumeText.strip()
    if not resume_text:
        raise HTTPException(status_code=400, detail="Resume text is required.")

    res_low = resume_text.lower()
    has_jd = len(req.jobDescription.strip()) > 10
    jd_keywords = _extract_keywords(req.jobDescription) if has_jd else []
    matched = [kw for kw in jd_keywords if kw in res_low]
    missing = [kw for kw in jd_keywords if kw not in res_low]
    keyword_pct = (
        round((len(matched) / len(jd_keywords)) * 100)
        if has_jd and jd_keywords
        else min(92, 55 + min(37, round(len(resume_text.split()) / 10)))
    )

    section_status = {
        "Contact Info": bool(re.search(r"@|linkedin|phone|\+?\d{7,}", resume_text, re.I)),
        "Summary": bool(re.search(r"summary|objective|profile", resume_text, re.I)),
        "Experience": bool(re.search(r"experience|employment|work history|intern", resume_text, re.I)),
        "Education": bool(re.search(r"education|university|college|b\.tech|bachelor|master|degree", resume_text, re.I)),
        "Skills": bool(re.search(r"skills|technologies|frameworks|languages", resume_text, re.I)),
        "Projects": bool(re.search(r"projects|portfolio", resume_text, re.I)),
    }
    section_completeness = round((sum(1 for v in section_status.values() if v) / 6) * 100)

    has_bullets = bool(re.search(r"(^|\n)\s*[-•*]", resume_text))
    has_metrics = bool(re.search(r"\d+%|\$\d+|\d+\s*(users|ms|x|projects|clients)", resume_text, re.I))
    word_count = len(resume_text.split())
    formatting_base = 65 + (15 if has_bullets else 0) + (10 if has_metrics else 0) + (10 if 200 <= word_count <= 900 else 0)

    system = (
        "You are an expert ATS (Applicant Tracking System) evaluator. "
        "Analyze the resume text strictly against the job description. Never invent facts. "
        "Respond ONLY with valid JSON (no markdown fences)."
    )
    prompt = f"""
Resume Text:
{resume_text[:5000]}

{f'Job Description:{chr(10)}{req.jobDescription[:3500]}{chr(10)}Calculated keyword overlap: {keyword_pct}%. Missing terms: {", ".join(missing[:12])}.' if has_jd else 'No specific Job Description provided. Perform a General ATS Readiness Audit.'}

Return JSON:
{{
  "overallScore": number (0-100),
  "technicalSkillsMatch": number (0-100),
  "experienceMatch": number (0-100),
  "educationMatch": number (0-100),
  "formattingQuality": number (0-100),
  "missingSkills": ["skill1", "skill2"],
  "recommendations": ["actionable tip 1", "actionable tip 2", "actionable tip 3", "actionable tip 4", "actionable tip 5"]
}}
"""
    raw = _call_gemini(prompt, system, temperature=0.3)
    if raw:
        cleaned = re.sub(r"^```(?:json)?\s*", "", raw.strip(), flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```$", "", cleaned.strip())
        try:
            parsed = json.loads(cleaned)
            return {
                "overallScore": min(100, max(0, int(parsed.get("overallScore", round((keyword_pct + section_completeness) / 2))))),
                "keywordMatchPct": keyword_pct,
                "technicalSkillsMatch": min(100, max(0, int(parsed.get("technicalSkillsMatch", keyword_pct)))),
                "experienceMatch": min(100, max(0, int(parsed.get("experienceMatch", 72 if section_status["Experience"] else 42)))),
                "educationMatch": min(100, max(0, int(parsed.get("educationMatch", 85 if section_status["Education"] else 45)))),
                "formattingQuality": min(100, max(0, int(parsed.get("formattingQuality", formatting_base)))),
                "sectionCompleteness": section_completeness,
                "matchedKeywords": matched[:15],
                "missingKeywords": missing[:12],
                "missingSkills": (parsed.get("missingSkills") or missing)[:10],
                "recommendations": (parsed.get("recommendations") or [])[:6],
                "sectionStatus": section_status,
            }
        except Exception:
            pass

    overall = round(keyword_pct * 0.5 + section_completeness * 0.3 + formatting_base * 0.2)
    recs = [
        f"Incorporate missing job-description terms naturally where accurate: {', '.join(missing[:5])}."
        if missing
        else "Good keyword alignment with the target description.",
        "Quantify achievements with measurable metrics (e.g., %, latency, users, revenue)."
        if not has_metrics
        else "Strong use of quantifiable metrics — keep leading bullets with action verbs.",
        "Use clean bullet points (- or •) for experience and project entries to improve ATS readability."
        if not has_bullets
        else "Bullet structure is ATS-readable; ensure consistent formatting across sections.",
        "Add a concise 2–3 sentence Professional Summary tailored to the target role."
        if not section_status["Summary"]
        else "Ensure your Professional Summary mirrors the target job title.",
    ]
    return {
        "overallScore": min(100, max(0, overall)),
        "keywordMatchPct": keyword_pct,
        "technicalSkillsMatch": keyword_pct,
        "experienceMatch": 74 if section_status["Experience"] else 40,
        "educationMatch": 84 if section_status["Education"] else 45,
        "formattingQuality": min(100, formatting_base),
        "sectionCompleteness": section_completeness,
        "matchedKeywords": matched[:15],
        "missingKeywords": missing[:12],
        "missingSkills": missing[:8],
        "recommendations": recs,
        "sectionStatus": section_status,
    }


@app.post("/api/ai/ats-improve")
def ai_ats_improve(
    req: ATSImproveRequest,
    user: Dict[str, Any] = Depends(_require_user),
) -> Dict[str, Any]:
    system = (
        "You are an ethical AI resume editor. Preserve the candidate's actual qualifications, degrees, companies, and real experience. "
        "NEVER invent skills, employment history, certifications, or achievements. "
        "Respond strictly in valid JSON without markdown fences."
    )
    prompt = f"""
Original Resume:
{req.resumeText[:4500]}

Target Job Description:
{req.jobDescription[:2500]}

Missing Keywords (only include if truthful to the resume): {', '.join(req.missingKeywords)}

Return JSON:
{{
  "improvedSummary": "Rewritten 3-sentence professional summary grounded strictly in the resume facts",
  "bulletImprovements": ["Rewritten strong action-verb bullet 1", "Rewritten bullet 2", "Rewritten bullet 3"],
  "notes": "Brief explanation of what was improved without fabricating anything"
}}
"""
    raw = _call_gemini(prompt, system, temperature=0.4)
    if raw:
        cleaned = re.sub(r"^```(?:json)?\s*", "", raw.strip(), flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```$", "", cleaned.strip())
        try:
            parsed = json.loads(cleaned)
            return {
                "improvedSummary": parsed.get("improvedSummary", ""),
                "bulletImprovements": parsed.get("bulletImprovements", []),
                "notes": parsed.get("notes", "Tailored wording to align with the job description while preserving your actual experience."),
            }
        except Exception:
            pass

    return {
        "improvedSummary": "Results-focused professional with hands-on experience delivering technical initiatives aligned with the target role requirements, leveraging existing skills and measurable project outcomes.",
        "bulletImprovements": [
            "Lead bullet points with strong action verbs (Architected, Engineered, Automated, Optimized) and include real measurable outcomes.",
            "Surface relevant existing tools and technologies from your projects directly under your experience bullets.",
            "Keep formatting clean and single-column for optimal ATS parsing.",
        ],
        "notes": "Structured improvements generated without inventing any unverified qualifications.",
    }
