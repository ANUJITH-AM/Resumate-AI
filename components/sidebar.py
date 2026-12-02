# ============================================================
# RESUMATE AI — components/sidebar.py
# Premium sidebar navigation component.
# ============================================================

import base64
from pathlib import Path
import streamlit as st
from config import APP_NAME, APP_TAGLINE, GEMINI_API_KEY, GEMINI_MODEL


PAGES = [
    {"key": "home",         "icon": "🏠", "label": "Home"},
    {"key": "dashboard",    "icon": "📊", "label": "Dashboard"},
    {"key": "builder",      "icon": "📝", "label": "Resume Builder"},
    {"key": "cover_letter", "icon": "✉️",  "label": "Cover Letter"},
    {"key": "templates",    "icon": "🎨", "label": "Templates"},
    {"key": "ats",          "icon": "🎯", "label": "ATS Analyzer"},
    {"key": "copilot",      "icon": "🤖", "label": "Career Copilot"},
]


def render_sidebar():
    """Render the full sidebar with logo, navigation, and status."""
    with st.sidebar:
        # ── Logo / Brand ──────────────────────────────────────
        logo_path = Path(__file__).parent.parent / "assets" / "images" / "resumate-logo.jpg"
        logo_html = '<div style="font-size:2.5rem; margin-bottom:0.25rem;">⚡</div>'
        if logo_path.exists():
            b64 = base64.b64encode(logo_path.read_bytes()).decode("utf-8")
            logo_html = (
                f'<img src="data:image/jpeg;base64,{b64}" alt="Resumate AI" '
                f'style="width:58px;height:58px;border-radius:14px;object-fit:cover;'
                f'margin:0 auto 0.5rem auto;display:block;'
                f'box-shadow:0 0 22px rgba(124,58,237,0.55);border:1px solid rgba(255,255,255,0.15);" />'
            )

        st.markdown(f"""
        <div style="text-align:center; padding: 1rem 0 1.5rem 0;">
            {logo_html}
            <div style="font-size:1.4rem; font-weight:900; letter-spacing:-0.02em;
                        background: linear-gradient(135deg, #A855F7, #38BDF8);
                        -webkit-background-clip: text; -webkit-text-fill-color: transparent;
                        background-clip: text;">
                RESUMATE AI
            </div>
            <div style="font-size:0.65rem; color:#6B7280; margin-top:0.2rem; letter-spacing:0.05em;">
                YOUR CAREER · YOUR STORY · POWERED BY AI
            </div>
        </div>
        """, unsafe_allow_html=True)

        st.markdown("---")

        # ── Navigation ────────────────────────────────────────
        current_page = st.session_state.get("current_page", "home")

        st.markdown("""
        <div style="font-size:0.7rem; font-weight:600; color:#6B7280;
                    letter-spacing:0.1em; text-transform:uppercase;
                    padding: 0 0.5rem; margin-bottom:0.5rem;">
            Navigation
        </div>
        """, unsafe_allow_html=True)

        for page in PAGES:
            is_active = current_page == page["key"]
            if is_active:
                st.markdown(f"""
                <div style="
                    background: linear-gradient(135deg, rgba(124,58,237,0.25), rgba(37,99,235,0.15));
                    border: 1px solid rgba(124,58,237,0.4);
                    border-radius: 10px;
                    padding: 0.6rem 1rem;
                    margin-bottom: 0.3rem;
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    cursor: pointer;
                ">
                    <span style="font-size:1.1rem;">{page['icon']}</span>
                    <span style="font-weight:600; color:#A78BFA; font-size:0.9rem;">{page['label']}</span>
                    <span style="margin-left:auto; width:6px; height:6px; border-radius:50%;
                                 background:#7C3AED; display:inline-block;"></span>
                </div>
                """, unsafe_allow_html=True)
            else:
                if st.button(
                    f"{page['icon']}  {page['label']}",
                    key=f"nav_{page['key']}",
                    use_container_width=True,
                ):
                    st.session_state["current_page"] = page["key"]
                    st.rerun()

        st.markdown("---")

        # ── AI Status ─────────────────────────────────────────
        api_ok = bool(GEMINI_API_KEY and GEMINI_API_KEY != "your_gemini_api_key_here")
        status_color = "#10B981" if api_ok else "#F59E0B"
        status_text  = "AI Connected" if api_ok else "Demo Mode"
        status_icon  = "🟢" if api_ok else "🟡"

        st.markdown(f"""
        <div style="background: rgba(17,24,39,0.8); border: 1px solid rgba(124,58,237,0.2);
                    border-radius: 10px; padding: 0.75rem 1rem; margin-bottom: 0.75rem;">
            <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.3rem;">
                <span>{status_icon}</span>
                <span style="font-size:0.8rem; font-weight:600; color:{status_color};">{status_text}</span>
            </div>
            <div style="font-size:0.7rem; color:#94A3B8;">
                {f"{GEMINI_MODEL} active" if api_ok else "Add GEMINI_API_KEY to .env"}
            </div>
        </div>
        """, unsafe_allow_html=True)

        # ── Resumes count ─────────────────────────────────────
        resume_count = len(st.session_state.get("saved_resumes", []))
        if resume_count > 0:
            st.markdown(f"""
            <div style="text-align:center; padding:0.5rem; color:#6B7280; font-size:0.75rem;">
                💾 {resume_count} resume{'s' if resume_count != 1 else ''} saved
            </div>
            """, unsafe_allow_html=True)

        # ── Version ───────────────────────────────────────────
        st.markdown("""
        <div style="text-align:center; padding-top:1rem; color:#374151; font-size:0.65rem;">
            RESUMATE AI v1.0.0<br>
            Wyntrix Innovation OPC Pvt Ltd<br>
            Generative AI Internship Project
        </div>
        """, unsafe_allow_html=True)

    return st.session_state.get("current_page", "home")
