# ============================================================
# RESUMATE AI — pages/resume_builder.py
# Multi-step form + AI generation + live preview + download.
# ============================================================

import streamlit as st
import json
from database.db import save_resume, get_resume, list_resumes
from components.forms import (
    render_step_indicator, step_personal, step_education,
    step_skills, step_experience, step_projects, step_certifications, step_career,
)
from components.resume_preview import show_resume_preview
from ai.resume_generator import ResumeGenerator
from ai.skill_recommender import SkillRecommender
from components.three_components import render_ai_generation_cinema
from utils.pdf_generator import generate_resume_pdf
from utils.docx_generator import generate_resume_docx
from config import RESUME_TEMPLATES, ACCENT_COLORS


def _init_state():
    defaults = {
        "rb_step": 1,
        "rb_personal": {},
        "rb_education": [],
        "rb_skills": {},
        "rb_experience": [],
        "rb_projects": [],
        "rb_certifications": [],
        "rb_career": {},
        "rb_ai_content": {},
        "rb_template": "modern_professional",
        "rb_accent": "#7C3AED",
        "rb_title": "My Resume",
        "rb_resume_id": None,
        "rb_generating": False,
    }
    for k, v in defaults.items():
        if k not in st.session_state:
            st.session_state[k] = v


def _load_resume(resume_id: int, user_id: int):
    """Load an existing resume into session state."""
    r = get_resume(resume_id, user_id)
    if not r:
        return
    d = r.get("resume_data", {})
    st.session_state["rb_personal"]      = d.get("personal", {})
    st.session_state["rb_education"]     = d.get("education", [])
    st.session_state["rb_skills"]        = d.get("skills", {})
    st.session_state["rb_experience"]    = d.get("experience", [])
    st.session_state["rb_projects"]      = d.get("projects", [])
    st.session_state["rb_certifications"]= d.get("certifications", [])
    st.session_state["rb_career"]        = d.get("career", {})
    st.session_state["rb_template"]      = r.get("template_id", "modern_professional")
    st.session_state["rb_accent"]        = r.get("accent_color", "#7C3AED")
    st.session_state["rb_title"]         = r.get("title", "My Resume")
    st.session_state["rb_ai_content"]    = {
        "summary": r.get("ai_summary", ""),
        "objective": r.get("ai_objective", ""),
    }
    st.session_state["rb_resume_id"]     = resume_id


def _build_resume_data() -> dict:
    return {
        "personal":       st.session_state["rb_personal"],
        "education":      st.session_state["rb_education"],
        "skills":         st.session_state["rb_skills"],
        "experience":     st.session_state["rb_experience"],
        "projects":       st.session_state["rb_projects"],
        "certifications": st.session_state["rb_certifications"],
        "career":         st.session_state["rb_career"],
    }


def render_resume_builder(user_id: int):
    _init_state()

    # Load existing resume if editing
    edit_id = st.session_state.get("editing_resume_id")
    if edit_id and edit_id != st.session_state.get("rb_resume_id"):
        _load_resume(edit_id, user_id)

    st.markdown("""
    <h1 style="font-size:1.8rem;font-weight:900;margin-bottom:0.25rem;">📝 Resume Builder</h1>
    <p style="color:#9CA3AF;margin-bottom:1.5rem;">Build your professional resume step by step.</p>
    """, unsafe_allow_html=True)

    # ── Tab Layout — Builder | Preview ───────────────────────
    tab_build, tab_preview, tab_skills_ai = st.tabs(
        ["🔨 Build Resume", "👁️ Live Preview", "💡 AI Skill Suggestions"]
    )

    with tab_build:
        _render_builder_tab(user_id)

    with tab_preview:
        _render_preview_tab()

    with tab_skills_ai:
        _render_skills_tab()


