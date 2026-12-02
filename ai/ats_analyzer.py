# ============================================================
# RESUMATE AI — ai/ats_analyzer.py
# ============================================================

import re
from ai.gemini_client import get_gemini_client

SYSTEM_ATS = (
    "You are an ATS (Applicant Tracking System) expert and professional resume analyst. "
    "Provide accurate, actionable analysis. Always note that scores are estimates."
)


class ATSAnalyzer:
    def __init__(self):
        self.client = get_gemini_client()

    def analyze(self, resume_text: str, job_description: str) -> dict:
        prompt = f"""
Perform a comprehensive ATS analysis of the resume against the job description.

RESUME TEXT:
{resume_text[:3000]}

JOB DESCRIPTION:
{job_description[:2000]}

Provide analysis as JSON:
{{
  "ats_score": <number 0-100>,
  "keyword_match_percent": <number 0-100>,
  "matched_keywords": ["kw1", "kw2", ...],
  "missing_keywords": ["kw1", "kw2", ...],
  "strengths": ["strength1", "strength2", ...],
  "weaknesses": ["weakness1", "weakness2", ...],
  "suggestions": [
    {{"priority": "High", "suggestion": "...", "section": "Skills"}}
  ],
  "section_scores": {{
    "contact_info": <0-10>,
    "summary": <0-10>,
    "skills": <0-10>,
    "experience": <0-10>,
    "education": <0-10>,
    "formatting": <0-10>
  }},
  "readability_score": <0-100>,
  "disclaimer": "These scores are AI estimates and do not represent actual ATS system results or guarantee employment outcomes."
}}

Be thorough and specific. Base all analysis only on the provided resume and JD.
"""
        result = self.client.generate_json(prompt, SYSTEM_ATS, temperature=0.3)
        # Ensure disclaimer is always present
        if isinstance(result, dict):
            result["disclaimer"] = (
                "⚠️ These scores are AI-generated estimates for guidance only. "
                "They do not represent actual ATS system results or guarantee employment outcomes."
            )
        return result

    def keyword_extract(self, text: str) -> list:
        """Simple keyword extraction from text."""
        # Basic extraction — split on common delimiters
        words = re.findall(r'\b[A-Za-z][A-Za-z+#.]{2,}\b', text)
        # Filter out common stop words
        stops = {"the", "and", "for", "with", "that", "this", "have", "from",
                 "are", "was", "will", "our", "you", "your", "their", "been"}
        return list(set(w.lower() for w in words if w.lower() not in stops))
