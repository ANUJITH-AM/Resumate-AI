# ============================================================
# RESUMATE AI — tests/test_resume.py
# Tests for AI module in demo mode (no API key needed).
# ============================================================

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import unittest

RESUME_DATA = {
    "personal": {"full_name": "Test User", "email": "test@test.com"},
    "education": [{"degree": "B.Tech", "department": "CSE", "college": "IIT"}],
    "skills": {
        "programming_languages": ["Python", "JavaScript"],
        "technical": ["Machine Learning"],
        "frameworks": ["React"],
        "tools": ["Git"],
    },
    "experience": [{
        "job_title": "Intern", "company": "Startup",
        "duration": "2023", "responsibilities": "Built web apps",
        "achievements": "Increased traffic by 20%",
    }],
    "projects": [{
        "title": "Portfolio Site", "technologies": "React, Node.js",
        "description": "Personal portfolio website", "contributions": "Full dev",
    }],
    "certifications": [],
    "career": {"target_role": "Full Stack Developer", "experience_level": "Fresher / Entry Level"},
}


class TestGeminiClientDemoMode(unittest.TestCase):

    def setUp(self):
        """Force demo mode for tests."""
        import config
        self._orig = config.GEMINI_API_KEY
        config.GEMINI_API_KEY = ""
        # Reset singleton
        import ai.gemini_client as gc
        gc._gemini_client = None

    def tearDown(self):
        import config
        import ai.gemini_client as gc
        config.GEMINI_API_KEY = self._orig
        gc._gemini_client = None

    def test_client_in_demo_mode(self):
        from ai.gemini_client import get_gemini_client
        client = get_gemini_client()
        self.assertTrue(client.demo_mode)

    def test_generate_returns_string(self):
        from ai.gemini_client import get_gemini_client
        client = get_gemini_client()
        result = client.generate("Generate a summary")
        self.assertIsInstance(result, str)
        self.assertGreater(len(result), 10)

    def test_generate_json_returns_dict(self):
        from ai.gemini_client import get_gemini_client
        client = get_gemini_client()
        # Demo mode returns a string, so parse should handle it gracefully
        result = client.generate_json("Give me JSON with key name")
        self.assertIsInstance(result, dict)

    def test_client_status(self):
        from ai.gemini_client import get_gemini_client
        client = get_gemini_client()
        status = client.status
        self.assertIn("demo_mode", status)
        self.assertIn("model", status)
        self.assertTrue(status["demo_mode"])


class TestResumeGeneratorDemoMode(unittest.TestCase):

    def setUp(self):
        import config
        import ai.gemini_client as gc
        config.GEMINI_API_KEY = ""
        gc._gemini_client = None

    def tearDown(self):
        import ai.gemini_client as gc
        gc._gemini_client = None

    def test_generate_summary(self):
        from ai.resume_generator import ResumeGenerator
        gen    = ResumeGenerator()
        result = gen.generate_summary(RESUME_DATA)
        self.assertIsInstance(result, str)
        self.assertGreater(len(result), 5)

    def test_generate_objective(self):
        from ai.resume_generator import ResumeGenerator
        gen    = ResumeGenerator()
        result = gen.generate_objective(RESUME_DATA)
        self.assertIsInstance(result, str)

    def test_improve_experience(self):
        from ai.resume_generator import ResumeGenerator
        gen  = ResumeGenerator()
        exp  = RESUME_DATA["experience"][0]
        result = gen.improve_experience(exp, "Full Stack Developer")
        self.assertIsInstance(result, (list, str))

    def test_improve_project(self):
        from ai.resume_generator import ResumeGenerator
        gen  = ResumeGenerator()
        proj = RESUME_DATA["projects"][0]
        result = gen.improve_project(proj)
        self.assertIsInstance(result, (list, str))


class TestCoverLetterGeneratorDemoMode(unittest.TestCase):

    def setUp(self):
        import config
        import ai.gemini_client as gc
        config.GEMINI_API_KEY = ""
        gc._gemini_client = None

    def tearDown(self):
        import ai.gemini_client as gc
        gc._gemini_client = None

    def test_generate_cover_letter(self):
        from ai.cover_letter_generator import CoverLetterGenerator
        gen = CoverLetterGenerator()
        result = gen.generate(
            candidate={"full_name": "Test", "skills": ["Python"]},
            job={"company_name": "Google", "job_title": "SWE"},
        )
        self.assertIsInstance(result, str)
        self.assertGreater(len(result), 10)


if __name__ == "__main__":
    unittest.main()
