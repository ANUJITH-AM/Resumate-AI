# ============================================================
# RESUMATE AI — tests/test_documents.py
# ============================================================

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import unittest

SAMPLE_DATA = {
    "personal": {
        "full_name": "Arjun Mehta",
        "email":     "arjun@test.com",
        "phone":     "+91 9876543210",
        "location":  "Bengaluru, India",
    },
    "education": [{
        "degree": "B.Tech", "department": "CSE",
        "college": "IIT Bombay", "graduation_year": "2024", "cgpa": "8.7",
    }],
    "skills": {
        "programming_languages": ["Python", "Java"],
        "technical": ["Machine Learning", "REST APIs"],
        "frameworks": ["React", "FastAPI"],
        "tools": ["Git", "Docker"],
        "soft": ["Leadership"],
    },
    "experience": [{
        "job_title": "SWE Intern", "company": "Google",
        "duration": "May–Aug 2023",
        "responsibilities": "Built microservices\nOptimised APIs",
        "achievements": "40% faster response",
    }],
    "projects": [{
        "title": "AI Resume Builder",
        "technologies": "Python, Streamlit",
        "description": "Full-stack AI resume generator",
        "contributions": "Full-stack dev",
        "achievements": "500+ users",
    }],
    "certifications": [{
        "name": "GCP Data Engineer", "organization": "Google", "date": "Dec 2023",
    }],
    "career": {"target_role": "Full Stack Developer"},
}

AI_CONTENT = {
    "summary": "Results-driven CS graduate from IIT Bombay with expertise in full-stack development.",
    "experience": [{"company": "Google", "ai_bullets": ["Built 3 microservices", "Improved API by 40%"]}],
    "projects":   [{"title": "AI Resume Builder", "ai_bullets": ["Architected AI platform", "500+ users"]}],
}


class TestPDFGeneration(unittest.TestCase):

    def test_generate_resume_pdf(self):
        from utils.pdf_generator import generate_resume_pdf
        pdf_bytes = generate_resume_pdf(SAMPLE_DATA, AI_CONTENT)
        self.assertIsInstance(pdf_bytes, bytes)
        self.assertGreater(len(pdf_bytes), 1000)
        # Check PDF header
        self.assertTrue(pdf_bytes.startswith(b"%PDF"))

    def test_generate_cover_letter_pdf(self):
        from utils.pdf_generator import generate_cover_letter_pdf
        pdf_bytes = generate_cover_letter_pdf(
            "Dear Hiring Manager,\n\nI am writing to express...\n\nSincerely,\nArjun",
            candidate_name="Arjun Mehta",
            company="Google",
            job_title="Software Engineer",
        )
        self.assertIsInstance(pdf_bytes, bytes)
        self.assertTrue(pdf_bytes.startswith(b"%PDF"))


class TestDOCXGeneration(unittest.TestCase):

    def test_generate_resume_docx(self):
        from utils.docx_generator import generate_resume_docx
        docx_bytes = generate_resume_docx(SAMPLE_DATA, AI_CONTENT)
        self.assertIsInstance(docx_bytes, bytes)
        self.assertGreater(len(docx_bytes), 1000)
        # DOCX files start with PK (ZIP)
        self.assertTrue(docx_bytes[:2] == b"PK")

    def test_generate_cover_letter_docx(self):
        from utils.docx_generator import generate_cover_letter_docx
        docx_bytes = generate_cover_letter_docx(
            "Dear Hiring Manager,\n\nI am excited...\n\nBest,\nArjun",
            candidate_name="Arjun Mehta",
        )
        self.assertIsInstance(docx_bytes, bytes)
        self.assertTrue(docx_bytes[:2] == b"PK")


class TestValidators(unittest.TestCase):

    def test_valid_email(self):
        from utils.validators import validate_email
        self.assertTrue(validate_email("user@example.com"))
        self.assertTrue(validate_email(""))  # Empty is optional
        self.assertFalse(validate_email("not-an-email"))

    def test_valid_phone(self):
        from utils.validators import validate_phone
        self.assertTrue(validate_phone("+91 98765 43210"))
        self.assertTrue(validate_phone(""))  # Empty is optional
        self.assertFalse(validate_phone("abc"))

    def test_valid_url(self):
        from utils.validators import validate_url
        self.assertTrue(validate_url("https://github.com/user"))
        self.assertTrue(validate_url(""))  # Optional
        self.assertFalse(validate_url("not-a-url"))

    def test_validate_cgpa(self):
        from utils.validators import validate_cgpa
        ok, _ = validate_cgpa("8.5")
        self.assertTrue(ok)
        ok, _ = validate_cgpa("8.5/10")
        self.assertTrue(ok)
        ok, _ = validate_cgpa("")
        self.assertTrue(ok)
        ok, msg = validate_cgpa("12/10")
        self.assertFalse(ok)


if __name__ == "__main__":
    unittest.main()
