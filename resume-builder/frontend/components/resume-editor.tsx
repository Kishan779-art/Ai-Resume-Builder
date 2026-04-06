"use client";

import type { Dispatch, SetStateAction } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { BarChart3, Download, Sparkles, WandSparkles } from "lucide-react";
import { ResumeAnalysisPanel } from "@/components/resume-analysis-panel";
import { ResumePreview } from "@/components/resume-preview";
import {
  BulletEditor,
  CollectionSection,
  EmptyEditor,
  EntryCard,
  ErrorBanner,
  Field,
  SaveIndicator,
  SectionCard
} from "@/components/resume-editor-primitives";
import { ResumeSidebar } from "@/components/resume-sidebar";
import { useResumeStore } from "@/components/resume-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  buildResumeFormState,
  buildResumePayload,
  emptyEducationItem,
  emptyExperienceItem,
  emptySkillItem,
  type ResumeFormState
} from "@/lib/resume-builder";
import { buildResumeAnalysisPayload, type ResumeAnalysis } from "@/lib/resume-analysis";

const AUTO_SAVE_DELAY = 700;

export function ResumeEditor() {
  const {
    resumes,
    activeResume,
    saving,
    error,
    selectResume,
    createResume,
    updateResume,
    deleteResume,
    duplicateResume
  } = useResumeStore();
  const [form, setForm] = useState<ResumeFormState | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "dirty" | "saving" | "saved">("idle");
  const [localError, setLocalError] = useState<string | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [improvingExperienceIndex, setImprovingExperienceIndex] = useState<number | null>(null);
  const [generatingSummary, setGeneratingSummary] = useState(false);
  const [analyzingResume, setAnalyzingResume] = useState(false);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const hydratedResumeIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!activeResume) {
      setForm(null);
      hydratedResumeIdRef.current = null;
      setSaveState("idle");
      return;
    }

    setForm(buildResumeFormState(activeResume));
    hydratedResumeIdRef.current = activeResume.id;
    setSaveState("idle");
    setLocalError(null);
    setAnalysis(null);
  }, [activeResume]);

  useEffect(() => {
    if (!form || !activeResume || hydratedResumeIdRef.current !== activeResume.id) {
      return;
    }

    const nextPayload = JSON.stringify(buildResumePayload(form, activeResume));
    const currentPayload = JSON.stringify(
      buildResumePayload(buildResumeFormState(activeResume), activeResume)
    );

    if (nextPayload === currentPayload) {
      return;
    }

    setSaveState("dirty");
    const timeout = window.setTimeout(async () => {
      try {
        setSaveState("saving");
        setLocalError(null);
        await updateResume(buildResumePayload(form, activeResume));
        setSaveState("saved");
      } catch {
        setSaveState("dirty");
        setLocalError("Auto-save hit a problem. Your changes are still in the form.");
      }
    }, AUTO_SAVE_DELAY);

    return () => window.clearTimeout(timeout);
  }, [form, activeResume, updateResume]);

  const saveLabel = useMemo(() => {
    if (saving || saveState === "saving") {
      return "Saving changes";
    }
    if (saveState === "saved") {
      return "All changes saved";
    }
    if (saveState === "dirty") {
      return "Unsaved changes";
    }
    return "Ready";
  }, [saveState, saving]);

  async function handleDownloadPdf() {
    if (!form) {
      return;
    }

    setExportingPdf(true);
    setLocalError(null);

    try {
      const response = await fetch("/api/export/pdf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          form,
          fileName: form.title
        })
      });

      if (!response.ok) {
        throw new Error("PDF generation failed.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${slugifyFileName(form.title || "resume")}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      setLocalError("PDF export failed. Please try again.");
    } finally {
      setExportingPdf(false);
    }
  }

  async function handleImproveExperience(index: number) {
    if (!form) {
      return;
    }

    const experience = form.experience[index];
    const jobTitle = experience.role.trim() || "Professional Experience";
    const description = buildExperiencePrompt(experience);

    if (description.trim().length < 20) {
      setLocalError("Add a bit more experience context before using AI improvement.");
      return;
    }

    setImprovingExperienceIndex(index);
    setLocalError(null);

    try {
      const response = await fetch("/api/ai/generate-bullets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          job_title: jobTitle,
          description
        })
      });

      const payload = (await response.json()) as { bullets?: string[]; detail?: string };
      if (!response.ok || !payload.bullets) {
        throw new Error(payload.detail || "AI generation failed.");
      }

      updateListItem(setForm, "experience", index, {
        bullets: payload.bullets
      });
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : "AI generation failed. Please try again.");
    } finally {
      setImprovingExperienceIndex(null);
    }
  }

  async function handleGenerateSummary() {
    if (!form) {
      return;
    }

    const experience = buildSummaryExperiencePrompt(form);
    const skills = form.skills
      .map((item) => item.name.trim())
      .filter(Boolean)
      .join(", ");

    if (experience.trim().length < 20) {
      setLocalError("Add some experience details before generating a summary.");
      return;
    }

    if (skills.trim().length < 2) {
      setLocalError("Add a few skills before generating a summary.");
      return;
    }

    setGeneratingSummary(true);
    setLocalError(null);

    try {
      const response = await fetch("/api/ai/generate-summary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          experience,
          skills
        })
      });

      const payload = (await response.json()) as { summary?: string; detail?: string };
      if (!response.ok || !payload.summary) {
        throw new Error(payload.detail || "Summary generation failed.");
      }

      updateForm(setForm, (draft) => ({
        ...draft,
        summary: payload.summary ?? draft.summary
      }));
    } catch (error) {
      setLocalError(
        error instanceof Error ? error.message : "Summary generation failed. Please try again."
      );
    } finally {
      setGeneratingSummary(false);
    }
  }

  async function handleAnalyzeResume() {
    if (!form) {
      return;
    }

    setAnalyzingResume(true);
    setLocalError(null);

    try {
      const response = await fetch("/api/ai/analyze-resume", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          resume: buildResumeAnalysisPayload(form)
        })
      });

      const payload = (await response.json()) as ResumeAnalysis & { detail?: string };
      if (!response.ok) {
        throw new Error(payload.detail || "Resume analysis failed.");
      }

      setAnalysis(payload);
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : "Resume analysis failed. Please try again.");
    } finally {
      setAnalyzingResume(false);
    }
  }

  return (
    <section className="mt-10 grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
      <ResumeSidebar
        resumes={resumes}
        activeResumeId={activeResume?.id ?? null}
        onSelect={selectResume}
        onCreate={createResume}
        onDuplicate={duplicateResume}
        onDelete={deleteResume}
        saving={saving}
      />

      <div className="grid gap-6 2xl:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
        <Card className="border-white/70 bg-white/88 shadow-[0_24px_90px_rgba(15,23,42,0.08)] backdrop-blur">
          <CardHeader className="border-b border-slate-100 pb-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-sky-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  Builder
                </div>
                <CardTitle className="text-xl sm:text-2xl">Resume editor</CardTitle>
                <p className="max-w-2xl text-sm text-muted-foreground">
                  Edit structured resume data with a fast form workflow. Changes auto-save and the preview updates live.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <SaveIndicator state={saveState} label={saveLabel} saving={saving} />
                {form ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void handleDownloadPdf()}
                    disabled={exportingPdf}
                  >
                    {exportingPdf ? <Download className="mr-2 h-4 w-4 animate-pulse" /> : <Download className="mr-2 h-4 w-4" />}
                    {exportingPdf ? "Generating PDF" : "Download PDF"}
                  </Button>
                ) : null}
                {form ? (
                  <Button type="button" variant="outline" onClick={() => void handleAnalyzeResume()} disabled={analyzingResume}>
                    <BarChart3 className={`mr-2 h-4 w-4 ${analyzingResume ? "animate-pulse" : ""}`} />
                    {analyzingResume ? "Analyzing..." : "Analyze Resume"}
                  </Button>
                ) : null}
                {activeResume ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="border-red-100 text-red-700 hover:bg-red-50"
                    onClick={() => void deleteResume(activeResume.id)}
                    disabled={saving}
                  >
                    Delete
                  </Button>
                ) : null}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6 p-4 sm:p-6">
            {!activeResume || !form ? (
              <EmptyEditor onCreate={createResume} />
            ) : (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="Resume title">
                    <Input
                      value={form.title}
                      onChange={(event) => updateForm(setForm, (draft) => ({ ...draft, title: event.target.value }))}
                      placeholder="Senior Product Designer Resume"
                    />
                  </Field>
                </div>

                <SectionCard title="Personal Info" description="Your header details and contact info.">
                  <div className="grid gap-4 md:grid-cols-2">
                    <Field label="Full name">
                      <Input value={form.personalInfo.fullName} onChange={(event) => patchPersonal(setForm, "fullName", event.target.value)} placeholder="Ava Martinez" />
                    </Field>
                    <Field label="Email">
                      <Input type="email" value={form.personalInfo.email} onChange={(event) => patchPersonal(setForm, "email", event.target.value)} placeholder="ava@example.com" />
                    </Field>
                    <Field label="Phone">
                      <Input value={form.personalInfo.phone} onChange={(event) => patchPersonal(setForm, "phone", event.target.value)} placeholder="+1 (555) 123-4567" />
                    </Field>
                    <Field label="Location">
                      <Input value={form.personalInfo.location} onChange={(event) => patchPersonal(setForm, "location", event.target.value)} placeholder="San Francisco, CA" />
                    </Field>
                    <Field label="Website or LinkedIn" className="md:col-span-2">
                      <Input value={form.personalInfo.website} onChange={(event) => patchPersonal(setForm, "website", event.target.value)} placeholder="linkedin.com/in/ava" />
                    </Field>
                  </div>
                </SectionCard>

                <SectionCard title="Summary" description="A concise introduction tailored to the role you want.">
                  <Field label="Professional summary">
                    <div className="mb-3 flex justify-end">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => void handleGenerateSummary()}
                        disabled={generatingSummary}
                      >
                        <WandSparkles
                          className={`mr-2 h-4 w-4 ${generatingSummary ? "animate-pulse" : ""}`}
                        />
                        {generatingSummary ? "Generating..." : "Generate Summary"}
                      </Button>
                    </div>
                    <Textarea value={form.summary} onChange={(event) => updateForm(setForm, (draft) => ({ ...draft, summary: event.target.value }))} placeholder="Product designer with 8+ years building high-conversion B2B SaaS experiences..." className="min-h-32" />
                  </Field>
                </SectionCard>

                <CollectionSection title="Experience" description="Add roles, dates, and outcomes. Use one bullet per measurable achievement." addLabel="Add experience" onAdd={() => updateForm(setForm, (draft) => ({ ...draft, experience: [...draft.experience, emptyExperienceItem()] }))}>
                  {form.experience.map((item, index) => (
                    <EntryCard key={`experience-${index}`} title={item.role || item.company || `Experience ${index + 1}`} onRemove={() => removeOrReset(setForm, "experience", index, emptyExperienceItem())}>
                      <div className="grid gap-4 md:grid-cols-2">
                        <Field label="Role"><Input value={item.role} onChange={(event) => updateListItem(setForm, "experience", index, { role: event.target.value })} placeholder="Senior Product Designer" /></Field>
                        <Field label="Company"><Input value={item.company} onChange={(event) => updateListItem(setForm, "experience", index, { company: event.target.value })} placeholder="Northstar Labs" /></Field>
                        <Field label="Start date"><Input value={item.startDate} onChange={(event) => updateListItem(setForm, "experience", index, { startDate: event.target.value })} placeholder="Jan 2021" /></Field>
                        <Field label="End date"><Input value={item.endDate} onChange={(event) => updateListItem(setForm, "experience", index, { endDate: event.target.value })} placeholder="Present" /></Field>
                        <Field label="Location" className="md:col-span-2"><Input value={item.location} onChange={(event) => updateListItem(setForm, "experience", index, { location: event.target.value })} placeholder="Remote" /></Field>
                        <Field label="Achievements" className="md:col-span-2">
                          <div className="mb-3 flex justify-end">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => void handleImproveExperience(index)}
                              disabled={improvingExperienceIndex === index}
                            >
                              <WandSparkles className={`mr-2 h-4 w-4 ${improvingExperienceIndex === index ? "animate-pulse" : ""}`} />
                              {improvingExperienceIndex === index ? "Improving..." : "Improve with AI"}
                            </Button>
                          </div>
                          <BulletEditor items={item.bullets} onChange={(bullets) => updateListItem(setForm, "experience", index, { bullets })} addLabel="Add bullet" />
                        </Field>
                      </div>
                    </EntryCard>
                  ))}
                </CollectionSection>

                <CollectionSection title="Education" description="Degrees, institutions, and any highlights worth surfacing." addLabel="Add education" onAdd={() => updateForm(setForm, (draft) => ({ ...draft, education: [...draft.education, emptyEducationItem()] }))}>
                  {form.education.map((item, index) => (
                    <EntryCard key={`education-${index}`} title={item.degree || item.school || `Education ${index + 1}`} onRemove={() => removeOrReset(setForm, "education", index, emptyEducationItem())}>
                      <div className="grid gap-4 md:grid-cols-2">
                        <Field label="Degree"><Input value={item.degree} onChange={(event) => updateListItem(setForm, "education", index, { degree: event.target.value })} placeholder="B.S. Computer Science" /></Field>
                        <Field label="School"><Input value={item.school} onChange={(event) => updateListItem(setForm, "education", index, { school: event.target.value })} placeholder="University of Washington" /></Field>
                        <Field label="Start date"><Input value={item.startDate} onChange={(event) => updateListItem(setForm, "education", index, { startDate: event.target.value })} placeholder="2016" /></Field>
                        <Field label="End date"><Input value={item.endDate} onChange={(event) => updateListItem(setForm, "education", index, { endDate: event.target.value })} placeholder="2020" /></Field>
                        <Field label="Location" className="md:col-span-2"><Input value={item.location} onChange={(event) => updateListItem(setForm, "education", index, { location: event.target.value })} placeholder="Seattle, WA" /></Field>
                        <Field label="Highlights" className="md:col-span-2"><BulletEditor items={item.highlights} onChange={(highlights) => updateListItem(setForm, "education", index, { highlights })} addLabel="Add highlight" /></Field>
                      </div>
                    </EntryCard>
                  ))}
                </CollectionSection>

                <CollectionSection title="Skills" description="Keep this focused on the capabilities you want recruiters to notice quickly." addLabel="Add skill" onAdd={() => updateForm(setForm, (draft) => ({ ...draft, skills: [...draft.skills, emptySkillItem()] }))}>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {form.skills.map((item, index) => (
                      <div key={`skill-${index}`} className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
                        <Input value={item.name} onChange={(event) => updateListItem(setForm, "skills", index, { name: event.target.value })} placeholder="Design systems" />
                        <Button type="button" variant="outline" onClick={() => removeOrReset(setForm, "skills", index, emptySkillItem())}>Remove</Button>
                      </div>
                    ))}
                  </div>
                </CollectionSection>

                {error ? <ErrorBanner message={error} /> : null}
                {localError ? <ErrorBanner message={localError} /> : null}
              </>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          {form ? <ResumePreview form={form} /> : null}
          <ResumeAnalysisPanel analysis={analysis} loading={analyzingResume} />
        </div>
      </div>
    </section>
  );
}

