# ============================================================
# RESUMATE AI — pages/cover_letter.py
# AI Cover Letter Generator with live preview and downloads.
# ============================================================

import streamlit as st
from database.db import (
    list_resumes, get_resume, save_cover_letter,
    list_cover_letters, get_cover_letter,
)
from ai.cover_letter_generator import CoverLetterGenerator
from utils.pdf_generator import generate_cover_letter_pdf
from utils.docx_generator import generate_cover_letter_docx
from config import WRITING_TONES, COVER_LETTER_TEMPLATES


def _init_state():
    defaults = {
        "cl_company":     "",
        "cl_job_title":   "",
        "cl_jd":          "",
        "cl_tone":        "Professional",
        "cl_template":    "modern_professional",
        "cl_content":     "",
        "cl_resume_id":   None,
        "cl_id":          None,
    }
    for k, v in defaults.items():
        if k not in st.session_state:
            st.session_state[k] = v


def render_cover_letter(user_id: int):
    _init_state()

    st.markdown("""
    <h1 style="font-size:1.8rem;font-weight:900;margin-bottom:0.25rem;">✉️ Cover Letter Generator</h1>
    <p style="color:#9CA3AF;margin-bottom:1.5rem;">
        Generate personalised, AI-powered cover letters tailored to your target role.
    </p>
    """, unsafe_allow_html=True)

    tab_gen, tab_history = st.tabs(["✍️ Generate", "📂 Saved Cover Letters"])

    with tab_gen:
        _render_generator(user_id)

    with tab_history:
        _render_history(user_id)


