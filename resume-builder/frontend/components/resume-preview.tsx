"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResumeDocument } from "@/components/resume-document";
import type { ResumeFormState } from "@/lib/resume-builder";

export function ResumePreview({ form }: { form: ResumeFormState }) {
  return (
    <Card className="overflow-hidden border-white/70 bg-white/90 shadow-[0_24px_80px_rgba(14,165,233,0.12)] backdrop-blur">
      <CardHeader className="border-b bg-[linear-gradient(135deg,rgba(14,165,233,0.08),rgba(255,255,255,0.9))]">
        <CardTitle className="text-xl">Live preview</CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto p-0">
        <div className="min-w-[794px]">
          <ResumeDocument form={form} />
        </div>
      </CardContent>
    </Card>
  );
}
