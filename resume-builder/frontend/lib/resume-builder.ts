import type { Resume, ResumePayload } from "@/lib/resume-types";

export type PersonalInfo = {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  website: string;
};

export type ExperienceItem = {
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  location: string;
  bullets: string[];
};

export type EducationItem = {
  school: string;
  degree: string;
  startDate: string;
  endDate: string;
  location: string;
  highlights: string[];
};

export type SkillItem = {
  name: string;
};

export type ResumeFormState = {
  title: string;
  personalInfo: PersonalInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillItem[];
};

export const emptyExperienceItem = (): ExperienceItem => ({
  company: "",
  role: "",
  startDate: "",
  endDate: "",
  location: "",
  bullets: [""]
});

export const emptyEducationItem = (): EducationItem => ({
  school: "",
  degree: "",
  startDate: "",
  endDate: "",
  location: "",
  highlights: [""]
});

export const emptySkillItem = (): SkillItem => ({
  name: ""
});

export function buildResumeFormState(resume: Resume): ResumeFormState {
  const sections = new Map(resume.sections.map((section) => [section.type, section.content]));

  return {
    title: resume.title,
    personalInfo: {
      fullName: readString(sections.get("personal_info"), "fullName"),
      email: readString(sections.get("personal_info"), "email"),
      phone: readString(sections.get("personal_info"), "phone"),
      location: readString(sections.get("personal_info"), "location"),
      website: readString(sections.get("personal_info"), "website")
    },
    summary: readString(sections.get("summary"), "text"),
    experience: readArray(sections.get("experience"), "items", emptyExperienceItem),
    education: readArray(sections.get("education"), "items", emptyEducationItem),
    skills: readArray(sections.get("skills"), "items", emptySkillItem)
  };
}

export function buildResumePayload(form: ResumeFormState, resume: Resume): ResumePayload {
  const ids = new Map(resume.sections.map((section) => [section.type, section.id]));

  return {
    title: form.title.trim() || "Untitled Resume",
    sections: [
      {
        id: ids.get("personal_info"),
        type: "personal_info",
        content: form.personalInfo
      },
      {
        id: ids.get("summary"),
        type: "summary",
        content: { text: form.summary }
      },
      {
        id: ids.get("experience"),
        type: "experience",
        content: { items: form.experience }
      },
      {
        id: ids.get("education"),
        type: "education",
        content: { items: form.education }
      },
      {
        id: ids.get("skills"),
        type: "skills",
        content: { items: form.skills.filter((item) => item.name.trim().length > 0) }
      }
    ]
  };
}

function readString(content: Record<string, unknown> | undefined, key: string) {
  return typeof content?.[key] === "string" ? (content[key] as string) : "";
}

function readArray<T>(
  content: Record<string, unknown> | undefined,
  key: string,
  factory: () => T
): T[] {
  const value = content?.[key];
  if (!Array.isArray(value) || value.length === 0) {
    return [factory()];
  }

  return value.map((item) => ({ ...factory(), ...(isRecord(item) ? item : {}) }));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