function updateForm(
  setForm: Dispatch<SetStateAction<ResumeFormState | null>>,
  updater: (draft: ResumeFormState) => ResumeFormState
) {
  setForm((current) => (current ? updater(current) : current));
}

function patchPersonal(
  setForm: Dispatch<SetStateAction<ResumeFormState | null>>,
  key: keyof ResumeFormState["personalInfo"],
  value: string
) {
  updateForm(setForm, (draft) => ({
    ...draft,
    personalInfo: { ...draft.personalInfo, [key]: value }
  }));
}

function updateListItem<
  K extends keyof Pick<ResumeFormState, "experience" | "education" | "skills">
>(
  setForm: Dispatch<SetStateAction<ResumeFormState | null>>,
  key: K,
  index: number,
  patch: Partial<ResumeFormState[K][number]>
) {
  updateForm(setForm, (draft) => ({
    ...draft,
    [key]: draft[key].map((item, itemIndex) =>
      itemIndex === index ? { ...item, ...patch } : item
    )
  }));
}

function removeOrReset<
  K extends keyof Pick<ResumeFormState, "experience" | "education" | "skills">
>(
  setForm: Dispatch<SetStateAction<ResumeFormState | null>>,
  key: K,
  index: number,
  fallback: ResumeFormState[K][number]
) {
  updateForm(setForm, (draft) => ({
    ...draft,
    [key]:
      draft[key].length > 1
        ? draft[key].filter((_, itemIndex) => itemIndex !== index)
        : [fallback]
  }));
}

