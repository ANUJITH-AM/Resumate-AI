# ============================================================
# RESUMATE AI — pages/templates.py
# Template gallery with preview and selection.
# ============================================================

import streamlit as st
from config import RESUME_TEMPLATES, ACCENT_COLORS
from components.resume_preview import show_resume_preview

SAMPLE_RESUME = {
    "personal": {
        "full_name": "Arjun Mehta",
        "email": "arjun.mehta@email.com",
        "phone": "+91 98765 43210",
        "location": "Bengaluru, India",
        "linkedin": "linkedin.com/in/arjunmehta",
        "github": "github.com/arjunmehta",
    },
    "education": [{
        "degree": "B.Tech",
        "department": "Computer Science Engineering",
        "college": "IIT Bombay",
        "graduation_year": "2024",
        "cgpa": "8.7/10",
        "coursework": "DSA, ML, DBMS, Cloud Computing",
    }],
    "skills": {
        "programming_languages": ["Python", "Java", "JavaScript", "TypeScript"],
        "technical": ["Machine Learning", "REST APIs", "Microservices", "CI/CD"],
        "frameworks": ["React", "FastAPI", "TensorFlow", "Spring Boot"],
        "tools": ["Git", "Docker", "AWS", "VS Code", "Postman"],
        "soft": ["Leadership", "Communication", "Problem Solving"],
    },
    "experience": [{
        "job_title": "Software Engineer Intern",
        "company": "Google",
        "duration": "May 2023 – Aug 2023",
        "responsibilities": "Developed microservices for the Ads platform\nOptimised database queries reducing load by 35%",
        "achievements": "Reduced API response time by 40%",
    }],
    "projects": [{
        "title": "AI Resume Builder",
        "technologies": "Python, Streamlit, Gemini API, SQLite",
        "description": "Full-stack AI application to generate professional resumes",
        "contributions": "Full-stack development, AI integration",
        "achievements": "500+ users in first month",
    }],
    "certifications": [{
        "name": "Google Cloud Professional Data Engineer",
        "organization": "Google",
        "date": "Dec 2023",
    }],
    "career": {"target_role": "Full Stack Developer"},
}

SAMPLE_AI = {
    "summary": (
        "Results-driven Computer Science graduate from IIT Bombay with hands-on "
        "experience in full-stack development and machine learning. Demonstrated "
        "expertise in building scalable microservices at Google, achieving a 40% "
        "improvement in API response times. Passionate about leveraging AI to solve "
        "complex engineering challenges."
    ),
    "experience": [{
        "company": "Google",
        "ai_bullets": [
            "Developed and deployed 3 high-availability microservices for the Google Ads platform serving 10M+ requests daily",
            "Optimised PostgreSQL queries reducing database load by 35% and improving query execution time by 2.5x",
            "Collaborated with senior engineers in an Agile team to deliver features ahead of schedule",
        ],
    }],
    "projects": [{
        "title": "AI Resume Builder",
        "ai_bullets": [
            "Architected a full-stack AI-powered resume generation platform using Python, Streamlit, and Google Gemini API",
            "Implemented custom prompt engineering to generate ATS-optimised, role-specific resume content",
            "Achieved 500+ active users within the first month of launch with 4.8/5 user satisfaction",
        ],
    }],
}


def render_templates(user_id: int):
    st.markdown("""
    <h1 style="font-size:1.8rem;font-weight:900;margin-bottom:0.25rem;">🎨 Resume Templates</h1>
    <p style="color:#9CA3AF;margin-bottom:1.5rem;">
        Choose from 6 professional templates. Switching templates never deletes your data.
    </p>
    """, unsafe_allow_html=True)

    tab_gallery, tab_preview = st.tabs(["🖼️ Template Gallery", "👁️ Full Preview"])

    with tab_gallery:
        _render_gallery()

    with tab_preview:
        _render_full_preview()


def _render_gallery():
    st.markdown("#### Select a Template")

    # Accent color picker
    ac_names  = [a["name"]  for a in ACCENT_COLORS]
    ac_values = [a["value"] for a in ACCENT_COLORS]
    sel_ac = st.selectbox("Accent Color for Preview", options=ac_names,
                          key="tpl_accent_sel")
    accent = ac_values[ac_names.index(sel_ac)]

    st.markdown("<br>", unsafe_allow_html=True)

    # 2-column grid
    for row_start in range(0, len(RESUME_TEMPLATES), 2):
        cols = st.columns(2)
        for col_idx, tpl in enumerate(RESUME_TEMPLATES[row_start:row_start+2]):
            with cols[col_idx]:
                is_selected = st.session_state.get("rb_template") == tpl["id"]
                card_cls = "template-paper-3d active-template" if is_selected else "template-paper-3d"

                st.markdown(f"""
                <div class="{card_cls}">
                    <div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:0.75rem;">
                        <span style="font-size:1.8rem;">{tpl['icon']}</span>
                        <div>
                            <div style="font-weight:700;font-size:1rem;color:#F8FAFC;">{tpl['name']}</div>
                            <div style="font-size:0.8rem;color:#94A3B8;">{tpl['desc']}</div>
                        </div>
                        {'<span style="margin-left:auto;background:linear-gradient(135deg,#7C3AED,#06B6D4);color:white;'
                         'padding:3px 11px;border-radius:100px;font-size:0.7rem;font-weight:700;box-shadow:0 0 12px rgba(6,182,212,0.5);">ACTIVE</span>'
                         if is_selected else ''}
                    </div>
                """, unsafe_allow_html=True)

                # Mini preview
                _mini_preview(tpl["id"], accent)

                st.markdown("</div>", unsafe_allow_html=True)

                c1, c2 = st.columns(2)
                with c1:
                    if st.button(
                        "✅ Select" if not is_selected else "✓ Selected",
                        key=f"sel_tpl_{tpl['id']}",
                        use_container_width=True,
                        type="primary" if not is_selected else "secondary",
                    ):
                        st.session_state["rb_template"] = tpl["id"]
                        st.session_state["tpl_preview_id"] = tpl["id"]
                        st.session_state["tpl_accent"] = accent
                        st.success(f"✅ Template set to **{tpl['name']}**! Go to Resume Builder to build.")
                        st.rerun()
                with c2:
                    if st.button("👁️ Preview", key=f"prev_tpl_{tpl['id']}", use_container_width=True):
                        st.session_state["tpl_preview_id"] = tpl["id"]
                        st.session_state["tpl_accent"] = accent


