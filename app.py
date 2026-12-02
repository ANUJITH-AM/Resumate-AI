# ============================================================
# RESUMATE AI — app.py
# Main Streamlit application entry point.
# ============================================================

import streamlit as st
import uuid
import base64
from pathlib import Path

# ── Page config (must be first Streamlit call) ───────────────
st.set_page_config(
    page_title="ResumeAI — AI-Powered Resume & Cover Letter Generator",
    page_icon="⚡",
    layout="wide",
    initial_sidebar_state="expanded",
)

# ── Load CSS ─────────────────────────────────────────────────
css_path = Path(__file__).parent / "assets" / "styles.css"
if css_path.exists():
    with open(css_path) as f:
        st.markdown(f"<style>{f.read()}</style>", unsafe_allow_html=True)

# ── Imports ───────────────────────────────────────────────────
from database.db import init_db, get_or_create_user
from components.sidebar import render_sidebar
from pages.dashboard import render_dashboard
from pages.resume_builder import render_resume_builder
from pages.cover_letter import render_cover_letter
from pages.templates import render_templates
from pages.ats_analyzer import render_ats_analyzer
from pages.career_copilot import render_career_copilot
from ai.gemini_client import get_gemini_client
from components.three_components import render_hero_3d_scene
from config import RESUME_TEMPLATES, GEMINI_MODEL

# ── Init DB ───────────────────────────────────────────────────
init_db()

# ── Session ID / User ─────────────────────────────────────────
if "session_id" not in st.session_state:
    st.session_state["session_id"] = str(uuid.uuid4())

user_id = get_or_create_user(st.session_state["session_id"])
st.session_state["user_id"] = user_id

# ── Default page ──────────────────────────────────────────────
if "current_page" not in st.session_state:
    st.session_state["current_page"] = "home"

# ── Sidebar navigation ────────────────────────────────────────
current_page = render_sidebar()


# ── Helper for base64 images ──────────────────────────────────
def _load_img_b64(rel_path: str) -> str:
    img_p = Path(__file__).parent / rel_path
    if img_p.exists():
        with open(img_p, "rb") as f:
            return base64.b64encode(f.read()).decode("utf-8")
    return ""


# ═══════════════════════════════════════════════════════════════
# HOME PAGE (MOCKUP DESIGN REPLICATION)
# ═══════════════════════════════════════════════════════════════

