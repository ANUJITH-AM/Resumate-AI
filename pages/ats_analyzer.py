# ============================================================
# RESUMATE AI — pages/ats_analyzer.py
# ATS Resume Analysis — upload PDF/DOCX + get AI score.
# ============================================================

import streamlit as st
import plotly.graph_objects as go
import plotly.express as px
from database.db import save_ats_analysis, list_ats_analyses, list_resumes, get_resume
from ai.ats_analyzer import ATSAnalyzer
from utils.document_parser import extract_text
from utils.validators import validate_uploaded_file


def render_ats_analyzer(user_id: int):
    st.markdown("""
    <h1 style="font-size:1.8rem;font-weight:900;margin-bottom:0.25rem;">🎯 ATS Resume Analyzer</h1>
    <p style="color:#9CA3AF;margin-bottom:0.5rem;">
        Upload your resume and paste a job description to get an AI-powered ATS compatibility analysis.
    </p>
    """, unsafe_allow_html=True)

    st.info(
        "⚠️ **Disclaimer:** ATS scores shown are AI-generated estimates for guidance only. "
        "They do not represent actual ATS system results or guarantee any employment outcomes.",
        icon="ℹ️",
    )

    tab_analyze, tab_history = st.tabs(["🔍 Analyze", "📊 History"])

    with tab_analyze:
        _render_analysis(user_id)

    with tab_history:
        _render_history(user_id)


def _render_analysis(user_id: int):
    st.markdown("---")

    # ── Input method ──────────────────────────────────────────
    input_method = st.radio(
        "Resume Source",
        ["📤 Upload File (PDF/DOCX)", "📄 Use Saved Resume", "📋 Paste Text"],
        horizontal=True,
        key="ats_input_method",
    )

    resume_text = ""
    resume_id   = None

    if input_method == "📤 Upload File (PDF/DOCX)":
        uploaded = st.file_uploader(
            "Upload Resume (PDF or DOCX, max 10 MB)",
            type=["pdf", "docx", "doc"],
            key="ats_upload",
        )
        if uploaded:
            ok, msg = validate_uploaded_file(uploaded)
            if not ok:
                st.error(msg)
            else:
                resume_text = extract_text(uploaded)
                if resume_text:
                    st.success(f"✅ Extracted {len(resume_text.split())} words from {uploaded.name}")
                    with st.expander("📋 View Extracted Text"):
                        st.text(resume_text[:2000] + ("…" if len(resume_text) > 2000 else ""))

    elif input_method == "📄 Use Saved Resume":
        resumes = list_resumes(user_id)
        if not resumes:
            st.warning("No saved resumes. Build one in the Resume Builder first.")
        else:
            opts = {f"{r['title']} (v{r['version']})": r["id"] for r in resumes}
            sel  = st.selectbox("Select Resume", list(opts.keys()), key="ats_res_sel")
            resume_id = opts[sel]
            r = get_resume(resume_id, user_id)
            if r:
                rd = r.get("resume_data", {})
                resume_text = _build_text_from_data(rd, r.get("ai_summary",""))
                st.success(f"✅ Loaded resume: {r.get('title','')}")

    else:
        resume_text = st.text_area(
            "Paste Resume Text",
            height=250,
            placeholder="Paste your resume content here…",
            key="ats_paste_text",
        )

    # ── Job Description ───────────────────────────────────────
    st.markdown("---")
    jd = st.text_area(
        "📋 Job Description (optional)",
        height=200,
        placeholder="Paste a job description for role-specific matching — or leave empty for a general ATS audit…",
        key="ats_jd",
    )

    # ── Analyze button ────────────────────────────────────────
    st.markdown("<br>", unsafe_allow_html=True)
    col1, _ = st.columns([2, 3])
    with col1:
        analyze_btn = st.button("🔍 Analyze with AI", type="primary", use_container_width=True)

    if analyze_btn:
        if not resume_text:
            st.error("❌ Please provide your resume (upload, select, or paste).")
        else:
            effective_jd = jd.strip() or "General ATS structure, formatting, action verbs, and technical skills readiness audit."
            with st.spinner("🤖 AI is analyzing your resume…"):
                analyzer = ATSAnalyzer()
                result   = analyzer.analyze(resume_text, effective_jd)
                st.session_state["ats_result"] = result
                st.session_state["ats_jd"]     = effective_jd
                # Save to DB
                if isinstance(result, dict) and "error" not in result:
                    save_ats_analysis(
                        user_id=user_id,
                        job_description=jd,
                        ats_score=result.get("ats_score", 0),
                        keyword_score=result.get("keyword_match_percent", 0),
                        analysis_data=result,
                        resume_id=resume_id,
                    )

    # ── Results ───────────────────────────────────────────────
    result = st.session_state.get("ats_result")
    if result:
        _render_results(result)


