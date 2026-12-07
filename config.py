# ============================================================
# RESUMATE AI — config.py
# Central configuration loaded from environment variables.
# ============================================================

import os
import tempfile
from pathlib import Path
from dotenv import load_dotenv

# Load .env file
load_dotenv()

# ── Paths ────────────────────────────────────────────────────
BASE_DIR = Path(__file__).parent
DATA_DIR = (Path(tempfile.gettempdir()) / "resumate_data") if os.getenv("VERCEL") else (BASE_DIR / "data")
ASSETS_DIR = BASE_DIR / "assets"
DATA_DIR.mkdir(parents=True, exist_ok=True)

# ── Gemini API ───────────────────────────────────────────────
GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")

# ── Application ──────────────────────────────────────────────
APP_NAME = "RESUMATE AI"
APP_TAGLINE = "Your Career. Your Story. Powered by AI."
APP_VERSION = "1.0.0"
APP_ENV = os.getenv("APP_ENV", "development")
DEBUG = os.getenv("DEBUG", "True").lower() == "true"

# ── Database ─────────────────────────────────────────────────
DATABASE_PATH = DATA_DIR / os.getenv("DATABASE_PATH", "resumate.db").replace("data/", "")

# ── File Upload ──────────────────────────────────────────────
MAX_UPLOAD_SIZE_MB = int(os.getenv("MAX_UPLOAD_SIZE_MB", "10"))
ALLOWED_UPLOAD_TYPES = ["pdf", "docx", "doc"]

# ── Resume Templates (Black & White Format) ─────────────────
RESUME_TEMPLATES = [
    {"id": "professional_single_column", "name": "Professional Single Column", "icon": "📄", "desc": "Centered masthead, icon contacts & clean B&W single-column"},
    {"id": "modern_professional", "name": "Modern Professional",  "icon": "✨", "desc": "Split corporate header, balanced spacing & crisp B&W rules"},
    {"id": "executive_elite",     "name": "Executive Elite",      "icon": "🏛️", "desc": "Centered serif masthead, double rules & executive summary"},
    {"id": "minimalist_ats",      "name": "Minimalist ATS",       "icon": "🎯", "desc": "Single-column black-and-white layout built for 100% ATS clarity"},
    {"id": "creative_portfolio",  "name": "Creative Portfolio",   "icon": "🎨", "desc": "Asymmetric dark banner, monogram badge & project showcase grid"},
    {"id": "technical_developer", "name": "Technical Developer",  "icon": "💻", "desc": "Monospace accents, terminal skill matrix & projects-first"},
    {"id": "academic_scholar",    "name": "Academic Scholar",     "icon": "🎓", "desc": "Education-first formal academic CV with coursework & research"},
    {"id": "corporate_classic",   "name": "Corporate Classic",    "icon": "💼", "desc": "Traditional left header with shaded full-width section bars"},
    {"id": "modern_sidebar",      "name": "Modern Sidebar",       "icon": "📐", "desc": "True two-column split with dedicated dark skills sidebar"},
    {"id": "elegant_gradient",    "name": "Elegant Gradient",     "icon": "🌸", "desc": "Soft gradient header strip & rounded summary callout box"},
    {"id": "bold_impact",         "name": "Bold Impact",          "icon": "⚡", "desc": "Oversized uppercase banner & thick left vertical accent bars"},
]

COVER_LETTER_TEMPLATES = [
    {"id": "modern_professional", "name": "Modern Professional"},
    {"id": "corporate_classic",   "name": "Corporate Classic"},
    {"id": "minimalist",          "name": "Minimalist"},
    {"id": "executive",           "name": "Executive"},
    {"id": "creative",            "name": "Creative"},
    {"id": "technical",           "name": "Technical"},
    {"id": "academic",            "name": "Academic"},
    {"id": "elegant",             "name": "Elegant"},
]

ACCENT_COLORS = [
    {"name": "Electric Purple", "value": "#7C3AED"},
    {"name": "Ocean Blue",      "value": "#2563EB"},
    {"name": "Emerald Green",   "value": "#059669"},
    {"name": "Rose Red",        "value": "#DC2626"},
    {"name": "Amber Gold",      "value": "#D97706"},
    {"name": "Slate Gray",      "value": "#475569"},
]

# ── AI Tones ─────────────────────────────────────────────────
WRITING_TONES = ["Professional", "Confident", "Creative", "Concise", "Academic"]

# ── Experience Levels ────────────────────────────────────────
EXPERIENCE_LEVELS = ["Fresher / Entry Level", "1–2 Years", "3–5 Years", "5–10 Years", "10+ Years / Senior"]

# ── Industries ───────────────────────────────────────────────
INDUSTRIES = [
    "Information Technology", "Software Engineering", "Data Science & AI",
    "Cybersecurity", "Cloud Computing", "DevOps", "Product Management",
    "UI/UX Design", "Digital Marketing", "Finance & FinTech",
    "Healthcare & MedTech", "Education & EdTech", "E-Commerce",
    "Consulting", "Research", "Other",
]
