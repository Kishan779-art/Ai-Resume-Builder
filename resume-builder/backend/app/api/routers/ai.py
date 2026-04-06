from fastapi import APIRouter, Depends

from app.core.security import get_current_user
from app.schemas.ai import (
    BulletGenerationRequest,
    BulletGenerationResponse,
    ResumeAnalysisRequest,
    ResumeAnalysisResponse,
    SummaryGenerationRequest,
    SummaryGenerationResponse,
)
from app.services.openai_service import OpenAIResumeService

router = APIRouter()


@router.post("/generate-bullets", response_model=BulletGenerationResponse)
def generate_bullets(
    payload: BulletGenerationRequest,
    _current_user=Depends(get_current_user),
) -> BulletGenerationResponse:
    service = OpenAIResumeService()
    bullets = service.generate_bullets(
        job_title=payload.job_title,
        description=payload.description,
    )
    return BulletGenerationResponse(bullets=bullets)


@router.post("/generate-summary", response_model=SummaryGenerationResponse)
def generate_summary(
    payload: SummaryGenerationRequest,
    _current_user=Depends(get_current_user),
) -> SummaryGenerationResponse:
    service = OpenAIResumeService()
    summary = service.generate_summary(
        experience=payload.experience,
        skills=payload.skills,
    )
    return SummaryGenerationResponse(summary=summary)


@router.post("/analyze-resume", response_model=ResumeAnalysisResponse)
def analyze_resume(
    payload: ResumeAnalysisRequest,
    _current_user=Depends(get_current_user),
) -> ResumeAnalysisResponse:
    service = OpenAIResumeService()
    analysis = service.analyze_resume(payload.resume)
    return ResumeAnalysisResponse(**analysis)
