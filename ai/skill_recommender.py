# ============================================================
# RESUMATE AI — ai/skill_recommender.py
# ============================================================

from ai.gemini_client import get_gemini_client

SYSTEM_SKILL = (
    "You are an expert career advisor and technology skill consultant. "
    "You provide accurate, relevant skill recommendations based on current industry trends. "
    "NEVER claim recommended skills are ones the user already has."
)


class SkillRecommender:
    def __init__(self):
        self.client = get_gemini_client()

    def recommend(self, resume_data: dict) -> dict:
        existing_skills = []
        s = resume_data.get("skills", {})
        for key in ("programming_languages", "technical", "frameworks", "tools"):
            existing_skills.extend(s.get(key, []))

        target_role = resume_data.get("career", {}).get("target_role", "")
        level       = resume_data.get("career", {}).get("experience_level", "")
        industry    = resume_data.get("career", {}).get("industry", "")
        edu         = resume_data.get("education", [{}])
        edu_field   = edu[0].get("department", "") if edu else ""
        jd          = resume_data.get("career", {}).get("job_description", "")

        prompt = f"""
Analyze this candidate profile and provide skill recommendations.

Target Role: {target_role}
Experience Level: {level}
Industry: {industry}
Education Field: {edu_field}
Existing Skills: {", ".join(existing_skills)}
Job Description: {jd[:500] if jd else "Not provided"}

Provide recommendations as JSON:
{{
  "technical_skills": ["skill1", "skill2"],
  "programming_languages": ["lang1", "lang2"],
  "frameworks": ["framework1"],
  "tools": ["tool1", "tool2"],
  "certifications": [
    {{"name": "Cert Name", "provider": "Provider", "reason": "Why useful"}}
  ],
  "project_ideas": [
    {{"title": "Project", "description": "Brief description", "skills_demonstrated": ["skill1"]}}
  ],
  "learning_roadmap": [
    {{"step": 1, "topic": "Topic", "resources": "Resource suggestion", "timeline": "2 weeks"}}
  ]
}}

Important:
- Do NOT list skills the candidate already has in the recommendations.
- Recommend only skills relevant to the target role.
- Keep recommendations practical and achievable.
"""
        return self.client.generate_json(prompt, SYSTEM_SKILL, temperature=0.5)