def _render_results(result: dict):
    st.markdown("---")
    st.markdown("## 📊 Analysis Results")

    if "error" in result:
        st.error(f"Analysis error: {result.get('raw', result.get('error', ''))}")
        return

    # ── Score cards ───────────────────────────────────────────
    ats_score   = result.get("ats_score", 0)
    kw_score    = result.get("keyword_match_percent", 0)
    readability = result.get("readability_score", 0)

    col1, col2, col3 = st.columns(3)

    with col1:
        _score_gauge(ats_score, "ATS Score", "Overall compatibility estimate")
    with col2:
        _score_gauge(kw_score, "Keyword Match", "Matched keywords %")
    with col3:
        _score_gauge(readability, "Readability", "Resume clarity score")

    st.warning(result.get("disclaimer", ""), icon="⚠️")

    # ── Section scores ────────────────────────────────────────
    section_scores = result.get("section_scores", {})
    if section_scores:
        st.markdown("---")
        st.markdown("#### 📋 Section-by-Section Breakdown")
        labels = list(section_scores.keys())
        values = [section_scores[k] * 10 for k in labels]  # scale to 100
        fig = px.bar(
            x=[l.replace("_", " ").title() for l in labels],
            y=values,
            color=values,
            color_continuous_scale=["#DC2626","#F59E0B","#10B981"],
            labels={"x": "Section", "y": "Score (0–100)"},
            title="Section Scores",
        )
        fig.update_layout(
            paper_bgcolor="rgba(0,0,0,0)",
            plot_bgcolor="rgba(17,24,39,0.5)",
            font_color="#F9FAFB",
            showlegend=False,
            coloraxis_showscale=False,
            height=300,
            margin=dict(t=40, b=20, l=0, r=0),
        )
        fig.update_traces(marker_line_width=0)
        st.plotly_chart(fig, use_container_width=True)

    st.markdown("---")

    # ── Keywords ─────────────────────────────────────────────
    col_kw, col_missing = st.columns(2)

    with col_kw:
        matched = result.get("matched_keywords", [])
        st.markdown("#### ✅ Matched Keywords")
        if matched:
            tags = " ".join(
                f'<span style="display:inline-block;padding:3px 10px;margin:3px;'
                f'border-radius:100px;background:#10B98120;color:#34D399;'
                f'border:1px solid #10B98140;font-size:12px;">✓ {k}</span>'
                for k in matched[:20]
            )
            st.markdown(tags, unsafe_allow_html=True)
        else:
            st.info("No matched keywords found.")

    with col_missing:
        missing = result.get("missing_keywords", [])
        st.markdown("#### ❌ Missing Keywords")
        if missing:
            tags = " ".join(
                f'<span style="display:inline-block;padding:3px 10px;margin:3px;'
                f'border-radius:100px;background:#DC262620;color:#F87171;'
                f'border:1px solid #DC262640;font-size:12px;">✗ {k}</span>'
                for k in missing[:20]
            )
            st.markdown(tags, unsafe_allow_html=True)
        else:
            st.success("No critical missing keywords!")

    st.markdown("---")

    # ── Strengths & Weaknesses ────────────────────────────────
    col_s, col_w = st.columns(2)

    with col_s:
        strengths = result.get("strengths", [])
        st.markdown("#### 💪 Strengths")
        for s in strengths:
            st.markdown(f"""
            <div style="background:rgba(16,185,129,0.08);border-left:3px solid #10B981;
                        border-radius:0 8px 8px 0;padding:0.6rem 1rem;margin-bottom:0.4rem;
                        font-size:0.88rem;">✅ {s}</div>
            """, unsafe_allow_html=True)

    with col_w:
        weaknesses = result.get("weaknesses", [])
        st.markdown("#### ⚠️ Areas to Improve")
        for w in weaknesses:
            st.markdown(f"""
            <div style="background:rgba(245,158,11,0.08);border-left:3px solid #F59E0B;
                        border-radius:0 8px 8px 0;padding:0.6rem 1rem;margin-bottom:0.4rem;
                        font-size:0.88rem;">⚠️ {w}</div>
            """, unsafe_allow_html=True)

    # ── Suggestions ───────────────────────────────────────────
    suggestions = result.get("suggestions", [])
    if suggestions:
        st.markdown("---")
        st.markdown("#### 🔧 Improvement Suggestions")
        for sug in suggestions:
            priority = sug.get("priority", "Medium")
            color = {"High": "#DC2626", "Medium": "#F59E0B", "Low": "#10B981"}.get(priority, "#6B7280")
            st.markdown(f"""
            <div style="background:rgba(17,24,39,0.8);border:1px solid rgba(124,58,237,0.2);
                        border-radius:10px;padding:0.75rem 1rem;margin-bottom:0.5rem;
                        display:flex;gap:1rem;align-items:flex-start;">
                <span style="background:{color}20;color:{color};padding:2px 8px;
                             border-radius:100px;font-size:0.7rem;font-weight:700;
                             white-space:nowrap;flex-shrink:0;">{priority}</span>
                <div>
                    <b style="font-size:0.85rem;">[{sug.get('section','')}]</b>
                    <span style="color:#D1D5DB;font-size:0.85rem;"> {sug.get('suggestion','')}</span>
                </div>
            </div>
            """, unsafe_allow_html=True)