def _mini_preview(template_id: str, accent: str):
    """Small structural thumbnail preview of each of the 10 templates."""
    if template_id == "modern_sidebar":
        st.markdown(f"""
        <div style="border-radius:8px;overflow:hidden;border:1px solid rgba(255,255,255,0.1);
                    height:125px;margin-bottom:0.75rem;display:grid;grid-template-columns:34% 66%;">
            <div style="background:#0f172a;padding:10px;color:#fff;">
                <div style="width:16px;height:16px;border-radius:4px;background:{accent};margin-bottom:6px;"></div>
                <div style="font-weight:700;font-size:9px;">Arjun Mehta</div>
                <div style="font-size:7px;color:#94a3b8;margin-top:6px;">SKILLS</div>
                <div style="font-size:6.5px;color:#cbd5e1;">Python · React</div>
            </div>
            <div style="background:white;padding:10px;color:#111;">
                <div style="font-size:7px;color:{accent};font-weight:800;margin-bottom:3px;">EXPERIENCE</div>
                <div style="font-size:7px;font-weight:700;">SWE Intern — Google</div>
                <div style="font-size:6.5px;color:#666;">Microservices &amp; SQL</div>
            </div>
        </div>
        """, unsafe_allow_html=True)
        return

    headers = {
        "modern_professional": f"background:white;border-top:5px solid {accent};border-bottom:1px solid #e2e8f0;",
        "executive_elite":     f"background:white;border-bottom:3px double {accent};text-align:center;",
        "minimalist_ats":      "background:white;border-bottom:2px solid #000;",
        "creative_portfolio":  f"background:#090d16;border-bottom:3px solid {accent};",
        "technical_developer": f"background:white;border-bottom:2px solid {accent};font-family:monospace;",
        "academic_scholar":    "background:white;border-bottom:1px solid #94a3b8;text-align:center;font-family:Georgia,serif;",
        "corporate_classic":   f"background:white;border-bottom:2px solid {accent};",
        "elegant_gradient":    f"background:linear-gradient(120deg,{accent}25,#38bdf820);",
        "bold_impact":         f"background:{accent};",
    }
    dark_hdr = template_id in ("creative_portfolio", "bold_impact")
    hdr = headers.get(template_id, f"background:{accent}")
    text_col = "#fff" if dark_hdr else "#111827"

    st.markdown(f"""
    <div style="border-radius:8px;overflow:hidden;border:1px solid rgba(255,255,255,0.1);
                height:125px;margin-bottom:0.75rem;">
        <div style="{hdr};padding:10px 14px;height:48px;">
            <div style="font-weight:700;font-size:11px;color:{text_col};">Arjun Mehta</div>
            <div style="font-size:8.5px;color:{'#cbd5e1' if dark_hdr else '#475569'};">Full Stack Developer</div>
        </div>
        <div style="background:white;padding:8px 14px;height:77px;">
            <div style="font-size:7px;color:{'#000' if template_id=='minimalist_ats' else accent};font-weight:700;letter-spacing:1px;
                        border-bottom:1px solid {'#000' if template_id=='minimalist_ats' else accent};margin-bottom:4px;">EXPERIENCE</div>
            <div style="font-size:7px;color:#333;font-weight:600;">Software Engineer Intern — Google</div>
            <div style="font-size:7px;color:#666;">May 2023 – Aug 2023</div>
            <div style="font-size:7px;color:#333;margin-top:4px;">SKILLS</div>
            <div style="font-size:7px;color:#666;">Python · React · Docker · AWS</div>
        </div>
    </div>
    """, unsafe_allow_html=True)


def _render_full_preview():
    """Full-size preview of a selected template."""
    templates_opts = {f"{t['icon']} {t['name']}": t["id"] for t in RESUME_TEMPLATES}
    ac_names  = [a["name"]  for a in ACCENT_COLORS]
    ac_values = [a["value"] for a in ACCENT_COLORS]

    c1, c2 = st.columns([3, 2])
    with c1:
        sel_tpl_name = st.selectbox("Template to Preview", list(templates_opts.keys()),
                                    key="full_prev_tpl")
        tpl_id = templates_opts[sel_tpl_name]
    with c2:
        sel_ac = st.selectbox("Accent Color", ac_names, key="full_prev_ac")
        accent = ac_values[ac_names.index(sel_ac)]

    st.markdown("---")
    st.info("📌 This preview uses sample data. Your actual resume content will appear in the Resume Builder.")

    show_resume_preview(SAMPLE_RESUME, SAMPLE_AI, tpl_id, accent)

    st.markdown("<br>", unsafe_allow_html=True)
    if st.button("✅ Use This Template", type="primary"):
        st.session_state["rb_template"] = tpl_id
        st.session_state["rb_accent"]   = accent
        st.success("✅ Template applied! Go to **Resume Builder → Live Preview** to see it with your data.")