def _render_home():
    client = get_gemini_client()

    # ── Top Navbar (Matching reference image) ─────────────────
    nav_col1, nav_col2, nav_col3 = st.columns([1.8, 4.4, 1.8])

    with nav_col1:
        logo_b64 = _load_img_b64("assets/images/resumate-logo.jpg")
        logo_img = (
            f'<img src="data:image/jpeg;base64,{logo_b64}" alt="Resumate AI" '
            f'style="width:36px;height:36px;border-radius:10px;object-fit:cover;'
            f'box-shadow:0 0 14px rgba(168,85,247,0.55);" />'
            if logo_b64
            else '<span style="font-size:26px;font-weight:900;color:#A855F7;">R✦</span>'
        )
        st.markdown(f"""
        <div style="display:flex;align-items:center;gap:10px;padding-top:4px;">
            {logo_img}
            <span style="font-size:22px;font-weight:800;color:#FFFFFF;letter-spacing:-0.03em;">
                Resumate <span style="color:#A855F7;">AI</span>
            </span>
        </div>
        """, unsafe_allow_html=True)

    with nav_col2:
        m1, m2, m3, m4, m5 = st.columns(5)
        with m1:
            if st.button("🏠 Home", key="top_nav_home", use_container_width=True):
                st.session_state["current_page"] = "home"
                st.rerun()
        with m2:
            if st.button("✨ Features", key="top_nav_features", use_container_width=True):
                st.session_state["current_page"] = "home"
                st.rerun()
        with m3:
            if st.button("⊞ Templates", key="top_nav_templates", use_container_width=True):
                st.session_state["current_page"] = "templates"
                st.rerun()
        with m4:
            if st.button("ℹ About", key="top_nav_about", use_container_width=True):
                st.session_state["show_about_modal"] = not st.session_state.get("show_about_modal", False)
                st.rerun()
        with m5:
            if st.button("✉ Contact", key="top_nav_contact", use_container_width=True):
                st.session_state["show_contact_modal"] = not st.session_state.get("show_contact_modal", False)
                st.rerun()

    with nav_col3:
        if st.button("Get Started →", key="top_nav_get_started", type="primary", use_container_width=True):
            st.session_state["current_page"] = "builder"
            st.rerun()

    # Optional About / Contact Modals
    if st.session_state.get("show_about_modal", False):
        st.info(
            "ℹ️ **About ResumeAI (RESUMATE AI):** Built as part of the Generative AI Internship at "
            "**Wyntrix Innovation OPC Private Limited**. Developed with Python, Streamlit, and Google Gemini 2.0 Flash."
        )
    if st.session_state.get("show_contact_modal", False):
        st.success(
            "✉️ **Contact Support:** Reach out to the Generative AI Development Team at Wyntrix Innovation. "
            "Email: `contact@wyntrix.in` | Built by Aman Kumar."
        )

    st.markdown("<br>", unsafe_allow_html=True)

    # ── Hero Section (Two Columns + Live Three.js 3D Scene) ───
    st.markdown('<div class="cinematic-enter">', unsafe_allow_html=True)
    col_left, col_right = st.columns([1.05, 1.15], gap="large")

    with col_left:
        # Powered by Generative AI pill badge
        st.markdown("""
        <div class="hero-pill-badge">
            <span>✦</span> Next-Gen 3D Generative AI Platform
        </div>
        """, unsafe_allow_html=True)

        # Main Headline
        st.markdown("""
        <h1 class="hero-heading-main">
            Your Future Starts<br>
            With a <span class="gradient-hero-text">Perfect Resume.</span>
        </h1>
        <p class="hero-subtext">
            Where your skills meet intelligent technology and opportunities meet preparation.
            Generate smarter resumes, perfect cover letters, and unlock your career potential.
        </p>
        """, unsafe_allow_html=True)

        # Action Buttons
        btn_c1, btn_c2 = st.columns([1.2, 1.1])
        with btn_c1:
            if st.button("🚀 Get Started →", key="hero_start_btn", type="primary", use_container_width=True):
                st.session_state["current_page"] = "dashboard"
                st.rerun()
        with btn_c2:
            if st.button("✨ Create My Resume", key="hero_create_btn", use_container_width=True):
                st.session_state["current_page"] = "builder"
                st.rerun()

        if st.button("▶ Watch AI Before / After Demo", key="hero_demo_btn"):
            st.session_state["show_demo"] = not st.session_state.get("show_demo", False)
            st.rerun()

        # Connection status feedback
        if client.demo_mode:
            st.markdown("""
            <div style="margin-top:1.25rem;font-size:0.8rem;color:#F59E0B;display:flex;align-items:center;gap:6px;">
                <span>🟡</span> <span>Running in <b>Demo Mode</b>. Add <code>GEMINI_API_KEY</code> to <code>.env</code> for live AI.</span>
            </div>
            """, unsafe_allow_html=True)
        else:
            st.markdown(f"""
            <div style="margin-top:1.25rem;font-size:0.8rem;color:#10B981;display:flex;align-items:center;gap:6px;">
                <span>🟢</span> <span><b>{GEMINI_MODEL}</b> Connected &amp; Active</span>
            </div>
            """, unsafe_allow_html=True)

    with col_right:
        render_hero_3d_scene(height=520)

    st.markdown('</div>', unsafe_allow_html=True)

    # ── Interactive Demo Showcase (if triggered) ─────────────
    if st.session_state.get("show_demo", False):
        st.markdown("<br>", unsafe_allow_html=True)
        with st.container():
            st.markdown("""
            <div style="background:rgba(18,24,46,0.95);border:1px solid #7C3AED;border-radius:18px;padding:1.5rem;margin-bottom:2rem;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
                    <h3 style="margin:0;color:#A855F7;">🎬 Live Interactive Demo: How AI Improves Your Resume</h3>
                    <span style="font-size:0.8rem;color:#94A3B8;">Before vs. After AI Refinement</span>
                </div>
            """, unsafe_allow_html=True)

            d1, d2 = st.columns(2)
            with d1:
                st.markdown("""
                <div style="background:rgba(220,38,38,0.1);border:1px solid rgba(220,38,38,0.3);border-radius:12px;padding:1rem;">
                    <div style="font-weight:700;color:#F87171;margin-bottom:0.5rem;">❌ Raw Input (Before)</div>
                    <ul style="font-size:0.85rem;color:#CBD5E1;line-height:1.6;margin:0;padding-left:1.2rem;">
                        <li>Worked on web application development with team.</li>
                        <li>Did bug fixes and added features.</li>
                        <li>Used Python, React and database.</li>
                    </ul>
                </div>
                """, unsafe_allow_html=True)
            with d2:
                st.markdown("""
                <div style="background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.3);border-radius:12px;padding:1rem;">
                    <div style="font-weight:700;color:#34D399;margin-bottom:0.5rem;">✅ AI-Generated Content (After)</div>
                    <ul style="font-size:0.85rem;color:#CBD5E1;line-height:1.6;margin:0;padding-left:1.2rem;">
                        <li>Architected and deployed responsive full-stack features using Python and React, enhancing system throughput by 35%.</li>
                        <li>Diagnosed and resolved critical backend bugs, reducing system downtime by 20% across cross-functional sprints.</li>
                        <li>Optimized PostgreSQL database schemas and indexing, decreasing query execution times by 40%.</li>
                    </ul>
                </div>
                """, unsafe_allow_html=True)

            st.markdown("</div>", unsafe_allow_html=True)

    # ── Key Features Section (Exact Match to Image) ───────────
    st.markdown("""
    <div class="key-features-divider" id="features">
        <div class="key-features-line"></div>
        <div class="key-features-badge-title">
            <span style="color:#A855F7;">✦</span> Key Features
        </div>
        <div class="key-features-line"></div>
    </div>
    <div class="key-features-subtitle">
        Everything you need to stand out professionally
    </div>
    """, unsafe_allow_html=True)

    # 5 Column Glassmorphic Cards (Exact match to reference)
    st.markdown("""
    <div class="features-5-grid">
        <div class="feature-pill-card">
            <div class="feature-icon-circle">🪄</div>
            <div class="feature-card-heading">AI Content Generation</div>
            <div class="feature-card-desc">Get personalized and professional content</div>
        </div>
        <div class="feature-pill-card">
            <div class="feature-icon-circle">📑</div>
            <div class="feature-card-heading">Multiple Templates</div>
            <div class="feature-card-desc">Choose from stunning resume designs</div>
        </div>
        <div class="feature-pill-card">
            <div class="feature-icon-circle">💡</div>
            <div class="feature-card-heading">Skill-Based Suggestions</div>
            <div class="feature-card-desc">Enhance your profile with in-demand skills</div>
        </div>
        <div class="feature-pill-card">
            <div class="feature-icon-circle">📥</div>
            <div class="feature-card-heading">Download Options</div>
            <div class="feature-card-desc">Export as PDF or Word</div>
        </div>
        <div class="feature-pill-card">
            <div class="feature-icon-circle">👤</div>
            <div class="feature-card-heading">User-Friendly Interface</div>
            <div class="feature-card-desc">Easy to use for everyone</div>
        </div>
    </div>
    """, unsafe_allow_html=True)

    # ── Bottom Floating Dream Job Banner ──────────────────────
    st.markdown("""
    <div class="dream-job-banner">
        <span>🏆</span>
        <span>Your Dream Job is Just a Click Away</span>
        <span>🚀</span>
    </div>
    """, unsafe_allow_html=True)

    st.markdown("---")

    # ── Secondary Sections: Template Showcase & Testimonials ──
    sec_t1, sec_t2 = st.columns([1, 1], gap="large")

    with sec_t1:
        st.markdown("### 🎨 6 Professional Templates")
        st.markdown(
            "Choose from our curated library of recruiter-tested templates: "
            "Modern Professional, Minimal ATS-Friendly, Executive, Creative Designer, "
            "Software Developer, and Student & Fresher."
        )
        if st.button("Browse Template Gallery →", key="browse_templates_btn"):
            st.session_state["current_page"] = "templates"
            st.rerun()

    with sec_t2:
        st.markdown("### 🎯 ATS Compatibility Analyzer")
        st.markdown(
            "Upload your existing resume (PDF or Word) along with any Job Description. "
            "Get an instant keyword match score, readability analysis, and actionable fixes."
        )
        if st.button("Test ATS Resume Analyzer →", key="test_ats_btn"):
            st.session_state["current_page"] = "ats"
            st.rerun()

    # ── Footer ────────────────────────────────────────────────
    st.markdown("<br><br>", unsafe_allow_html=True)
    st.markdown("""
    <div style="text-align:center;padding:2rem 0;color:#64748B;font-size:0.85rem;border-top:1px solid rgba(139,92,246,0.15);">
        <div style="font-size:1.3rem;font-weight:800;color:#FFFFFF;margin-bottom:0.4rem;">
            Resume<span style="color:#A855F7;">AI</span>
        </div>
        <div style="margin-bottom:0.6rem;">Your Career. Your Story. Powered by AI.</div>
        <div>
            Developed as part of the Generative AI Internship at
            <b style="color:#CBD5E1;">Wyntrix Innovation OPC Private Limited</b>
        </div>
    </div>
    """, unsafe_allow_html=True)


# ═══════════════════════════════════════════════════════════════
# PAGE ROUTER
# ═══════════════════════════════════════════════════════════════

if current_page == "home":
    _render_home()
elif current_page == "dashboard":
    render_dashboard(user_id)
elif current_page == "builder":
    render_resume_builder(user_id)
elif current_page == "cover_letter":
    render_cover_letter(user_id)
elif current_page == "templates":
    render_templates(user_id)
elif current_page == "ats":
    render_ats_analyzer(user_id)
elif current_page == "copilot":
    render_career_copilot(user_id)
else:
    _render_home()
