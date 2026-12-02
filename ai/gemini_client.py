# ============================================================
# RESUMATE AI — ai/gemini_client.py
# Thin wrapper around google-genai with demo-mode fallback.
# ============================================================

import os
import json
import re
from typing import Optional

from config import GEMINI_API_KEY, GEMINI_MODEL

# Attempt to import google-genai
try:
    from google import genai
    from google.genai import types
    _SDK_AVAILABLE = True
except ImportError:
    _SDK_AVAILABLE = False


class GeminiClient:
    """Singleton wrapper for the Gemini API."""

    def __init__(self):
        self.api_key = GEMINI_API_KEY
        self.model = GEMINI_MODEL
        self.demo_mode = not (self.api_key and self.api_key != "your_gemini_api_key_here" and _SDK_AVAILABLE)
        self._client = None

        if not self.demo_mode:
            try:
                self._client = genai.Client(api_key=self.api_key)
            except Exception as e:
                print(f"[GeminiClient] Init error: {e}")
                self.demo_mode = True

    # ── Core generate ─────────────────────────────────────────

    def generate(self, prompt: str, system_instruction: str = "",
                 temperature: float = 0.7, max_tokens: int = 2048) -> str:
        """Generate text. Falls back to demo mode if API unavailable."""
        if self.demo_mode:
            return self._demo_response(prompt)

        try:
            config = types.GenerateContentConfig(
                temperature=temperature,
                max_output_tokens=max_tokens,
                system_instruction=system_instruction or None,
            )
            response = self._client.models.generate_content(
                model=self.model,
                contents=prompt,
                config=config,
            )
            return response.text or ""
        except Exception as e:
            return f"[AI Error] {e}\n\n{self._demo_response(prompt)}"

    def generate_json(self, prompt: str, system_instruction: str = "",
                      temperature: float = 0.4) -> dict:
        """Generate and parse a JSON response from Gemini."""
        json_prompt = prompt + "\n\nRespond ONLY with valid JSON. No markdown fences, no extra text."
        raw = self.generate(json_prompt, system_instruction, temperature, 4096)
        # Strip markdown code fences if present
        raw = re.sub(r"^```(?:json)?\s*", "", raw.strip(), flags=re.IGNORECASE)
        raw = re.sub(r"\s*```$", "", raw.strip())
        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            # Attempt partial extraction
            match = re.search(r"\{.*\}", raw, re.DOTALL)
            if match:
                try:
                    return json.loads(match.group())
                except Exception:
                    pass
            return {"error": "Failed to parse AI response", "raw": raw}

    def stream_generate(self, prompt: str, system_instruction: str = ""):
        """Yield text chunks from streaming response."""
        if self.demo_mode:
            yield self._demo_response(prompt)
            return
        try:
            config = types.GenerateContentConfig(
                system_instruction=system_instruction or None,
            )
            for chunk in self._client.models.generate_content_stream(
                model=self.model,
                contents=prompt,
                config=config,
            ):
                if chunk.text:
                    yield chunk.text
        except Exception as e:
            yield f"[AI Error] {e}"

    # ── Demo mode ─────────────────────────────────────────────

    def _demo_response(self, prompt: str) -> str:
        p = prompt.lower()
        if "summary" in p or "professional summary" in p:
            return (
                "⚠️ DEMO MODE — Configure your GEMINI_API_KEY to get real AI output.\n\n"
                "Results-driven professional with a passion for technology and innovation. "
                "Demonstrated expertise in building scalable solutions and collaborating "
                "in cross-functional teams to deliver high-quality software products."
            )
        if "cover letter" in p:
            return (
                "⚠️ DEMO MODE — Configure your GEMINI_API_KEY to get real AI output.\n\n"
                "Dear Hiring Manager,\n\nI am writing to express my strong interest in the "
                "advertised position. With my educational background and technical skills, "
                "I am confident in my ability to contribute meaningfully to your team.\n\n"
                "Sincerely,\n[Your Name]"
            )
        if "skill" in p:
            return (
                "⚠️ DEMO MODE — Configure your GEMINI_API_KEY to get real AI output.\n\n"
                '{"suggested_skills": ["Docker", "Kubernetes", "CI/CD", "AWS"], '
                '"roadmap": ["Learn cloud fundamentals", "Build a portfolio project"]}'
            )
        return (
            "⚠️ DEMO MODE — Configure your GEMINI_API_KEY in the .env file to enable "
            "real Generative AI features. This is placeholder content for demonstration purposes."
        )

    @property
    def status(self) -> dict:
        return {
            "demo_mode": self.demo_mode,
            "sdk_available": _SDK_AVAILABLE,
            "api_key_set": bool(self.api_key and self.api_key != "your_gemini_api_key_here"),
            "model": self.model,
        }


# Singleton instance
_gemini_client: Optional[GeminiClient] = None

def get_gemini_client() -> GeminiClient:
    global _gemini_client
    if _gemini_client is None:
        _gemini_client = GeminiClient()
    return _gemini_client
