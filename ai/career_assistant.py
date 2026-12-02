# ============================================================
# RESUMATE AI — ai/career_assistant.py
# Career Copilot chatbot powered by Gemini.
# ============================================================

from ai.gemini_client import get_gemini_client

SYSTEM_COPILOT = """You are CAREER COPILOT, an expert AI career assistant built into RESUMATE AI.
You help users with:
- Resume improvements and writing tips
- Interview preparation and common questions
- Career guidance and planning
- Job description analysis
- Professional summary and cover letter advice
- Technical skill development paths
- Project portfolio suggestions

Guidelines:
- Be friendly, encouraging, and professional.
- Give specific, actionable advice.
- When asked about resume improvements, ask for specifics.
- Never guarantee job placement outcomes.
- Keep responses concise but comprehensive (2-4 paragraphs typically).
- Use bullet points for lists of tips.
- If a user shares their resume data, reference it in your responses.
"""


class CareerAssistant:
    def __init__(self):
        self.client = get_gemini_client()

    def chat(self, message: str, history: list[dict], resume_context: str = "") -> str:
        """Generate a response given message and conversation history."""
        # Build conversation context
        context_parts = []
        if resume_context:
            context_parts.append(f"[User's Resume Context]\n{resume_context}\n")

        # Include recent history (last 10 messages)
        for msg in history[-10:]:
            role = "User" if msg["role"] == "user" else "Career Copilot"
            context_parts.append(f"{role}: {msg['content']}")

        context_parts.append(f"User: {message}")
        full_prompt = "\n".join(context_parts)

        return self.client.generate(full_prompt, SYSTEM_COPILOT, temperature=0.75, max_tokens=1024)

    def analyze_job_description(self, jd: str) -> dict:
        """Extract key requirements from a job description."""
        prompt = f"""
Analyze this job description and extract key information.

JOB DESCRIPTION:
{jd[:2000]}

Output JSON:
{{
  "role": "Job title",
  "required_skills": ["skill1", "skill2"],
  "preferred_skills": ["skill1"],
  "experience_required": "X years",
  "key_responsibilities": ["resp1", "resp2"],
  "keywords_to_include": ["kw1", "kw2"],
  "company_values": ["value1"],
  "summary": "2-sentence summary of what they're looking for"
}}
"""
        return self.client.generate_json(prompt, SYSTEM_COPILOT, temperature=0.3)

    def suggest_interview_questions(self, resume_data: dict, job_title: str) -> str:
        role   = job_title or resume_data.get("career", {}).get("target_role", "the role")
        skills = ", ".join(resume_data.get("skills", {}).get("technical", [])[:6])
        prompt = f"""
Generate 10 likely interview questions for a candidate applying for: {role}
Candidate's key skills: {skills}

Include:
- 3 technical questions specific to their skills
- 3 behavioral questions (STAR format)
- 2 role-specific situational questions
- 2 general career questions

For each question, provide a brief tip on how to answer it well.
Format as a numbered list.
"""
        return self.client.generate(prompt, SYSTEM_COPILOT, temperature=0.7)
