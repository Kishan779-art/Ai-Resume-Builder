import type { ResumeFormState } from "@/lib/resume-builder";

export type ResumeAnalysis = {
  ats_score: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  missing_keywords: string[];
};

export function buildResumeAnalysisPayload(form: ResumeFormState) {
  return {
    title: form.title,
    personal_info: form.personalInfo,
    summary: form.summary,
    experience: form.experience,
    education: form.education,
    skills: form.skills
  };
}
