# ============================================================
# RESUMATE AI — ai/resume_generator.py
# Prompt-engineered resume content generation via Gemini.
# ============================================================

from ai.gemini_client import get_gemini_client

SYSTEM_RESUME = (
    "You are an expert resume writer and career coach with 15 years of experience. "
    "You write ATS-optimised, impactful, and professional resume content. "
    "IMPORTANT: Never invent or fabricate any information. Only use the data provided. "
    "If data is missing, leave that field empty."
)


class ResumeGenerator:
    def __init__(self):
        self.client = get_gemini_client()

    # ── Professional Summary ──────────────────────────────────

    def generate_summary(self, resume_data: dict) -> str:
        name    = resume_data.get("personal", {}).get("full_name", "the candidate")
        role    = resume_data.get("career", {}).get("target_role", "")
        level   = resume_data.get("career", {}).get("experience_level", "")
        skills  = ", ".join(resume_data.get("skills", {}).get("technical", [])[:8])
        edu     = resume_data.get("education", [{}])
        edu_str = ""
        if edu:
            e = edu[0]
            edu_str = f"{e.get('degree','')} in {e.get('department','')} from {e.get('college','')}"

        prompt = f"""
Write a compelling 3-4 sentence Professional Summary for a resume.

Candidate: {name}
Target Role: {role}
Experience Level: {level}
Education: {edu_str}
Key Skills: {skills}

Requirements:
- Start with a strong opening statement about the candidate's professional identity.
- Mention 2-3 key technical strengths relevant to the target role.
- Include a value proposition (what they bring to employers).
- Write in third-person. Be specific and impactful. No fluff.
- Do NOT invent any facts not provided above.
"""
        return self.client.generate(prompt, SYSTEM_RESUME, temperature=0.6)

    # ── Career Objective ─────────────────────────────────────

    def generate_objective(self, resume_data: dict) -> str:
        name  = resume_data.get("personal", {}).get("full_name", "the candidate")
        role  = resume_data.get("career", {}).get("target_role", "")
        level = resume_data.get("career", {}).get("experience_level", "")
        industry = resume_data.get("career", {}).get("industry", "")

        prompt = f"""
Write a focused 2-3 sentence Career Objective for a resume.

Candidate: {name}
Target Role: {role}
Experience Level: {level}
Industry: {industry}

Requirements:
- State the candidate's immediate career goal.
- Align the objective with the target role and industry.
- Mention what value the candidate hopes to contribute.
- Write in first-person. Keep it under 60 words.
- Do NOT invent facts.
"""
        return self.client.generate(prompt, SYSTEM_RESUME, temperature=0.6)

    # ── Improve Experience Description ───────────────────────

    def improve_experience(self, exp: dict, target_role: str = "") -> str:
        prompt = f"""
Improve the following work experience entry into 3-5 strong resume bullet points.

Job Title: {exp.get('job_title', '')}
Company: {exp.get('company', '')}
Duration: {exp.get('duration', '')}
Raw Responsibilities: {exp.get('responsibilities', '')}
Raw Achievements: {exp.get('achievements', '')}
Target Role: {target_role}

Requirements:
- Use strong action verbs (Led, Developed, Optimised, Architected, etc.).
- Quantify achievements with numbers where the user provided them.
- Make each bullet ATS-friendly and concise.
- Do NOT invent metrics or facts not provided.
- Output as a JSON array of strings: ["bullet 1", "bullet 2", ...]
"""
        result = self.client.generate_json(prompt, SYSTEM_RESUME)
        if isinstance(result, list):
            return result
        # Fallback: try extracting from dict
        for key in ("bullets", "bullet_points", "points", "experience"):
            if key in result and isinstance(result[key], list):
                return result[key]
        return [exp.get("responsibilities", "")]

    # ── Improve Project Description ──────────────────────────

    def improve_project(self, project: dict, target_role: str = "") -> str:
        prompt = f"""
Rewrite the following project entry for a professional resume.

Project Title: {project.get('title', '')}
Description: {project.get('description', '')}
Technologies: {project.get('technologies', '')}
Contributions: {project.get('contributions', '')}
Achievements: {project.get('achievements', '')}
Target Role: {target_role}

Requirements:
- Write 2-4 impactful bullet points.
- Highlight technical depth and impact.
- Mention specific technologies used (from above only).
- Do NOT invent information.
- Output as a JSON array: ["bullet 1", "bullet 2", ...]
"""
        result = self.client.generate_json(prompt, SYSTEM_RESUME)
        if isinstance(result, list):
            return result
        for key in ("bullets", "points", "project"):
            if key in result and isinstance(result[key], list):
                return result[key]
        return [project.get("description", "")]

    # ── Skill Keywords ───────────────────────────────────────

    def generate_skill_keywords(self, resume_data: dict) -> list:
        role   = resume_data.get("career", {}).get("target_role", "")
        skills = resume_data.get("skills", {})
        jd     = resume_data.get("career", {}).get("job_description", "")

        prompt = f"""
Analyze the resume data and extract/generate a list of ATS-relevant keywords.

Target Role: {role}
Existing Skills: {skills}
Job Description Snippet: {jd[:500] if jd else "Not provided"}

Output a JSON object with:
{{
  "ats_keywords": ["keyword1", "keyword2", ...],
  "action_verbs": ["verb1", "verb2", ...]
}}

Include 10-15 ATS keywords and 8-10 strong action verbs.
Only suggest keywords plausibly relevant to the role and existing skills.
"""
        return self.client.generate_json(prompt, SYSTEM_RESUME)

    # ── Full Resume Content ───────────────────────────────────

    def generate_full_resume_content(self, resume_data: dict) -> dict:
        """Generate all AI-enhanced sections in one pass."""
        result = {}
        result["summary"]   = self.generate_summary(resume_data)
        result["objective"] = self.generate_objective(resume_data)
        target_role = resume_data.get("career", {}).get("target_role", "")

        improved_exp = []
        for exp in resume_data.get("experience", []):
            bullets = self.improve_experience(exp, target_role)
            improved_exp.append({**exp, "ai_bullets": bullets})
        result["experience"] = improved_exp

        improved_proj = []
        for proj in resume_data.get("projects", []):
            bullets = self.improve_project(proj, target_role)
            improved_proj.append({**proj, "ai_bullets": bullets})
        result["projects"] = improved_proj

        result["keywords"] = self.generate_skill_keywords(resume_data)
        return result