def _render_builder_tab(user_id: int):
    # Step indicator
    render_step_indicator(st.session_state["rb_step"])
    st.markdown("<br>", unsafe_allow_html=True)

    step = st.session_state["rb_step"]
    valid = True

    # ── Steps that use st.button (must NOT be inside st.form) ─
    if step == 2:
        st.session_state["rb_education"] = step_education(
            st.session_state["rb_education"]
        )
    elif step == 4:
        st.session_state["rb_experience"] = step_experience(
            st.session_state["rb_experience"]
        )
    elif step == 5:
        st.session_state["rb_projects"] = step_projects(
            st.session_state["rb_projects"]
        )
    elif step == 6:
        st.session_state["rb_certifications"] = step_certifications(
            st.session_state["rb_certifications"]
        )

    # ── Steps that are safe inside st.form ───────────────────
    with st.form(key=f"step_form_{step}"):
        if step == 1:
            st.session_state["rb_personal"], valid = step_personal(
                st.session_state["rb_personal"]
            )
        elif step == 3:
            st.session_state["rb_skills"] = step_skills(
                st.session_state["rb_skills"]
            )
        elif step == 7:
            st.session_state["rb_career"] = step_career(
                st.session_state["rb_career"]
            )

        # Navigation buttons
        st.markdown("<br>", unsafe_allow_html=True)
        col_back, col_save, col_next = st.columns([1, 2, 1])

        with col_back:
            back = st.form_submit_button(
                "← Back",
                use_container_width=True,
                disabled=(step == 1)
            )
        with col_save:
            save = st.form_submit_button(
                "💾 Save Progress",
                use_container_width=True,
                type="secondary"
            )
        with col_next:
            if step < 7:
                next_btn = st.form_submit_button(
                    "Next →",
                    use_container_width=True,
                    type="primary"
                )
            else:
                next_btn = st.form_submit_button(
                    "✨ GENERATE MY RESUME",
                    use_container_width=True,
                    type="primary"
                )

    if back and step > 1:
        st.session_state["rb_step"] = step - 1
        st.rerun()

    if save:
        _save_resume(user_id)
        st.success("✅ Progress saved!")

    if next_btn:
        if step < 7:
            st.session_state["rb_step"] = step + 1
            st.rerun()
        else:
            _generate_ai_content(user_id)


def _generate_ai_content(user_id: int):
    """Call Gemini to generate all AI resume content with cinematic 3D interface."""
    resume_data = _build_resume_data()
    cinema_slot = st.empty()

    with cinema_slot.container():
        render_ai_generation_cinema(status="processing", height=340)

    try:
        gen = ResumeGenerator()
        ai_content = gen.generate_full_resume_content(resume_data)
        if not ai_content or (isinstance(ai_content, dict) and ai_content.get("error")):
            cinema_slot.empty()
            err_msg = ai_content.get("error", "Empty response from Gemini API.") if isinstance(ai_content, dict) else "Invalid AI response."
            st.error(f"❌ AI generation failed: {err_msg}")
            return

        st.session_state["rb_ai_content"] = ai_content
        _save_resume(user_id)

        with cinema_slot.container():
            render_ai_generation_cinema(status="complete", height=320)

        st.success("✅ AI resume content generated! Switch to the **👁️ Live Preview** tab to inspect and download.")
        if ai_content.get("summary"):
            with st.expander("✨ Generated Professional Summary (Progressive Reveal)", expanded=True):
                st.write(ai_content["summary"])
    except Exception as e:
        cinema_slot.empty()
        st.error(f"❌ AI generation error: {e}")


def _save_resume(user_id: int):
    """Persist current state to database."""
    resume_data = _build_resume_data()
    ai = st.session_state.get("rb_ai_content", {})
    rid = save_resume(
        user_id=user_id,
        resume_data=resume_data,
        resume_id=st.session_state.get("rb_resume_id"),
        title=st.session_state.get("rb_title", "My Resume"),
        template_id=st.session_state.get("rb_template", "modern_professional"),
        accent_color=st.session_state.get("rb_accent", "#7C3AED"),
        ai_summary=ai.get("summary", ""),
        ai_objective=ai.get("objective", ""),
    )
    st.session_state["rb_resume_id"] = rid
    st.session_state["editing_resume_id"] = rid


