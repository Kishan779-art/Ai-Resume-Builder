import json

from fastapi import HTTPException, status
from openai import OpenAI, OpenAIError

from app.core.config import settings


class OpenAIResumeService:
    def __init__(self) -> None:
        if not settings.openai_api_key:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="OpenAI API key is not configured.",
            )

        self.client = OpenAI(api_key=settings.openai_api_key)
        self.model = settings.openai_model

    def generate_bullets(self, job_title: str, description: str) -> list[str]:
        prompt = self._build_bullets_prompt(job_title=job_title, description=description)

        try:
            response = self.client.responses.create(
                model=self.model,
                input=prompt,
                temperature=0.7,
                max_output_tokens=350,
            )
        except OpenAIError as exc:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="OpenAI request failed. Please try again.",
            ) from exc

        text_output = (response.output_text or "").strip()
        bullets = self._extract_bullets(text_output)

        if len(bullets) < 3:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="AI returned an incomplete bullet list. Please try again.",
            )

        return bullets[:5]

    @staticmethod
    def _build_bullets_prompt(job_title: str, description: str) -> str:
        return (
            "You are an expert executive resume writer.\n"
            "Generate exactly 5 ATS-friendly resume bullet points for the role below.\n"
            "Requirements:\n"
            "- Start each bullet with a strong action verb.\n"
            "- Keep each bullet realistic and professional.\n"
            "- Quantify impact when the description makes it plausible.\n"
            "- Focus on outcomes, ownership, leadership, efficiency, growth, or quality.\n"
            "- Avoid first-person language and avoid filler.\n"
            "- Return only the bullets, one per line, prefixed with '- '.\n\n"
            f"Job title: {job_title}\n"
            f"Context:\n{description}"
        )

    def generate_summary(self, experience: str, skills: str) -> str:
        prompt = self._build_summary_prompt(experience=experience, skills=skills)

        try:
            response = self.client.responses.create(
                model=self.model,
                input=prompt,
                temperature=0.7,
                max_output_tokens=220,
            )
        except OpenAIError as exc:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="OpenAI request failed. Please try again.",
            ) from exc

        summary = (response.output_text or "").strip()
        if len(summary) < 40:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="AI returned an incomplete summary. Please try again.",
            )

        return summary

    def analyze_resume(self, resume: dict) -> dict:
        prompt = self._build_analysis_prompt(resume=resume)

        try:
            response = self.client.responses.create(
                model=self.model,
                input=prompt,
                temperature=0.4,
                max_output_tokens=700,
            )
        except OpenAIError as exc:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="OpenAI request failed. Please try again.",
            ) from exc

        text_output = (response.output_text or "").strip()

        try:
            parsed = json.loads(text_output)
        except json.JSONDecodeError as exc:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="AI returned an unreadable analysis. Please try again.",
            ) from exc

        required_keys = {"ats_score", "strengths", "weaknesses", "suggestions", "missing_keywords"}
        if not required_keys.issubset(parsed):
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="AI returned an incomplete analysis. Please try again.",
            )

        return parsed

    @staticmethod
    def _build_summary_prompt(experience: str, skills: str) -> str:
        return (
            "You are an expert executive resume writer.\n"
            "Write a concise, high-impact professional summary for a resume.\n"
            "Requirements:\n"
            "- 3 to 5 lines in one short paragraph.\n"
            "- ATS-friendly and tailored for modern job applications.\n"
            "- Highlight scope, strengths, business impact, and differentiators.\n"
            "- Sound realistic, specific, and professional.\n"
            "- Use plain text only. No headings, bullets, or quotation marks.\n\n"
            f"Experience context:\n{experience}\n\n"
            f"Skills:\n{skills}"
        )

    @staticmethod
    def _build_analysis_prompt(resume: dict) -> str:
        resume_json = json.dumps(resume, indent=2)
        return (
            "You are a senior resume strategist and ATS optimization expert.\n"
            "Analyze the resume below for ATS readiness, relevance, clarity, and impact.\n"
            "Be insightful and specific, not generic.\n"
            "Infer the target role from the resume title, summary, experience, and skills.\n"
            "Score harshly but fairly.\n"
            "Identify realistic missing keywords that would likely matter for the inferred role.\n"
            "Return only valid JSON with this exact shape:\n"
            "{\n"
            '  "ats_score": 0-100 integer,\n'
            '  "strengths": ["string", "string"],\n'
            '  "weaknesses": ["string", "string"],\n'
            '  "suggestions": ["string", "string", "string"],\n'
            '  "missing_keywords": ["keyword", "keyword"]\n'
            "}\n"
            "Requirements:\n"
            "- strengths: 2 to 5 concise but meaningful points.\n"
            "- weaknesses: 2 to 5 concrete issues.\n"
            "- suggestions: 3 to 6 high-value recommendations, each actionable.\n"
            "- missing_keywords: up to 12 likely ATS keywords or phrases.\n"
            "- Avoid filler praise.\n"
            "- Base the analysis only on the resume content provided.\n\n"
            f"Resume data:\n{resume_json}"
        )

    @staticmethod
    def _extract_bullets(text_output: str) -> list[str]:
        lines = [line.strip() for line in text_output.splitlines() if line.strip()]
        bullets: list[str] = []

        for line in lines:
            normalized = line.lstrip("-*0123456789. )").strip()
            if normalized:
                bullets.append(normalized)

        return bullets
