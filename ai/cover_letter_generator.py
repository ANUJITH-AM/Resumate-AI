# ============================================================
# RESUMATE AI — ai/cover_letter_generator.py
# ============================================================

from ai.gemini_client import get_gemini_client

SYSTEM_CL = (
    "You are an expert career counsellor and professional writer specialising in "
    "personalised, compelling cover letters. Write in a natural, professional tone. "
    "NEVER invent facts, job history, or skills not provided by the user."
)


class CoverLetterGenerator:
    def __init__(self):
        self.client = get_gemini_client()

    def generate(self, candidate: dict, job: dict, tone: str = "Professional") -> str:
        name        = candidate.get("full_name", "the candidate")
        email       = candidate.get("email", "")
        skills      = ", ".join(candidate.get("skills", [])[:10])
        summary     = candidate.get("summary", "")
        company     = job.get("company_name", "the company")
        job_title   = job.get("job_title", "the position")
        jd          = job.get("job_description", "")
        projects    = job.get("notable_projects", "")
        exp_summary = job.get("experience_summary", "")

        prompt = f"""
Write a {tone.lower()} cover letter for the following candidate and job.

CANDIDATE:
Name: {name}
Email: {email}
Key Skills: {skills}
Professional Summary: {summary}
Experience: {exp_summary}
Notable Projects: {projects}

JOB:
Company: {company}
Role: {job_title}
Job Description: {jd[:800] if jd else "Not provided"}

STRUCTURE:
1. Date: [Today's Date]
2. Recipient block:
   To
   The Hiring Manager
   {company}
3. Subject: Application for the {job_title} Position
4. Greeting: Dear Hiring Manager,
5. Opening paragraph — Introduce yourself and mention the {job_title} role at {company}.
6. Main paragraph(s) — Connect actual skills, experience, projects, and achievements directly to the job requirements (do NOT simply repeat the resume verbatim).
7. Closing paragraph — Express enthusiasm and request an opportunity to discuss your application.
8. Sign-off:
   Sincerely,
   {name}

REQUIREMENTS:
- Tone: {tone}
- Length: 280-380 words
- Plain business letter text only: NO emojis, NO markdown symbols, NO decorative bullets
- Do NOT invent any facts, roles, or skills not in the provided data
- Address the specific job description points where possible
"""
        return self.client.generate(prompt, SYSTEM_CL, temperature=0.75)

    def improve_cover_letter(self, existing: str, feedback: str) -> str:
        prompt = f"""
Improve the following cover letter based on the feedback provided.

EXISTING COVER LETTER:
{existing}

FEEDBACK:
{feedback}

Rewrite the cover letter addressing the feedback while maintaining professionalism.
Keep all factual information unchanged. Only improve language, structure, and impact.
"""
        return self.client.generate(prompt, SYSTEM_CL, temperature=0.65)