def _score_gauge(score: float, title: str, subtitle: str):
    color = "#DC2626" if score < 40 else "#F59E0B" if score < 70 else "#10B981"
    fig = go.Figure(go.Indicator(
        mode="gauge+number",
        value=score,
        domain={"x": [0, 1], "y": [0, 1]},
        title={"text": title, "font": {"size": 14, "color": "#F9FAFB"}},
        number={"suffix": "%", "font": {"size": 24, "color": color}},
        gauge={
            "axis": {"range": [0, 100], "tickcolor": "#6B7280"},
            "bar": {"color": color},
            "bgcolor": "rgba(17,24,39,0.5)",
            "borderwidth": 0,
            "steps": [
                {"range": [0, 40],  "color": "rgba(220,38,38,0.1)"},
                {"range": [40, 70], "color": "rgba(245,158,11,0.1)"},
                {"range": [70, 100],"color": "rgba(16,185,129,0.1)"},
            ],
            "threshold": {"line": {"color": color, "width": 3}, "value": score},
        },
    ))
    fig.update_layout(
        paper_bgcolor="rgba(0,0,0,0)",
        height=200,
        margin=dict(t=30, b=10, l=10, r=10),
    )
    st.plotly_chart(fig, use_container_width=True)
    st.markdown(
        f'<p style="text-align:center;color:#9CA3AF;font-size:0.75rem;margin-top:-1rem;">{subtitle}</p>',
        unsafe_allow_html=True,
    )


def _build_text_from_data(rd: dict, ai_summary: str = "") -> str:
    """Convert resume_data dict to plain text for analysis."""
    parts = []
    p = rd.get("personal", {})
    if p.get("full_name"): parts.append(p["full_name"])
    if p.get("email"):     parts.append(p["email"])

    if ai_summary:
        parts.append("PROFESSIONAL SUMMARY\n" + ai_summary)

    for edu in rd.get("education", []):
        parts.append(
            f"EDUCATION\n{edu.get('degree','')} in {edu.get('department','')} "
            f"from {edu.get('college','')} {edu.get('graduation_year','')}"
        )

    sk = rd.get("skills", {})
    all_skills = []
    for k in ("programming_languages","technical","frameworks","tools","soft"):
        all_skills.extend(sk.get(k,[]))
    if all_skills:
        parts.append("SKILLS\n" + ", ".join(all_skills))

    for exp in rd.get("experience", []):
        parts.append(
            f"EXPERIENCE\n{exp.get('job_title','')} at {exp.get('company','')} "
            f"({exp.get('duration','')})\n{exp.get('responsibilities','')}"
        )

    for proj in rd.get("projects", []):
        parts.append(
            f"PROJECT: {proj.get('title','')}\n"
            f"Technologies: {proj.get('technologies','')}\n"
            f"{proj.get('description','')}"
        )

    for cert in rd.get("certifications", []):
        parts.append(f"CERTIFICATION: {cert.get('name','')} — {cert.get('organization','')}")

    return "\n\n".join(parts)


def _render_history(user_id: int):
    analyses = list_ats_analyses(user_id)
    if not analyses:
        st.info("📊 No analysis history yet.")
        return

    for a in analyses:
        ats  = a.get("ats_score", 0)
        kw   = a.get("keyword_score", 0)
        color = "#10B981" if ats >= 70 else "#F59E0B" if ats >= 40 else "#DC2626"
        with st.expander(
            f"📊 ATS: {ats:.0f}% | KW: {kw:.0f}% — {a.get('created_at','')[:10]}"
        ):
            st.markdown(f'<b style="color:{color};">ATS Score: {ats:.0f}%</b>', unsafe_allow_html=True)
            jd_preview = (a.get("job_description","")[:200] + "…") if a.get("job_description") else "—"
            st.markdown(f"**Job Description Preview:** {jd_preview}")
            data = a.get("analysis_data", {})
            if data.get("matched_keywords"):
                st.markdown("**Matched Keywords:** " + ", ".join(data["matched_keywords"][:10]))
            if data.get("missing_keywords"):
                st.markdown("**Missing Keywords:** " + ", ".join(data["missing_keywords"][:10]))