def _render_generator(user_id: int):
    resumes = list_resumes(user_id)

    # ── Resume selector ───────────────────────────────────────
    st.markdown("#### 1️⃣ Select Your Resume")
    if not resumes:
        st.warning("⚠️ You have no saved resumes yet. Build one first in the **Resume Builder**.")
        if st.button("➕ Go to Resume Builder"):
            st.session_state["current_page"] = "builder"
            st.rerun()
        return

    resume_options = {f"{r['title']} (v{r['version']})": r["id"] for r in resumes}
    resume_options["— Start from scratch —"] = None

    sel_key = st.selectbox(
        "Choose a resume to base the cover letter on",
        options=list(resume_options.keys()),
        key="cl_resume_selector",
    )
    selected_resume_id = resume_options[sel_key]
    st.session_state["cl_resume_id"] = selected_resume_id

    # Load resume data for AI context
    resume_context = {}
    if selected_resume_id:
        r = get_resume(selected_resume_id, user_id)
        if r:
            resume_context = r.get("resume_data", {})

    st.markdown("---")

    # ── Job details ───────────────────────────────────────────
    st.markdown("#### 2️⃣ Job Details")
    c1, c2 = st.columns(2)
    with c1:
        st.session_state["cl_company"]   = st.text_input(
            "Company Name *",
            value=st.session_state["cl_company"],
            placeholder="Google, Microsoft, Infosys…",
            key="cl_co_inp",
        )
        st.session_state["cl_tone"]      = st.selectbox(
            "Writing Tone",
            options=WRITING_TONES,
            index=WRITING_TONES.index(st.session_state["cl_tone"])
                  if st.session_state["cl_tone"] in WRITING_TONES else 0,
            key="cl_tone_sel",
        )
    with c2:
        st.session_state["cl_job_title"] = st.text_input(
            "Job Title *",
            value=st.session_state["cl_job_title"],
            placeholder="Software Engineer, Data Analyst…",
            key="cl_title_inp",
        )
        cl_tpl_names = [t["name"] for t in COVER_LETTER_TEMPLATES]
        cl_tpl_ids   = [t["id"] for t in COVER_LETTER_TEMPLATES]
        cur_cl_tpl   = st.session_state.get("cl_template", "modern_professional")
        cur_idx      = cl_tpl_ids.index(cur_cl_tpl) if cur_cl_tpl in cl_tpl_ids else 0
        sel_cl_tpl   = st.selectbox("Cover Letter Template", options=cl_tpl_names, index=cur_idx, key="cl_tpl_sel")
        st.session_state["cl_template"] = cl_tpl_ids[cl_tpl_names.index(sel_cl_tpl)]

    st.session_state["cl_jd"] = st.text_area(
        "Job Description (paste for best results)",
        value=st.session_state["cl_jd"],
        height=150,
        placeholder="Paste the full job description here…",
        key="cl_jd_inp",
    )

    st.markdown("---")

    # ── Generate button ───────────────────────────────────────
    col1, col2 = st.columns([2, 3])
    with col1:
        generate = st.button("🤖 Generate Cover Letter", type="primary", use_container_width=True)
    with col2:
        if st.session_state["cl_content"]:
            regenerate = st.button("🔄 Regenerate", use_container_width=True)
        else:
            regenerate = False

    if generate or regenerate:
        if not st.session_state["cl_company"] or not st.session_state["cl_job_title"]:
            st.error("❌ Please enter Company Name and Job Title.")
        else:
            _generate_cover_letter(resume_context)

    # ── Live editor & preview ─────────────────────────────────
    if st.session_state["cl_content"]:
        st.markdown("---")
        st.markdown("#### 3️⃣ Review & Edit")

        col_edit, col_prev = st.columns([1, 1])

        with col_edit:
            st.markdown("**✏️ Edit Cover Letter**")
            edited = st.text_area(
                "Cover Letter Content",
                value=st.session_state["cl_content"],
                height=450,
                key="cl_edit_area",
                label_visibility="collapsed",
            )
            st.session_state["cl_content"] = edited

            # Improve with feedback
            with st.expander("🔧 Improve with AI Feedback"):
                feedback = st.text_input(
                    "What to improve?",
                    placeholder="Make it more confident, shorten it, add more about projects…",
                    key="cl_feedback",
                )
                if st.button("✨ Apply AI Improvement"):
                    if feedback:
                        with st.spinner("Improving…"):
                            gen = CoverLetterGenerator()
                            improved = gen.improve_cover_letter(
                                st.session_state["cl_content"], feedback
                            )
                            st.session_state["cl_content"] = improved
                            st.rerun()

        with col_prev:
            st.markdown("**👁️ Preview**")
            _show_cl_preview(
                st.session_state["cl_content"],
                resume_context.get("personal", {}).get("full_name", ""),
                st.session_state["cl_company"],
                st.session_state["cl_job_title"],
                st.session_state.get("cl_template", "modern_professional"),
            )

        st.markdown("---")
        st.markdown("#### 4️⃣ Save & Download")
        sc1, sc2, sc3, sc4 = st.columns(4)

        with sc1:
            if st.button("💾 Save Cover Letter", use_container_width=True):
                _save_cl(user_id)
                st.success("✅ Saved!")

        with sc2:
            pdf_bytes = generate_cover_letter_pdf(
                st.session_state["cl_content"],
                candidate_name=resume_context.get("personal", {}).get("full_name", ""),
                company=st.session_state["cl_company"],
                job_title=st.session_state["cl_job_title"],
            )
            st.download_button(
                "📄 Download PDF",
                data=pdf_bytes,
                file_name=f"CoverLetter_{st.session_state['cl_company']}.pdf",
                mime="application/pdf",
                use_container_width=True,
            )

        with sc3:
            docx_bytes = generate_cover_letter_docx(
                st.session_state["cl_content"],
                candidate_name=resume_context.get("personal", {}).get("full_name", ""),
                company=st.session_state["cl_company"],
                job_title=st.session_state["cl_job_title"],
            )
            st.download_button(
                "📝 Download Word",
                data=docx_bytes,
                file_name=f"CoverLetter_{st.session_state['cl_company']}.docx",
                mime="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                use_container_width=True,
            )

        with sc4:
            if st.button("🗑️ Clear", use_container_width=True):
                st.session_state["cl_content"] = ""
                st.rerun()


def _generate_cover_letter(resume_context: dict):
    personal = resume_context.get("personal", {})
    skills_d = resume_context.get("skills", {})
    all_skills = []
    for k in ("programming_languages", "technical", "frameworks", "tools"):
        all_skills.extend(skills_d.get(k, []))

    exp = resume_context.get("experience", [])
    exp_summary = "; ".join(
        f"{e.get('job_title','')} at {e.get('company','')} ({e.get('duration','')})"
        for e in exp
    )
    proj = resume_context.get("projects", [])
    proj_summary = "; ".join(p.get("title", "") for p in proj)

    candidate = {
        "full_name":    personal.get("full_name", ""),
        "email":        personal.get("email", ""),
        "skills":       all_skills,
        "summary":      resume_context.get("career", {}).get("target_role", ""),
        "experience_summary": exp_summary,
        "notable_projects":   proj_summary,
    }
    job = {
        "company_name":    st.session_state["cl_company"],
        "job_title":       st.session_state["cl_job_title"],
        "job_description": st.session_state["cl_jd"],
    }

    with st.spinner("🤖 Writing your personalised cover letter…"):
        gen = CoverLetterGenerator()
        content = gen.generate(candidate, job, st.session_state["cl_tone"])
        st.session_state["cl_content"] = content
    st.rerun()


