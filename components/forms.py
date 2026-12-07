# ============================================================
# RESUMATE AI — components/forms.py
# Multi-step resume input form (Steps 1–7).
# ============================================================

import streamlit as st
from config import WRITING_TONES, EXPERIENCE_LEVELS, INDUSTRIES
from utils.validators import validate_personal_info


# ── Step progress bar ────────────────────────────────────────

STEPS = [
    (1, "Personal"),
    (2, "Education"),
    (3, "Skills"),
    (4, "Experience"),
    (5, "Projects"),
    (6, "Certifications"),
    (7, "Career Prefs"),
]


def render_step_indicator(current_step: int):
    cols = st.columns(len(STEPS))
    for i, (num, label) in enumerate(STEPS):
        with cols[i]:
            if num < current_step:
                color = "#10B981"; border = "#10B981"; text_color = "white"; symbol = "✓"
            elif num == current_step:
                color = "linear-gradient(135deg,#7C3AED,#2563EB)"
                border = "#7C3AED"; text_color = "white"; symbol = str(num)
            else:
                color = "transparent"; border = "rgba(124,58,237,0.2)"
                text_color = "#6B7280"; symbol = str(num)

            is_grad = "linear-gradient" in color
            bg_style = f"background:{color}" if is_grad else f"background:{color}"

            st.markdown(f"""
            <div style="text-align:center;">
                <div style="{bg_style};color:{text_color};width:34px;height:34px;
                            border-radius:50%;display:flex;align-items:center;
                            justify-content:center;font-weight:700;font-size:13px;
                            border:2px solid {border};margin:0 auto 4px auto;
                            box-shadow:{'0 0 12px rgba(124,58,237,0.5)' if num==current_step else 'none'};">
                    {symbol}
                </div>
                <div style="font-size:10px;color:{'#A78BFA' if num==current_step else '#6B7280'};
                            font-weight:{'600' if num==current_step else '400'};">
                    {label}
                </div>
            </div>
            """, unsafe_allow_html=True)


# ── Step 1 — Personal Information ───────────────────────────

def step_personal(data: dict) -> dict:
    st.markdown("### 👤 Personal Information")
    st.markdown('<p style="color:#9CA3AF;margin-top:-0.5rem;">Enter your contact details.</p>',
                unsafe_allow_html=True)

    c1, c2 = st.columns(2)
    with c1:
        data["full_name"] = st.text_input("Full Name *", value=data.get("full_name", ""),
                                           placeholder="Enter your full name")
        data["phone"]     = st.text_input("Phone Number", value=data.get("phone", ""),
                                           placeholder="Enter your phone number")
        data["linkedin"]  = st.text_input("LinkedIn URL", value=data.get("linkedin", ""),
                                           placeholder="https://linkedin.com/in/your-profile")
        data["portfolio"] = st.text_input("Portfolio Website", value=data.get("portfolio", ""),
                                           placeholder="https://your-portfolio.com")
    with c2:
        data["email"]    = st.text_input("Email Address *", value=data.get("email", ""),
                                          placeholder="Enter your email address")
        data["location"] = st.text_input("Location", value=data.get("location", ""),
                                          placeholder="City, Country")
        data["github"]   = st.text_input("GitHub URL", value=data.get("github", ""),
                                          placeholder="https://github.com/...")

    errors = validate_personal_info(data)
    for err in errors:
        st.error(err)
    return data, len(errors) == 0


# ── Step 2 — Education ───────────────────────────────────────

def step_education(data: list) -> list:
    st.markdown("### 🎓 Educational Background")
    st.markdown('<p style="color:#9CA3AF;margin-top:-0.5rem;">Add your highest qualification first.</p>',
                unsafe_allow_html=True)

    if not data:
        data = [{}]

    updated = []
    for i, edu in enumerate(data):
        with st.expander(f"📚 Education #{i+1} — {edu.get('college','New Entry')}", expanded=(i==0)):
            c1, c2 = st.columns(2)
            with c1:
                edu["college"]          = st.text_input("College / University *",
                                            value=edu.get("college",""),
                                            key=f"edu_college_{i}",
                                            placeholder="IIT Bombay")
                edu["degree"]           = st.text_input("Degree *",
                                            value=edu.get("degree",""),
                                            key=f"edu_degree_{i}",
                                            placeholder="B.Tech / B.E. / BCA")
                edu["graduation_year"]  = st.text_input("Graduation Year",
                                            value=edu.get("graduation_year",""),
                                            key=f"edu_year_{i}",
                                            placeholder="2024")
            with c2:
                edu["department"]  = st.text_input("Department / Stream *",
                                       value=edu.get("department",""),
                                       key=f"edu_dept_{i}",
                                       placeholder="Computer Science Engineering")
                edu["cgpa"]        = st.text_input("CGPA / Percentage",
                                       value=edu.get("cgpa",""),
                                       key=f"edu_cgpa_{i}",
                                       placeholder="8.5 / 10 or 85%")
                edu["coursework"]  = st.text_input("Relevant Coursework",
                                       value=edu.get("coursework",""),
                                       key=f"edu_cw_{i}",
                                       placeholder="DSA, ML, DBMS, OS")
        updated.append(edu)

    c1, c2 = st.columns([1, 5])
    with c1:
        if st.button("➕ Add Education", key="add_edu"):
            updated.append({})
    with c2:
        if len(updated) > 1 and st.button("🗑️ Remove Last", key="rem_edu"):
            updated.pop()

    return updated