def _render_preview_tab():
    """Live resume preview with template/color selection and downloads."""
    resume_data = _build_resume_data()
    ai_content  = st.session_state.get("rb_ai_content", {})

    # ── Controls row ──────────────────────────────────────────
    with st.container():
        c1, c2, c3 = st.columns([3, 2, 2])
        with c1:
            tpl_names = [t["name"] for t in RESUME_TEMPLATES]
            tpl_ids   = [t["id"]   for t in RESUME_TEMPLATES]
            tpl_icons = [t["icon"] for t in RESUME_TEMPLATES]
            current_tpl = st.session_state.get("rb_template", "modern_professional")
            idx = tpl_ids.index(current_tpl) if current_tpl in tpl_ids else 0
            sel = st.selectbox(
                "Template",
                options=[f"{tpl_icons[i]} {tpl_names[i]}" for i in range(len(tpl_names))],
                index=idx,
                key="preview_template_sel",
            )
            st.session_state["rb_template"] = tpl_ids[tpl_names.index(sel.split(" ", 1)[1])]

        with c2:
            ac_names  = [a["name"]  for a in ACCENT_COLORS]
            ac_values = [a["value"] for a in ACCENT_COLORS]
            current_ac = st.session_state.get("rb_accent", "#7C3AED")
            ac_idx = ac_values.index(current_ac) if current_ac in ac_values else 0
            sel_ac = st.selectbox("Accent Color", options=ac_names, index=ac_idx, key="preview_accent_sel")
            st.session_state["rb_accent"] = ac_values[ac_names.index(sel_ac)]

        with c3:
            st.session_state["rb_title"] = st.text_input(
                "Resume Title", value=st.session_state.get("rb_title", "My Resume"),
                key="preview_title_inp"
            )

    st.markdown("---")

    # ── AI content regeneration ───────────────────────────────
    if not ai_content.get("summary"):
        st.info("💡 Complete the form and click **✨ Generate AI Resume** to see AI-enhanced content.")
    else:
        with st.expander("🤖 AI-Generated Summary (click to edit)", expanded=False):
            edited_summary = st.text_area(
                "Professional Summary",
                value=ai_content.get("summary", ""),
                height=120,
                key="edit_summary"
            )
            if st.button("💾 Update Summary"):
                st.session_state["rb_ai_content"]["summary"] = edited_summary
                st.rerun()

    # ── Live Preview ──────────────────────────────────────────
    show_resume_preview(
        resume_data,
        ai_content,
        st.session_state["rb_template"],
        st.session_state["rb_accent"],
    )

    st.markdown("<br>", unsafe_allow_html=True)

    # ── Downloads ─────────────────────────────────────────────
    st.markdown("#### ⬇️ Download Your Resume")
    dc1, dc2 = st.columns(2)

    with dc1:
        try:
            pdf_bytes = generate_resume_pdf(
                resume_data, ai_content,
                st.session_state["rb_template"],
                st.session_state["rb_accent"]
            )
            st.download_button(
                "📄 Download PDF",
                data=pdf_bytes,
                file_name=f"{st.session_state['rb_title'].replace(' ', '_')}.pdf",
                mime="application/pdf",
                use_container_width=True,
            )
        except Exception as e:
            st.error(f"PDF error: {e}")

    with dc2:
        try:
            docx_bytes = generate_resume_docx(
                resume_data, ai_content,
                st.session_state["rb_template"],
                st.session_state["rb_accent"]
            )
            st.download_button(
                "📝 Download Word (.docx)",
                data=docx_bytes,
                file_name=f"{st.session_state['rb_title'].replace(' ', '_')}.docx",
                mime="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                use_container_width=True,
            )
        except Exception as e:
            st.error(f"DOCX error: {e}")


