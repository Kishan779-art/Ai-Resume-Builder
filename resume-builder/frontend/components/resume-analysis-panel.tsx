"use client";

import type { ComponentType } from "react";
import { AlertTriangle, CheckCircle2, Gauge, SearchCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ResumeAnalysis } from "@/lib/resume-analysis";

export function ResumeAnalysisPanel({
  analysis,
  loading
}: {
  analysis: ResumeAnalysis | null;
  loading: boolean;
}) {
  if (loading) {
    return (
      <Card className="border-white/70 bg-white/90 shadow-[0_24px_80px_rgba(14,165,233,0.12)] backdrop-blur">
        <CardHeader>
          <CardTitle className="text-xl">AI analysis</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Reviewing resume structure, ATS readiness, and keyword coverage...
        </CardContent>
      </Card>
    );
  }

  if (!analysis) {
    return (
      <Card className="border-white/70 bg-white/90 shadow-[0_24px_80px_rgba(14,165,233,0.12)] backdrop-blur">
        <CardHeader>
          <CardTitle className="text-xl">AI analysis</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Run an analysis to get an ATS score, keyword gaps, and focused improvement ideas.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-white/70 bg-white/90 shadow-[0_24px_80px_rgba(14,165,233,0.12)] backdrop-blur">
      <CardHeader className="border-b bg-[linear-gradient(135deg,rgba(14,165,233,0.08),rgba(255,255,255,0.9))]">
        <CardTitle className="text-xl">AI analysis</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 p-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
              <Gauge className="h-4 w-4 text-sky-600" />
              ATS score
            </div>
            <span className="text-2xl font-semibold text-slate-900">{analysis.ats_score}/100</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,#0ea5e9,#38bdf8)] transition-all"
              style={{ width: `${analysis.ats_score}%` }}
            />
          </div>
        </div>

        <AnalysisBlock title="Strengths" icon={CheckCircle2} tone="emerald" items={analysis.strengths} />
        <AnalysisBlock title="Weaknesses" icon={AlertTriangle} tone="amber" items={analysis.weaknesses} />
        <AnalysisBlock title="Suggestions" icon={SearchCheck} tone="sky" items={analysis.suggestions} />

        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">
            Missing Keywords
          </h3>
          <div className="flex flex-wrap gap-2">
            {analysis.missing_keywords.length > 0 ? (
              analysis.missing_keywords.map((keyword) => (
                <span
                  key={keyword}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm text-slate-700"
                >
                  {keyword}
                </span>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No major keyword gaps detected.</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function AnalysisBlock({
  title,
  icon: Icon,
  tone,
  items
}: {
  title: string;
  icon: ComponentType<{ className?: string }>;
  tone: "emerald" | "amber" | "sky";
  items: string[];
}) {
  const toneClass =
    tone === "emerald"
      ? "text-emerald-600"
      : tone === "amber"
        ? "text-amber-600"
        : "text-sky-600";

  return (
    <div className="space-y-3">
      <div className={`inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.25em] ${toneClass}`}>
        <Icon className="h-4 w-4" />
        {title}
      </div>
      <ul className="space-y-2 text-sm text-slate-700">
        {items.map((item, index) => (
          <li key={index} className="rounded-2xl border border-slate-100 bg-slate-50/80 px-4 py-3">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