# ── Step 3 — Skills ──────────────────────────────────────────

def step_skills(data: dict) -> dict:
    st.markdown("### 💡 Skills")
    st.markdown('<p style="color:#9CA3AF;margin-top:-0.5rem;">Enter comma-separated skills in each category.</p>',
                unsafe_allow_html=True)

    def parse_skills(text: str) -> list:
        return [s.strip() for s in text.split(",") if s.strip()]

    c1, c2 = st.columns(2)
    with c1:
        langs_raw = st.text_area("Programming Languages",
                     value=", ".join(data.get("programming_languages", [])),
                     height=90, key="skills_langs",
                     placeholder="Python, Java, JavaScript, C++")
        fw_raw    = st.text_area("Frameworks & Libraries",
                     value=", ".join(data.get("frameworks", [])),
                     height=90, key="skills_fw",
                     placeholder="React, Django, TensorFlow, FastAPI")
        soft_raw  = st.text_area("Soft Skills",
                     value=", ".join(data.get("soft", [])),
                     height=75, key="skills_soft",
                     placeholder="Leadership, Communication, Problem Solving")
    with c2:
        tech_raw  = st.text_area("Technical Skills",
                     value=", ".join(data.get("technical", [])),
                     height=90, key="skills_tech",
                     placeholder="Machine Learning, REST APIs, Microservices")
        tools_raw = st.text_area("Development Tools",
                     value=", ".join(data.get("tools", [])),
                     height=90, key="skills_tools",
                     placeholder="Git, Docker, VS Code, Postman, AWS")

    return {
        "programming_languages": parse_skills(langs_raw),
        "technical":             parse_skills(tech_raw),
        "frameworks":            parse_skills(fw_raw),
        "tools":                 parse_skills(tools_raw),
        "soft":                  parse_skills(soft_raw),
    }


# ── Step 4 — Work Experience ─────────────────────────────────

def step_experience(data: list) -> list:
    st.markdown("### 💼 Work Experience")
    st.markdown('<p style="color:#9CA3AF;margin-top:-0.5rem;">'
                'Leave empty if you are a fresher — the AI will generate a strong education-focused resume.</p>',
                unsafe_allow_html=True)

    has_exp = st.toggle("I have work experience", value=bool(data), key="has_exp_toggle")
    if not has_exp:
        return []

    if not data:
        data = [{}]

    updated = []
    for i, exp in enumerate(data):
        with st.expander(
            f"🏢 Experience #{i+1} — {exp.get('company','New Entry')}",
            expanded=(i == 0)
        ):
            c1, c2 = st.columns(2)
            with c1:
                exp["company"]           = st.text_input("Company Name *",
                                             value=exp.get("company",""),
                                             key=f"exp_co_{i}",
                                             placeholder="Google, TCS, Startup XYZ")
                exp["duration"]          = st.text_input("Employment Duration",
                                             value=exp.get("duration",""),
                                             key=f"exp_dur_{i}",
                                             placeholder="Jun 2023 – May 2024")
            with c2:
                exp["job_title"]         = st.text_input("Job Title *",
                                             value=exp.get("job_title",""),
                                             key=f"exp_title_{i}",
                                             placeholder="Software Engineer Intern")

            exp["responsibilities"] = st.text_area("Key Responsibilities",
                                        value=exp.get("responsibilities",""),
                                        height=100, key=f"exp_resp_{i}",
                                        placeholder="Describe your main responsibilities (one per line)...")
            exp["achievements"]     = st.text_area("Achievements & Impact",
                                        value=exp.get("achievements",""),
                                        height=80, key=f"exp_ach_{i}",
                                        placeholder="Reduced load time by 30%, Led team of 5...")
        updated.append(exp)

    c1, c2 = st.columns([1, 5])
    with c1:
        if st.button("➕ Add Experience", key="add_exp"):
            updated.append({})
    with c2:
        if len(updated) > 1 and st.button("🗑️ Remove Last", key="rem_exp"):
            updated.pop()

    return updated


# ── Step 5 — Projects ────────────────────────────────────────