function slugifyFileName(value: string) {
  return (value.trim() || "resume")
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
    .replace(/\s+/g, "-")
    .toLowerCase();
}

function buildExperiencePrompt(experience: ResumeFormState["experience"][number]) {
  const bulletText = experience.bullets
    .map((bullet) => bullet.trim())
    .filter(Boolean)
    .join("\n- ");

  return [
    `Role: ${experience.role || "Not provided"}`,
    `Company: ${experience.company || "Not provided"}`,
    `Location: ${experience.location || "Not provided"}`,
    `Dates: ${[experience.startDate, experience.endDate].filter(Boolean).join(" - ") || "Not provided"}`,
    bulletText ? `Current achievements:\n- ${bulletText}` : "Current achievements: Not provided"
  ].join("\n");
}

function buildSummaryExperiencePrompt(form: ResumeFormState) {
  const experienceLines = form.experience
    .map((experience) => buildExperiencePrompt(experience))
    .join("\n\n");

  const educationLines = form.education
    .map((education) =>
      [
        `Degree: ${education.degree || "Not provided"}`,
        `School: ${education.school || "Not provided"}`,
        `Location: ${education.location || "Not provided"}`
      ].join("\n")
    )
    .join("\n\n");

  return [experienceLines, educationLines].filter(Boolean).join("\n\n");
}
