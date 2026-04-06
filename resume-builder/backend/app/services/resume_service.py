from datetime import datetime, timezone
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.resume import Resume, ResumeSection
from app.models.user import User
from app.schemas.resume import ResumeCreate, ResumeSectionCreate, ResumeSectionUpdate, ResumeUpdate


class ResumeService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def create_resume(self, user: User, payload: ResumeCreate) -> Resume:
        resume = Resume(user_id=user.id, title=payload.title.strip())
        resume.sections = [self._build_section(section) for section in payload.sections]
        self.db.add(resume)
        self.db.commit()
        return self.get_resume_for_user(user, resume.id)

    def list_resumes_for_user(self, user: User) -> list[Resume]:
        statement = (
            select(Resume)
            .where(Resume.user_id == user.id)
            .options(selectinload(Resume.sections))
            .order_by(Resume.updated_at.desc(), Resume.created_at.desc())
        )
        return list(self.db.execute(statement).scalars().all())

    def get_resume_for_user(self, user: User, resume_id: UUID) -> Resume:
        statement = (
            select(Resume)
            .where(Resume.id == resume_id, Resume.user_id == user.id)
            .options(selectinload(Resume.sections))
        )
        resume = self.db.execute(statement).scalar_one_or_none()
        if resume is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Resume not found.",
            )
        return resume

    def update_resume(self, user: User, resume_id: UUID, payload: ResumeUpdate) -> Resume:
        resume = self.get_resume_for_user(user, resume_id)
        resume.title = payload.title.strip()
        resume.updated_at = datetime.now(timezone.utc)
        resume.sections.clear()
        resume.sections.extend(self._build_section(section) for section in payload.sections)
        self.db.add(resume)
        self.db.commit()
        return self.get_resume_for_user(user, resume.id)

    def delete_resume(self, user: User, resume_id: UUID) -> None:
        resume = self.get_resume_for_user(user, resume_id)
        self.db.delete(resume)
        self.db.commit()

    def duplicate_resume(self, user: User, resume_id: UUID) -> Resume:
        source_resume = self.get_resume_for_user(user, resume_id)
        duplicated_resume = Resume(
            user_id=user.id,
            title=self._duplicate_title(source_resume.title),
        )
        duplicated_resume.sections = [
            ResumeSection(type=section.type, content=section.content)
            for section in source_resume.sections
        ]
        self.db.add(duplicated_resume)
        self.db.commit()
        return self.get_resume_for_user(user, duplicated_resume.id)

    @staticmethod
    def _build_section(payload: ResumeSectionCreate | ResumeSectionUpdate) -> ResumeSection:
        section = ResumeSection(type=payload.type, content=payload.content)
        if getattr(payload, "id", None) is not None:
            section.id = payload.id
        return section

    @staticmethod
    def _duplicate_title(title: str) -> str:
        normalized = title.strip() or "Untitled Resume"
        return f"{normalized} Copy"