def step_projects(data: list) -> list:
    st.markdown("### 🚀 Projects")
    st.markdown('<p style="color:#9CA3AF;margin-top:-0.5rem;">Add your best projects. AI will enhance descriptions.</p>',
                unsafe_allow_html=True)

    if not data:
        data = [{}]

    updated = []
    for i, proj in enumerate(data):
        with st.expander(
            f"💻 Project #{i+1} — {proj.get('title','New Project')}",
            expanded=(i == 0)
        ):
            c1, c2 = st.columns(2)
            with c1:
                proj["title"]         = st.text_input("Project Title *",
                                          value=proj.get("title",""),
                                          key=f"proj_title_{i}",
                                          placeholder="Resume Builder Web App")
                proj["technologies"]  = st.text_input("Technologies Used",
                                          value=proj.get("technologies",""),
                                          key=f"proj_tech_{i}",
                                          placeholder="Python, Streamlit, SQLite, Gemini API")
            with c2:
                proj["contributions"] = st.text_input("Your Contributions",
                                          value=proj.get("contributions",""),
                                          key=f"proj_contrib_{i}",
                                          placeholder="Full-stack development, AI integration")

            proj["description"]  = st.text_area("Project Description *",
                                     value=proj.get("description",""),
                                     height=100, key=f"proj_desc_{i}",
                                     placeholder="Describe what the project does and your role...")
            proj["achievements"] = st.text_area("Achievements / Impact",
                                     value=proj.get("achievements",""),
                                     height=70, key=f"proj_ach_{i}",
                                     placeholder="500+ users, reduced processing time by 40%...")
        updated.append(proj)

    c1, c2 = st.columns([1, 5])
    with c1:
        if st.button("➕ Add Project", key="add_proj"):
            updated.append({})
    with c2:
        if len(updated) > 1 and st.button("🗑️ Remove Last", key="rem_proj"):
            updated.pop()

    return updated


# ── Step 6 — Certifications ──────────────────────────────────

def step_certifications(data: list) -> list:
    st.markdown("### 🏆 Certifications")
    st.markdown('<p style="color:#9CA3AF;margin-top:-0.5rem;">Add relevant certifications and courses.</p>',
                unsafe_allow_html=True)

    has_certs = st.toggle("I have certifications", value=bool(data), key="has_certs_toggle")
    if not has_certs:
        return []

    if not data:
        data = [{}]

    updated = []
    for i, cert in enumerate(data):
        c1, c2, c3 = st.columns([3, 2, 2])
        with c1:
            cert["name"] = st.text_input("Certification Name",
                             value=cert.get("name",""),
                             key=f"cert_name_{i}",
                             placeholder="Google Cloud Professional Data Engineer")
        with c2:
            cert["organization"] = st.text_input("Issuing Organization",
                                     value=cert.get("organization",""),
                                     key=f"cert_org_{i}",
                                     placeholder="Google, Coursera, AWS")
        with c3:
            cert["date"] = st.text_input("Completion Date",
                             value=cert.get("date",""),
                             key=f"cert_date_{i}",
                             placeholder="Dec 2023")
        updated.append(cert)

    c1, c2 = st.columns([1, 5])
    with c1:
        if st.button("➕ Add Cert", key="add_cert"):
            updated.append({})
    with c2:
        if len(updated) > 1 and st.button("🗑️ Remove Last", key="rem_cert"):
            updated.pop()

    return updated


# ── Step 7 — Career Preferences ─────────────────────────────

def step_career(data: dict) -> dict:
    st.markdown("### 🎯 Career Preferences")
    st.markdown('<p style="color:#9CA3AF;margin-top:-0.5rem;">'
                'Help the AI tailor your resume to your target role.</p>',
                unsafe_allow_html=True)

    c1, c2 = st.columns(2)
    with c1:
        data["target_role"]      = st.text_input("Target Job Role *",
                                     value=data.get("target_role",""),
                                     placeholder="Full Stack Developer, Data Scientist...")
        data["industry"]         = st.selectbox("Target Industry",
                                     options=INDUSTRIES,
                                     index=INDUSTRIES.index(data.get("industry", INDUSTRIES[0]))
                                             if data.get("industry") in INDUSTRIES else 0,
                                     key="career_industry")
        data["tone"]             = st.selectbox("Preferred Writing Tone",
                                     options=WRITING_TONES,
                                     index=WRITING_TONES.index(data.get("tone", "Professional"))
                                             if data.get("tone") in WRITING_TONES else 0,
                                     key="career_tone")
    with c2:
        data["experience_level"] = st.selectbox("Experience Level",
                                     options=EXPERIENCE_LEVELS,
                                     index=EXPERIENCE_LEVELS.index(
                                         data.get("experience_level", EXPERIENCE_LEVELS[0]))
                                             if data.get("experience_level") in EXPERIENCE_LEVELS else 0,
                                     key="career_level")

    data["job_description"] = st.text_area("Job Description (optional — paste for AI optimisation)",
                               value=data.get("job_description",""),
                               height=140,
                               placeholder="Paste the full job description here to get ATS-optimised content...")

    return data
