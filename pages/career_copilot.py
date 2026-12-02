# ============================================================
# RESUMATE AI — pages/career_copilot.py
# CAREER COPILOT AI chatbot powered by Gemini.
# ============================================================

import streamlit as st
from database.db import (
    add_chat_message, get_chat_history, clear_chat_history,
    list_resumes, get_resume,
)
from ai.career_assistant import CareerAssistant


SUGGESTED_PROMPTS = [
    "How can I improve my professional summary?",
    "What skills should I learn for a Data Science role?",
    "Give me 5 tips for a software engineer interview",
    "How do I explain a gap in my resume?",
    "What are ATS best practices for my resume?",
    "Suggest portfolio project ideas for a backend developer",
    "How do I write a cold email to a recruiter?",
    "What's the ideal resume length for a fresher?",
]


def render_career_copilot(user_id: int):
    st.markdown("""
    <div style="margin-bottom:1.5rem;">
        <h1 style="font-size:1.8rem;font-weight:900;margin-bottom:0.25rem;">🤖 Career Copilot</h1>
        <p style="color:#9CA3AF;">
            Your AI career advisor. Ask anything about resumes, interviews, career planning, and more.
        </p>
    </div>
    """, unsafe_allow_html=True)

    # ── Resume context selector ───────────────────────────────
    with st.expander("⚙️ Configure AI Context (optional)"):
        resumes = list_resumes(user_id)
        resume_context = ""
        if resumes:
            opts = {"— No context —": None}
            opts.update({f"{r['title']} (v{r['version']})": r["id"] for r in resumes})
            sel = st.selectbox("Share your resume with Copilot for personalised advice",
                               list(opts.keys()), key="copilot_res_sel")
            if opts[sel]:
                r = get_resume(opts[sel], user_id)
                if r:
                    rd = r.get("resume_data", {})
                    p  = rd.get("personal", {})
                    sk = rd.get("skills", {})
                    all_sk = []
                    for k in ("programming_languages","technical","frameworks","tools"):
                        all_sk.extend(sk.get(k,[]))
                    resume_context = (
                        f"Candidate: {p.get('full_name','')}\n"
                        f"Target Role: {rd.get('career',{}).get('target_role','')}\n"
                        f"Skills: {', '.join(all_sk[:15])}\n"
                        f"Experience: {len(rd.get('experience',[]))} entries\n"
                        f"Education: {rd.get('education',[{}])[0].get('degree','') if rd.get('education') else ''}"
                    )
                    st.success(f"✅ Resume context loaded for {p.get('full_name','')}")
        else:
            st.info("Build a resume first to get personalised advice.")
        st.session_state["copilot_context"] = resume_context

    st.markdown("---")

    # ── Chat history ──────────────────────────────────────────
    history = get_chat_history(user_id, limit=50)

    # Suggested prompts (shown when no history)
    if not history:
        st.markdown("#### 💡 Suggested Questions")
        cols = st.columns(2)
        for i, prompt in enumerate(SUGGESTED_PROMPTS):
            with cols[i % 2]:
                if st.button(prompt, key=f"sugg_{i}", use_container_width=True):
                    _send_message(user_id, prompt)
                    st.rerun()
        st.markdown("---")

    # Render chat messages
    if history:
        for msg in history:
            role    = msg["role"]
            content = msg["content"]
            if role == "user":
                st.markdown(f"""
                <div style="display:flex;justify-content:flex-end;margin-bottom:0.75rem;">
                    <div style="max-width:75%;background:linear-gradient(135deg,#7C3AED,#2563EB);
                                color:white;border-radius:16px 16px 4px 16px;
                                padding:0.75rem 1rem;font-size:0.9rem;line-height:1.6;">
                        {content}
                    </div>
                    <div style="margin-left:8px;font-size:1.3rem;">👤</div>
                </div>
                """, unsafe_allow_html=True)
            else:
                st.markdown(f"""
                <div style="display:flex;margin-bottom:0.75rem;">
                    <div style="margin-right:8px;font-size:1.3rem;">🤖</div>
                    <div style="max-width:80%;background:rgba(17,24,39,0.8);
                                border:1px solid rgba(124,58,237,0.2);
                                border-radius:4px 16px 16px 16px;
                                padding:0.75rem 1rem;font-size:0.9rem;
                                line-height:1.7;color:#E5E7EB;">
                        {content.replace(chr(10), '<br>')}
                    </div>
                </div>
                """, unsafe_allow_html=True)

    # ── Input area ────────────────────────────────────────────
    st.markdown("---")
    col_input, col_send, col_clear = st.columns([8, 1, 1])

    with col_input:
        user_input = st.text_input(
            "Message Career Copilot…",
            placeholder="Ask anything about your career, resume, or interviews…",
            key="copilot_input",
            label_visibility="collapsed",
        )
    with col_send:
        send = st.button("➤", use_container_width=True, type="primary")
    with col_clear:
        if st.button("🗑️", use_container_width=True, help="Clear chat history"):
            clear_chat_history(user_id)
            st.session_state.pop("copilot_input", None)
            st.rerun()

    if (send or user_input) and user_input.strip():
        _send_message(user_id, user_input.strip())
        st.rerun()

    # ── JD Analyzer ───────────────────────────────────────────
    st.markdown("---")
    with st.expander("🔍 Job Description Analyzer"):
        jd_text = st.text_area("Paste a job description to extract key insights",
                               height=150, key="copilot_jd")
        if st.button("🤖 Analyze JD", key="copilot_analyze_jd"):
            if jd_text:
                with st.spinner("Analyzing…"):
                    assistant = CareerAssistant()
                    analysis  = assistant.analyze_job_description(jd_text)
                if isinstance(analysis, dict) and "error" not in analysis:
                    st.markdown(f"**Role:** {analysis.get('role','')}")
                    st.markdown(f"**Experience Required:** {analysis.get('experience_required','')}")
                    st.markdown("**Required Skills:** " + ", ".join(analysis.get("required_skills",[])))
                    st.markdown("**Keywords to Include:** " + ", ".join(analysis.get("keywords_to_include",[])))
                    st.markdown(f"**Summary:** {analysis.get('summary','')}")
                    if analysis.get("key_responsibilities"):
                        st.markdown("**Key Responsibilities:**")
                        for r in analysis["key_responsibilities"]:
                            st.markdown(f"- {r}")
            else:
                st.warning("Please paste a job description first.")

    # ── Interview Prep ────────────────────────────────────────
    with st.expander("🎤 Interview Question Generator"):
        interview_role = st.text_input("Target Role for Interview Prep",
                                       placeholder="Software Engineer, Data Scientist…",
                                       key="int_role")
        if st.button("🤖 Generate Interview Questions", key="gen_int_qs"):
            with st.spinner("Generating questions…"):
                assistant = CareerAssistant()
                resumes   = list_resumes(user_id)
                rd = {}
                if resumes:
                    r = get_resume(resumes[0]["id"], user_id)
                    if r:
                        rd = r.get("resume_data", {})
                questions = assistant.suggest_interview_questions(rd, interview_role)
                st.session_state["interview_questions"] = questions
        if st.session_state.get("interview_questions"):
            st.markdown(st.session_state["interview_questions"])


def _send_message(user_id: int, message: str):
    """Save user message, call AI, save response."""
    add_chat_message(user_id, "user", message)
    history = get_chat_history(user_id, limit=20)
    context = st.session_state.get("copilot_context", "")

    with st.spinner("Career Copilot is thinking…"):
        assistant = CareerAssistant()
        response  = assistant.chat(message, history[:-1], context)

    add_chat_message(user_id, "assistant", response)