def _render_skills_tab():
    """AI-powered skill recommendation panel."""
    resume_data = _build_resume_data()
    target = resume_data.get("career", {}).get("target_role", "")

    st.markdown("### 💡 AI Skill Recommendations")
    st.markdown(
        f'<p style="color:#9CA3AF;">Based on your profile'
        f'{" for " + target if target else ""}.</p>',
        unsafe_allow_html=True
    )

    if st.button("🤖 Get AI Skill Suggestions", type="primary"):
        with st.spinner("Analyzing your profile…"):
            rec = SkillRecommender()
            suggestions = rec.recommend(resume_data)
            st.session_state["skill_suggestions"] = suggestions

    suggestions = st.session_state.get("skill_suggestions", {})
    if suggestions and "error" not in suggestions:
        # Existing skills
        existing = []
        for key in ("programming_languages", "technical", "frameworks", "tools"):
            existing.extend(resume_data.get("skills", {}).get(key, []))

        if existing:
            st.markdown("**✅ Your Current Skills**")
            tags = " ".join(
                f'<span style="display:inline-block;padding:3px 10px;margin:3px;'
                f'border-radius:100px;background:#10B98120;color:#34D399;'
                f'border:1px solid #10B98140;font-size:12px;">{s}</span>'
                for s in existing
            )
            st.markdown(tags, unsafe_allow_html=True)
            st.markdown("---")

        # Suggested skills
        for key, label, color in [
            ("technical_skills", "🔧 Suggested Technical Skills", "#7C3AED"),
            ("programming_languages", "💻 Suggested Programming Languages", "#2563EB"),
            ("frameworks", "⚙️ Suggested Frameworks", "#059669"),
            ("tools", "🛠️ Suggested Tools", "#D97706"),
        ]:
            vals = suggestions.get(key, [])
            if vals:
                st.markdown(f"**{label}**")
                tags = " ".join(
                    f'<span style="display:inline-block;padding:3px 10px;margin:3px;'
                    f'border-radius:100px;background:{color}20;color:{color};'
                    f'border:1px solid {color}40;font-size:12px;">+ {s}</span>'
                    for s in vals
                )
                st.markdown(tags, unsafe_allow_html=True)

        # Certifications
        certs = suggestions.get("certifications", [])
        if certs:
            st.markdown("---")
            st.markdown("**🏆 Recommended Certifications**")
            for cert in certs:
                st.markdown(f"""
                <div style="background:rgba(17,24,39,0.8);border:1px solid rgba(124,58,237,0.2);
                            border-radius:10px;padding:0.75rem 1rem;margin-bottom:0.5rem;">
                    <b>{cert.get('name','')}</b> — {cert.get('provider','')}<br>
                    <span style="color:#9CA3AF;font-size:0.85rem;">{cert.get('reason','')}</span>
                </div>
                """, unsafe_allow_html=True)

        # Learning Roadmap
        roadmap = suggestions.get("learning_roadmap", [])
        if roadmap:
            st.markdown("---")
            st.markdown("**🗺️ Learning Roadmap**")
            for item in roadmap:
                st.markdown(f"""
                <div style="display:flex;gap:1rem;margin-bottom:0.75rem;align-items:flex-start;">
                    <div style="background:linear-gradient(135deg,#7C3AED,#2563EB);
                                color:white;width:28px;height:28px;border-radius:50%;
                                display:flex;align-items:center;justify-content:center;
                                font-weight:700;font-size:12px;flex-shrink:0;">
                        {item.get('step','')}
                    </div>
                    <div>
                        <b>{item.get('topic','')}</b>
                        <span style="color:#9CA3AF;font-size:0.8rem;margin-left:0.5rem;">
                            ({item.get('timeline','')})
                        </span><br>
                        <span style="color:#9CA3AF;font-size:0.85rem;">{item.get('resources','')}</span>
                    </div>
                </div>
                """, unsafe_allow_html=True)

        # Project ideas
        ideas = suggestions.get("project_ideas", [])
        if ideas:
            st.markdown("---")
            st.markdown("**🚀 Project Ideas to Build**")
            for idea in ideas:
                with st.expander(f"💡 {idea.get('title','')}"):
                    st.write(idea.get("description",""))
                    if idea.get("skills_demonstrated"):
                        st.markdown(
                            "**Skills:** " +
                            ", ".join(idea["skills_demonstrated"])
                        )
    elif suggestions and "error" in suggestions:
        st.warning("Could not parse AI suggestions. Please try again.")
