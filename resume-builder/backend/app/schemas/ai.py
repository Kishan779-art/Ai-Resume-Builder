from typing import Any

from pydantic import BaseModel, Field


class BulletGenerationRequest(BaseModel):
    job_title: str = Field(min_length=2, max_length=255)
    description: str = Field(min_length=20, max_length=4000)


class BulletGenerationResponse(BaseModel):
    bullets: list[str] = Field(min_length=3, max_length=5)


class SummaryGenerationRequest(BaseModel):
    experience: str = Field(min_length=20, max_length=5000)
    skills: str = Field(min_length=2, max_length=1000)


class SummaryGenerationResponse(BaseModel):
    summary: str = Field(min_length=40, max_length=1200)


class ResumeAnalysisRequest(BaseModel):
    resume: dict[str, Any]


class ResumeAnalysisResponse(BaseModel):
    ats_score: int = Field(ge=0, le=100)
    strengths: list[str] = Field(default_factory=list, min_length=2, max_length=5)
    weaknesses: list[str] = Field(default_factory=list, min_length=2, max_length=5)
    suggestions: list[str] = Field(default_factory=list, min_length=3, max_length=6)
    missing_keywords: list[str] = Field(default_factory=list, max_length=12)
