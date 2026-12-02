# ⚡ RESUMATE AI — AI-Powered Resume & Cover Letter Studio

> **"Where your skills meet intelligent technology and opportunities meet preparation."**  
> *Developed as part of the Generative AI Internship at **Wyntrix Innovation OPC Private Limited**.*

---

## 🌐 Live Localhost URLs

- 🚀 **React + 3D Glassmorphic Studio App (Primary):** [http://localhost:3000](http://localhost:3000)
- ⚡ **Streamlit Python App (Secondary):** [http://localhost:8501](http://localhost:8501)

---

## 🛠️ Tech Stack Used

### 1. Primary Web Studio (`resumate-app/`)

| Layer | Technology / Library | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | React 19 + TypeScript | Component-driven UI with strict type safety |
| **Build Tool** | Vite 8 | Fast HMR dev server and optimized production bundling |
| **Styling & Design System** | Tailwind CSS 3.4 + Custom Glassmorphism CSS | Obsidian-indigo `#070616` theme, aurora/orb parallax, `Sora` + `Inter` typography |
| **3D & Motion Effects** | Three.js, CSS 3D Perspective, `canvas-confetti` | Interactive 3D stacked resume cards, mouse-tilt cards, celebration effects |
| **Icons** | Lucide React + Custom Brand SVGs | Crisp UI, contact, and platform icons |
| **Generative AI** | Google Gemini (`gemini-3.8-flash` REST API) | Zero-hallucination resume enhancement, cover letter drafting, ATS analysis & improvement |
| **PDF Export** | `jspdf` + `html2canvas` | Client-side A4 PDF generation |
| **Word Export** | `docx` | Client-side `.docx` generation for resumes and cover letters |
| **Document Parsing (ATS)** | `pdfjs-dist` + `mammoth` | Client-side text extraction from uploaded `.pdf` and `.docx` resumes |
| **Data & Auth Persistence** | LocalStorage Vault (`db.ts`) | Per-user accounts, saved resumes, cover letters, and activity timeline |

### 2. Python / Streamlit App (`Resumate AI/`)

| Layer | Technology / Library | Purpose |
| :--- | :--- | :--- |
| **Language & UI** | Python 3.13 + Streamlit 1.41+ | Multi-page Python web application |
| **3D Embedded Scenes** | Three.js + GSAP (via `st.components.v1.html`) | Holographic AI sphere, floating resume preview, and AI scan animation |
| **Generative AI** | Google Gemini (`google-genai` SDK, `gemini-3.8-flash`) | Resume generation, cover letters, ATS scoring, skill recommendations, Career Copilot |
| **Database** | SQLite3 (WAL Mode) | Persistent relational storage for users, resumes, cover letters, and ATS reports |
| **PDF & Word Export** | ReportLab 4.2 + `python-docx` 1.1 | Server-side PDF and `.docx` document compilation |
| **Document Parsing** | PyMuPDF (`fitz`) + `python-docx` | PDF and Word text extraction |
| **Charts & Config** | Plotly + `python-dotenv` | Interactive ATS gauges and environment variable management |

---

## 🔄 Application Workflow

```mermaid
flowchart LR
    A["1. Studio Dashboard"] --> B["2. 7-Step Resume Builder"]
    A --> C["3. Cover Letter Studio"]
    A --> D["4. ATS Resume Analyzer"]
    B --> E["Select Template (11 Designs) & Color"]
    E --> F["Gemini AI Enhancement"]
    F --> G["Live A4 Preview"]
    G --> H["Save to Vault / Export PDF & DOCX"]
    C --> I["Import Saved Resume + Target JD"]
    I --> J["Formal A4 Business Letter (8 Templates)"]
    J --> H
    D --> K["Upload PDF/DOCX or Select Resume"]
    K --> L["Optional Target JD -> Score (0-100) + Gaps"]
    L --> M["Improve My Resume -> Apply to Builder"]
    H --> N["5. Saved Documents Manager (Search, Filter, Edit, Export)"]
```

### Step-by-Step User Workflow

1. **Studio Dashboard**
   - Displays personalized welcome banner with 3D stacked floating resume cards, animated counters (`Resumes`, `Cover letters`, `Templates`, `Saved documents`), **Recent activity** timeline, and **Quick actions**.

2. **7-Step Guided Resume Builder (`Resumes`)**
   - **Step 1 — Personal Information:** Full Name, Email, Phone, Location, LinkedIn (username-only on resume), GitHub (username-only on resume), and Portfolio Website.
   - **Step 2 — Career Objective:** Target Job Role, Experience Level, Professional Summary, and Career Objective.
   - **Step 3 — Education:** Multi-entry degrees, field of study, institution, graduation year, and CGPA/percentage.
   - **Step 4 — Experience:** Multi-entry work/internship roles, durations, responsibilities, and achievements.
   - **Step 5 — Projects:** Multi-entry projects with title, technologies used, and impact description (rendered right after Experience).
   - **Step 6 — Skills:** Programming languages, frameworks, tools, technical domains, and soft skills.
   - **Step 7 — Achievements:** Certifications, awards/achievements, coding platforms with problems solved, and languages known.
   - Click **`GENERATE MY RESUME`** to refine summaries and bullets via Gemini AI without inventing facts, switch across **11 distinct templates** (including **Professional Single Column** in Black & White or any accent color), and export **PDF** or **DOCX**.

3. **Template Gallery (`Templates`)**
   - Browse live previews of all **11 resume layouts**:
     1. *Professional Single Column*
     2. *Modern Professional*
     3. *Executive Elite*
     4. *Minimalist ATS*
     5. *Creative Portfolio*
     6. *Technical Developer*
     7. *Academic Scholar*
     8. *Corporate Classic*
     9. *Modern Sidebar*
     10. *Elegant Gradient*
     11. *Bold Impact*

4. **Cover Letter Generator (`Cover letters`)**
   - Import candidate details from any saved resume, choose from **8 formal business-letter templates**, enter company/role/JD, and generate a structured white A4 cover letter (`Date`, `To / The Hiring Manager`, `Subject`, `Dear Hiring Manager`, Opening, Main Body, Closing, `Sincerely`). Export as **PDF** or **DOCX**.

5. **ATS Resume Analyzer (`ATS analyzer`)**
   - Upload a `.pdf` or `.docx` resume (or load a saved resume / paste text).
   - Optionally paste a Target Job Description (or leave blank for a **General ATS Readiness Audit**).
   - View the circular ATS score gauge (`Green 80–100`, `Orange 60–79`, `Red <60`), 6 compatibility breakdown bars, missing keywords/skills, and click **`Improve My Resume`** to apply AI-suggested refinements directly into the builder.

6. **Saved Documents (`Saved docs`)**
   - Search and filter saved resumes and cover letters, preview in full A4 modal, edit in builder, download **PDF** or **DOCX**, or delete.

---

## 🚀 Running Locally

### React Studio App (`http://localhost:3000`)
```bash
cd resumate-app
npm install
npm run dev -- --host --port 3000
```
Set `VITE_GEMINI_API_KEY` in `resumate-app/.env.local` before starting the React app.

### Streamlit App (`http://localhost:8501`)
```bash
pip install -r requirements.txt
python -m streamlit run app.py --server.port 8501
```
*(Create a `.env` file in the project root with `GEMINI_API_KEY=your_key` and `GEMINI_MODEL=gemini-3.8-flash`.)*