def _save_cl(user_id: int):
    data = {
        "resume_id":       st.session_state["cl_resume_id"],
        "company_name":    st.session_state["cl_company"],
        "job_title":       st.session_state["cl_job_title"],
        "job_description": st.session_state["cl_jd"],
        "tone":            st.session_state["cl_tone"],
        "content":         st.session_state["cl_content"],
    }
    cl_id = save_cover_letter(user_id, data, st.session_state.get("cl_id"))
    st.session_state["cl_id"] = cl_id


def _show_cl_preview(content: str, name: str, company: str, job_title: str, template_id: str = "modern_professional"):
    if "⚠️" in content:
        content = content.split("\n\n", 1)[-1]
    paragraphs = content.split("\n\n")
    para_html = "".join(
        f'<p style="margin-bottom:14px;font-size:13.5px;line-height:1.75;color:#1a1a1a;">'
        f'{p.replace(chr(10), "<br/>")}</p>'
        for p in paragraphs if p.strip()
    )
    font_map = {
        "modern_professional": "Inter, sans-serif",
        "corporate_classic": "Georgia, serif",
        "minimalist": "Arial, sans-serif",
        "executive": "Georgia, serif",
        "creative": "Inter, sans-serif",
        "technical": "monospace",
        "academic": "'Times New Roman', serif",
        "elegant": "Georgia, serif",
    }
    font = font_map.get(template_id, "Georgia, serif")
    border_top = "border-top:6px solid #7C3AED;" if template_id == "modern_professional" else (
        "border-left:10px solid #7C3AED;" if template_id == "creative" else ""
    )
    align = "text-align:center;border-bottom:3px double #1e293b;padding-bottom:10px;" if template_id == "executive" else ""
    st.markdown(f"""
    <div style="background:white;border-radius:6px;padding:42px 48px;
                box-shadow:0 12px 40px rgba(0,0,0,0.35);min-height:520px;
                font-family:{font};color:#111827;">
        <div style="{align};border-bottom:1px solid #d1d5db;padding-bottom:14px;margin-bottom:20px;">
            {f'<h3 style="color:#111827;font-size:19px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;margin:0 0 4px 0;">{name}</h3>' if name else ""}
            {f'<p style="color:#4b5563;font-size:12px;margin:0;">Re: Application for {job_title} — {company}</p>' if job_title else ""}
        </div>
        {para_html}
    </div>
    """, unsafe_allow_html=True)


def _render_history(user_id: int):
    cls = list_cover_letters(user_id)
    if not cls:
        st.info("📂 No saved cover letters yet.")
        return

    for cl in cls:
        with st.expander(
            f"✉️ {cl.get('job_title','?')} at {cl.get('company_name','?')} — {cl.get('updated_at','')[:10]}"
        ):
            st.markdown(f"**Tone:** {cl.get('tone','Professional')}")
            st.text_area("Content", value=cl.get("content",""), height=200,
                         key=f"hist_cl_{cl['id']}", disabled=True)
            c1, c2, c3 = st.columns(3)
            with c1:
                if st.button("📂 Load & Edit", key=f"load_cl_{cl['id']}"):
                    st.session_state["cl_company"]   = cl.get("company_name","")
                    st.session_state["cl_job_title"] = cl.get("job_title","")
                    st.session_state["cl_jd"]        = cl.get("job_description","")
                    st.session_state["cl_tone"]      = cl.get("tone","Professional")
                    st.session_state["cl_content"]   = cl.get("content","")
                    st.session_state["cl_id"]        = cl["id"]
                    st.rerun()
            with c2:
                pdf_bytes = generate_cover_letter_pdf(
                    cl.get("content",""),
                    company=cl.get("company_name",""),
                    job_title=cl.get("job_title",""),
                )
                st.download_button(
                    "📄 PDF", data=pdf_bytes,
                    file_name=f"CL_{cl.get('company_name','')}.pdf",
                    mime="application/pdf",
                    key=f"dl_cl_pdf_{cl['id']}",
                    use_container_width=True,
                )
            with c3:
                docx_bytes = generate_cover_letter_docx(
                    cl.get("content",""),
                    company=cl.get("company_name",""),
                    job_title=cl.get("job_title",""),
                )
                st.download_button(
                    "📝 DOCX", data=docx_bytes,
                    file_name=f"CL_{cl.get('company_name','')}.docx",
                    mime="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                    key=f"dl_cl_docx_{cl['id']}",
                    use_container_width=True,
                )
