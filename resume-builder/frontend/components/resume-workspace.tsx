"use client";

import { Loader2 } from "lucide-react";
import { NotificationCenter } from "@/components/notification-center";
import { ResumeEditor } from "@/components/resume-editor";
import { useResumeStore } from "@/components/resume-provider";

export function ResumeWorkspace() {
  const { loading, notifications } = useResumeStore();

  if (loading) {
    return (
      <div className="flex min-h-[360px] items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading resumes...
        </div>
      </div>
    );
  }

  return (
    <>
      <NotificationCenter items={notifications} />
      <ResumeEditor />
    </>
  );
}
