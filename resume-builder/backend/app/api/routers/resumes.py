from uuid import UUID

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.session import get_db
from app.schemas.resume import ResumeCreate, ResumeListItem, ResumeResponse, ResumeUpdate
from app.services.resume_service import ResumeService

router = APIRouter()


@router.post("", response_model=ResumeResponse, status_code=status.HTTP_201_CREATED)
def create_resume(
    payload: ResumeCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
) -> ResumeResponse:
    service = ResumeService(db)
    resume = service.create_resume(current_user, payload)
    return ResumeResponse.model_validate(resume)


@router.get("", response_model=list[ResumeListItem])
def list_resumes(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
) -> list[ResumeListItem]:
    service = ResumeService(db)
    resumes = service.list_resumes_for_user(current_user)
    return [ResumeListItem.model_validate(resume) for resume in resumes]


@router.get("/{resume_id}", response_model=ResumeResponse)
def get_resume(
    resume_id: UUID,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
) -> ResumeResponse:
    service = ResumeService(db)
    resume = service.get_resume_for_user(current_user, resume_id)
    return ResumeResponse.model_validate(resume)


@router.put("/{resume_id}", response_model=ResumeResponse)
def update_resume(
    resume_id: UUID,
    payload: ResumeUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
) -> ResumeResponse:
    service = ResumeService(db)
    resume = service.update_resume(current_user, resume_id, payload)
    return ResumeResponse.model_validate(resume)


@router.delete("/{resume_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_resume(
    resume_id: UUID,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
) -> Response:
    service = ResumeService(db)
    service.delete_resume(current_user, resume_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/{resume_id}/duplicate", response_model=ResumeResponse, status_code=status.HTTP_201_CREATED)
def duplicate_resume(
    resume_id: UUID,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
) -> ResumeResponse:
    service = ResumeService(db)
    resume = service.duplicate_resume(current_user, resume_id)
    return ResumeResponse.model_validate(resume)
