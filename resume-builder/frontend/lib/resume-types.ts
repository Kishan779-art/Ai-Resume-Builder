export type ResumeSectionType =
  | "personal_info"
  | "experience"
  | "education"
  | "skills"
  | "summary";

export type ResumeSection = {
  id: string;
  type: ResumeSectionType;
  content: Record<string, unknown>;
};

export type ResumeListItem = {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
};

export type Resume = ResumeListItem & {
  sections: ResumeSection[];
};

export type ResumePayload = {
  title: string;
  sections: Array<{
    id?: string;
    type: ResumeSectionType;
    content: Record<string, unknown>;
  }>;
};
