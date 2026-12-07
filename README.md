# ⚡ RESUMATE AI — AI-Powered Resume, Cover Letter & ATS Studio

> **"Where your skills meet intelligent technology and opportunities meet preparation."**  
> *Full-stack AI career platform featuring authentication-first per-user vaults, a 7-step AI Resume Builder (11 templates), an AI Cover Letter Studio (8 templates with genuine regeneration), an ATS Resume Analyzer, and single-page vector PDF / DOCX exports.*

---

## 🌐 Live Localhost URLs

- 🚀 **React + Three.js Studio App (Primary):** [http://localhost:3000](http://localhost:3000)
- ⚙️ **FastAPI Backend API (SQLite + Gemini Proxy):** [http://127.0.0.1:8000](http://127.0.0.1:8000)
- ⚡ **Streamlit Python App (Secondary):** [http://localhost:8501](http://localhost:8501)

---

## 🎨 Design System & Theme

Resumate AI uses a high-contrast **Electric Blue & Deep Black** SaaS aesthetic with GPU-accelerated Three.js 3D particle starfields, orbital rings, holographic card borders, and mouse-reactive parallax:

| Token | Color | Usage |
| :--- | :--- | :--- |
| **Primary** | Electric Blue (`#145BDB`) | Primary CTAs, active nav states, focus rings, 3D starfield & glows |
| **Secondary** | Pure White (`#FFFFFF`) | Primary headings, secondary action pills, A4 document paper |
| **Main Dark** | Deep Black (`#080B12`) | Application canvas and fixed sidebar background |
| **Dark Blue** | Navy (`#0D1B35`) | Glassmorphic cards, auth panels, and surface gradients |
| **Light Background / Text** | Soft White (`#F1F5F9`) | Secondary readable text and subtle UI surfaces |

---

## 🛠️ Tech Stack

### 1. Primary Web Studio (`resumate-app/` + `api_server.py`)

| Layer | Technology / Library | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | React 19 + TypeScript | Component-driven UI with strict type safety |
| **Build Tool & Proxy** | Vite 8 | Fast HMR dev server and `/api` proxy to FastAPI (`127.0.0.1:8000`) |
| **Styling & Motion** | Tailwind CSS 3.4 + Custom CSS 3D | Deep Black / Navy / Electric Blue glassmorphism, `Sora` + `Inter` fonts |
| **3D & Celebrations** | Three.js + `canvas-confetti` | Real-time 3D starfield, orbital rings, 3D stacked cards, mouse-tilt |
| **Backend API** | FastAPI + Uvicorn (`api_server.py`) | Authentication, session tokens, per-user CRUD, PDF/DOCX extraction, AI proxy |
| **Database** | SQLite3 (`data/resumate.db`, WAL mode) | `auth_users`, `auth_sessions`, `user_resumes`, `user_cover_letters`, `user_activities` |
| **Generative AI** | Google Gemini (`gemini-3-flash-preview`) | Server-side AI calls (API key never exposed in frontend code) |
| **PDF & Word Export** | `jspdf` + `html2canvas` + `docx` | Clean single-page / smart-paginated A4 PDF and `.docx` downloads |
| **ATS File Parsing** | `pdfjs-dist` + `mammoth` + Server `pypdf` / `python-docx` | Dual client & backend text extraction from `.pdf` and `.docx` uploads |

### 2. Secondary Python / Streamlit App (`app.py`)

| Layer | Technology / Library | Purpose |
| :--- | :--- | :--- |
| **Language & UI** | Python 3.13 + Streamlit 1.41+ | Multi-page Python web interface |
| **Generative AI** | Google Gemini (`google-genai` SDK) | Resume generation, cover letters, ATS scoring, Career Copilot |
| **Export & Parsing** | ReportLab 4.2, `python-docx`, PyMuPDF (`fitz`) | Server-side PDF/DOCX generation and extraction |

---

## 🔄 Complete Working of the Website

```mermaid
flowchart TD
    V["Visitor opens http://localhost:3000"] --> AUTH{"Valid Session Token?"}
    AUTH -- "No" --> LOGIN["Standalone Sign In / Sign Up Gate"]
    LOGIN --> REG["POST /api/auth/register or /api/auth/login (PBKDF2-SHA256 + SQLite)"]
    REG --> DASH["Studio Dashboard (Per-User Isolated Stats & Activity)"]
    AUTH -- "Yes (GET /api/auth/me)" --> DASH

    DASH --> RB["7-Step Resume Builder"]
    DASH --> CL["AI Cover Letter Generator"]
    DASH --> ATS["ATS Resume Analyzer"]
    DASH --> TPL["Template Gallery (11 Generic Layouts)"]
    DASH --> DOCS["Saved Documents Vault"]

    RB --> RB_AI["POST /api/ai/resume-enhance (Zero-Hallucination Gemini)"]
    RB_AI --> RB_OUT["Save to SQLite + Single-Page A4 PDF / DOCX"]

    CL --> CL_AI["POST /api/ai/cover-letter (Resume-Grounded + Regenerate)"]
    CL_AI --> CL_OUT["Edit Inline + Save to SQLite + 1-Page A4 PDF / DOCX"]

    ATS --> ATS_UP["Upload PDF/DOCX or Select Saved Resume"]
    ATS_UP --> ATS_AI["POST /api/ai/ats-analyze -> Score, Keywords, Formatting"]
    ATS_AI --> ATS_IMP["POST /api/ai/ats-improve -> Apply to Resume Builder"]
```

### 1. Authentication-First Security & Per-User Isolation
- **Mandatory Auth Gate:** Unauthenticated visitors see only the standalone **Sign In / Sign Up** screen. All internal routes (`Dashboard`, `Resumes`, `Cover letters`, `ATS analyzer`, `Templates`, `Saved docs`, and `Profile`) are protected and automatically redirect unauthenticated users to Login.
- **Password & Session Security:** Passwords are salted with 16-byte random hex salts and hashed via `PBKDF2-HMAC-SHA256` (`120,000` iterations). Sessions use 32-byte URL-safe Bearer tokens stored in SQLite (`auth_sessions`, 7-day expiry) and verified on every page refresh via `GET /api/auth/me`.
- **Strict Account Isolation:** Every resume, cover letter, activity log, and dashboard counter is scoped by `user_id` (`WHERE id = ? AND user_id = ?`). Newly registered users start with `0` documents and can never view or delete another user's files.
- **Logout:** `POST /api/auth/logout` deletes the session token from SQLite, clears browser storage, resets React state, and returns to the Login screen.

### 2. Studio Dashboard
- Displays a personalized greeting, 3D stacked floating resume cards, animated counters (`Resumes`, `Cover letters`, `Templates`, `Saved documents`), **Recent activity** timeline (`activityType`, `description`, `createdAt`), and **Quick actions**.

### 3. 7-Step Guided Resume Builder (`Resumes`)
1. **Personal Information:** Generic placeholders (`Enter your full name`, `Enter your email address`, `City, Country`, LinkedIn, GitHub, Portfolio).
2. **Career Objective:** Target Job Role, Experience Level, Professional Summary, and Career Objective.
3. **Education:** Multi-entry degrees, field of study, institution, Graduation Year, and **CGPA directly below Graduation Year**.
4. **Experience:** Multi-entry work/internship roles, company, duration, responsibilities, and achievements.
5. **Projects:** Multi-entry project titles, tech stack, and measurable impact descriptions.
6. **Skills (4 Ordered Subsections):**
   - **Technical Skills**
   - **Tools**
   - **Programming Languages**
   - **Languages Known**
7. **Achievements (Unified Section):**
   - **Awards & Recognitions**
   - **Certifications** (merged cleanly under Achievements)
   - **Coding Achievements** (platforms and problems solved)
- **AI Enhancement & Export:** Click **`GENERATE MY RESUME`** to call `/api/ai/resume-enhance` (refines summaries and action-verb bullets strictly from your inputs without inventing facts), switch across **11 generic templates**, and download a clean **single-page A4 PDF** (`exportElementToPdf`) or **DOCX**.

### 4. AI Cover Letter Generator (`Cover letters`)
- Import details directly from any saved resume, choose from **8 formal A4 business-letter templates**, and enter Target Company, Job Position, and optional Job Description.
- **Genuine AI Regeneration:** Clicking **Regenerate** sends `previousContent` and `regenerationAttempt` to `/api/ai/cover-letter` so Gemini produces a genuinely improved, non-repetitive draft grounded in your real resume data.
- Edit inline or preview on A4 paper, save to your personal vault, and export as a **one-page A4 PDF** or **DOCX**.

### 5. ATS Resume Analyzer (`ATS analyzer`)
- Upload `.pdf` or `.docx` resumes (extracted client-side via `pdfjs-dist` / `mammoth` with automatic server fallback via `/api/ats/extract` using `pypdf` / `python-docx`) or load a saved resume.
- Evaluates keyword overlap against an optional Target Job Description, section completeness, formatting/readability metrics (bullets, quantifiable metrics, word count), missing keywords/skills, and actionable AI suggestions via `/api/ai/ats-analyze`.
- Click **`Improve My Resume`** (`/api/ai/ats-improve`) to apply ethical, non-fabricated summary and bullet refinements directly in the Resume Builder.

### 6. Template Gallery & Saved Documents
- **Template Gallery (`Templates`):** Preview all **11 resume layouts** with neutral, generic placeholders (`[Your Full Name]`, `[Your Email Address]`, `[Company Name]`, etc.)—zero hardcoded personal names anywhere.
- **Saved Documents (`Saved docs`):** Search, filter, preview in A4 modal, edit, export PDF/DOCX, or delete your personal documents.

---

## 🔌 Backend API Endpoints (`api_server.py`)

| Method & Path | Auth | Description |
| :--- | :---: | :--- |
| `GET /api/health` | Public | Health check & Gemini API configuration status |
| `POST /api/auth/register` | Public | Register user with salted PBKDF2-SHA256 hash & create session |
| `POST /api/auth/login` | Public | Verify credentials & issue Bearer session token |
| `GET /api/auth/me` | Bearer | Validate active session token |
| `POST /api/auth/logout` | Bearer | Invalidate session token in SQLite |
| `PUT /api/auth/profile` | Bearer | Update user full name or password |
| `GET /api/documents` | Bearer | Fetch user-scoped resumes, cover letters, activities & stats |
| `POST /api/resumes` | Bearer | Create or update a user-owned resume |
| `DELETE /api/resumes/{doc_id}` | Bearer | Delete a resume (enforces `user_id` ownership) |
| `POST /api/cover-letters` | Bearer | Create or update a user-owned cover letter |
| `DELETE /api/cover-letters/{doc_id}` | Bearer | Delete a cover letter (enforces `user_id` ownership) |
| `POST /api/ats/extract` | Bearer | Server-side PDF/DOCX text extraction fallback |
| `POST /api/ai/resume-enhance` | Bearer | Gemini AI resume summary & bullet enhancement |
| `POST /api/ai/cover-letter` | Bearer | Gemini AI cover letter generation & regeneration |
| `POST /api/ai/ats-analyze` | Bearer | Gemini AI + deterministic ATS scoring & gap analysis |
| `POST /api/ai/ats-improve` | Bearer | Gemini AI ethical resume rewrite suggestions |

---

## 📁 Project Structure

```text
Resumate AI/
├── api_server.py               # FastAPI backend (Auth, SQLite CRUD, ATS extraction, Gemini proxy)
├── app.py                      # Secondary Streamlit application
├── config.py                   # Central configuration & SQLite path
├── requirements.txt            # Python dependencies
├── database/
│   ├── db.py                   # SQLite connection pool (WAL mode) & helpers
│   └── models.py               # Relational table definitions
├── ai/                         # Python AI helpers for Streamlit app
├── components/                 # Streamlit UI components
├── utils/                      # Python PDF/DOCX/validator utilities
├── tests/                      # Python unit tests
└── resumate-app/               # Primary React + TypeScript + Vite Studio
    ├── vite.config.ts          # Dev server + /api proxy to 127.0.0.1:8000
    └── src/
        ├── App.tsx             # Auth-first router & protected workspace shell
        ├── index.css           # Electric Blue & Deep Black theme + 3D glass CSS
        ├── services/
        │   ├── db.ts           # Backend API auth, session & document client
        │   └── gemini.ts       # Authenticated /api/ai/* client (no exposed keys)
        ├── utils/
        │   ├── exportPdf.ts    # Single-page / smart-paginated A4 PDF exporter
        │   └── exportDocx.ts   # Word (.docx) exporter
        └── components/
            ├── AuthModal.tsx           # Standalone Sign In / Sign Up gate
            ├── AmbientBackground.tsx   # Three.js 3D starfield & orbital ring
            ├── StudioSidebar.tsx       # Responsive sidebar & mobile nav
            ├── Dashboard.tsx           # Stats, 3D card stack, activity & quick actions
            ├── ResumeBuilder.tsx       # 7-step resume editor + live preview
            ├── ResumePaper.tsx         # 11 ATS & designer resume templates
            ├── CoverLetterBuilder.tsx  # Resume-linked cover letter studio
            ├── CoverLetterPaper.tsx    # 8 formal A4 cover letter layouts
            ├── ATSAnalyzer.tsx         # PDF/DOCX ATS scorer & AI improver
            ├── TemplateGallery.tsx     # Generic template preview gallery
            ├── MyDocuments.tsx         # Personal document vault
            ├── DocumentPreviewModal.tsx# Full A4 preview & export modal
            └── UserProfileModal.tsx    # Account profile & password settings
```

---

## 🚀 Running Locally

### 1. Configure Environment
Create a `.env` file in the project root (`Resumate AI/.env`):
```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3-flash-preview
```

### 2. Start the FastAPI Backend (`http://127.0.0.1:8000`)
```bash
pip install -r requirements.txt
python -m uvicorn api_server:app --host 127.0.0.1 --port 8000
```

### 3. Start the React Studio App (`http://localhost:3000`)
```bash
cd resumate-app
npm install
npm run dev -- --host --port 3000
```
Vite automatically proxies `/api/*` requests to `http://127.0.0.1:8000`. Open [http://localhost:3000](http://localhost:3000) to sign up or sign in.

### Optional: Run the Secondary Streamlit App (`http://localhost:8501`)
```bash
python -m streamlit run app.py --server.port 8501
```
