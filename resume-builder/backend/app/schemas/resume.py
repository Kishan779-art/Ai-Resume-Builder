from datetime import datetime
from typing import Any, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

SectionType = Literal["personal_info", "experience", "education", "skills", "summary"]


class ResumeSectionBase(BaseModel):
    type: SectionType
    content: dict[str, Any] = Field(default_factory=dict)


class ResumeSectionCreate(ResumeSectionBase):
    pass


class ResumeSectionUpdate(ResumeSectionBase):
    id: UUID | None = None


class ResumeSectionResponse(ResumeSectionBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID


class ResumeCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    sections: list[ResumeSectionCreate] = Field(default_factory=list)


class ResumeUpdate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    sections: list[ResumeSectionUpdate] = Field(default_factory=list)


class ResumeListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    title: str
    created_at: datetime
    updated_at: datetime


class ResumeResponse(ResumeListItem):
    sections: list[ResumeSectionResponse] = Field(default_factory=list)
