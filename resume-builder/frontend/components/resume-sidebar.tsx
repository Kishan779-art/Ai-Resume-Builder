"use client";

import { useMemo, useState } from "react";
import { Copy, FileText, MoreHorizontal, PencilLine, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ResumeListItem } from "@/lib/resume-types";
import { cn } from "@/lib/utils";

export function ResumeSidebar({
  resumes,
  activeResumeId,
  onSelect,
  onCreate,
  onDuplicate,
  onDelete,
  saving
}: {
  resumes: ResumeListItem[];
  activeResumeId: string | null;
  onSelect: (resumeId: string) => Promise<void>;
  onCreate: () => Promise<void>;
  onDuplicate: (resumeId: string) => Promise<void>;
  onDelete: (resumeId: string) => Promise<void>;
  saving: boolean;
}) {
  const [creating, setCreating] = useState(false);
  const [pendingAction, setPendingAction] = useState<{
    resumeId: string;
    action: "open" | "duplicate" | "delete";
  } | null>(null);

  const sortedResumes = useMemo(
    () =>
      [...resumes].sort(
        (left, right) =>
          new Date(right.updated_at).getTime() - new Date(left.updated_at).getTime()
      ),
    [resumes]
  );

  const mostRecentUpdate = sortedResumes[0]?.updated_at;

  async function runAction(
    resumeId: string,
    action: "open" | "duplicate" | "delete",
    callback: (targetId: string) => Promise<void>
  ) {
    setPendingAction({ resumeId, action });
    try {
      await callback(resumeId);
    } finally {
      setPendingAction((current) =>
        current?.resumeId === resumeId && current.action === action ? null : current
      );
    }
  }

  async function handleCreate() {
    setCreating(true);
    try {
      await onCreate();
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-5 xl:sticky xl:top-6 xl:self-start">
      <Card className="overflow-hidden border-white/70 bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.18),transparent_38%),linear-gradient(180deg,rgba(255,255,255,0.98),rgba(248,250,252,0.96))] shadow-[0_24px_90px_rgba(15,23,42,0.08)] backdrop-blur">
        <CardHeader className="border-b border-slate-100/80">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-700">
                Library
              </p>
              <CardTitle className="mt-3 text-2xl">Your resumes</CardTitle>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                Keep tailored versions for each application and jump back into editing in one click.
              </p>
            </div>
            <div className="rounded-2xl border border-white/70 bg-white/80 p-3 text-sky-700 shadow-sm">
              <FileText className="h-5 w-5" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5 p-5">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            <div className="rounded-[24px] border border-white/80 bg-white/75 p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
                Total resumes
              </p>
              <p className="mt-3 text-3xl font-semibold text-slate-950">{resumes.length}</p>
              <p className="mt-1 text-sm text-slate-500">Drafts and tailored application versions</p>
            </div>
            <div className="rounded-[24px] border border-white/80 bg-white/75 p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
                Latest activity
              </p>
              <p className="mt-3 text-base font-semibold text-slate-950">
                {mostRecentUpdate ? formatRelativeUpdate(mostRecentUpdate) : "No activity yet"}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {mostRecentUpdate
                  ? `Updated ${formatTimestamp(mostRecentUpdate)}`
                  : "Create your first resume to get started"}
              </p>
            </div>
          </div>

          <Button
            type="button"
            size="lg"
            className="w-full"
            onClick={() => void handleCreate()}
            disabled={saving || creating}
          >
            <Plus className="mr-2 h-4 w-4" />
            {creating ? "Creating..." : "Create new resume"}
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
        {sortedResumes.length === 0 ? (
          <Card className="border-dashed border-slate-200 bg-white/75 shadow-sm">
            <CardContent className="p-6">
              <div className="rounded-[24px] border border-dashed border-slate-200 bg-slate-50/90 p-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
                  <MoreHorizontal className="h-5 w-5 text-slate-500" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">No resumes yet</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Start with a fresh draft and build tailored versions from there.
                </p>
                <Button
                  type="button"
                  className="mt-5"
                  onClick={() => void handleCreate()}
                  disabled={saving || creating}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create your first resume
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {sortedResumes.map((resume) => {
          const isActive = activeResumeId === resume.id;
          const isOpening =
            pendingAction?.resumeId === resume.id && pendingAction.action === "open";
          const isDuplicating =
            pendingAction?.resumeId === resume.id && pendingAction.action === "duplicate";
          const isDeleting =
            pendingAction?.resumeId === resume.id && pendingAction.action === "delete";

          return (
            <Card
              key={resume.id}
              className={cn(
                "overflow-hidden border-white/80 bg-white/88 shadow-[0_18px_60px_rgba(15,23,42,0.06)] transition-all",
                isActive
                  ? "border-sky-200/90 ring-1 ring-sky-100"
                  : "hover:-translate-y-0.5 hover:border-slate-200"
              )}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-3">
                    <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">
                      {isActive ? "Active draft" : "Resume"}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-slate-950">{resume.title}</h3>
                      <p className="mt-2 text-sm text-slate-500">
                        Updated {formatRelativeUpdate(resume.updated_at)}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-100 bg-slate-50/80 px-3 py-2 text-right">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">
                      Created
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-700">
                      {formatDateOnly(resume.created_at)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    onClick={() => void runAction(resume.id, "open", onSelect)}
                    disabled={isOpening || isDuplicating || isDeleting}
                  >
                    <PencilLine className="mr-2 h-4 w-4" />
                    {isOpening ? "Opening..." : isActive ? "Continue editing" : "Open"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void runAction(resume.id, "duplicate", onDuplicate)}
                    disabled={isOpening || isDuplicating || isDeleting}
                  >
                    <Copy className="mr-2 h-4 w-4" />
                    {isDuplicating ? "Duplicating..." : "Duplicate"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void runAction(resume.id, "delete", onDelete)}
                    disabled={isOpening || isDuplicating || isDeleting}
                    className="border-red-100 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    {isDeleting ? "Deleting..." : "Delete"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function formatTimestamp(value: string) {
  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

function formatDateOnly(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function formatRelativeUpdate(value: string) {
  const timestamp = new Date(value).getTime();
  const deltaMinutes = Math.max(1, Math.round((Date.now() - timestamp) / 60000));

  if (deltaMinutes < 60) {
    return `${deltaMinutes}m ago`;
  }

  const deltaHours = Math.round(deltaMinutes / 60);
  if (deltaHours < 24) {
    return `${deltaHours}h ago`;
  }

  const deltaDays = Math.round(deltaHours / 24);
  if (deltaDays < 7) {
    return `${deltaDays}d ago`;
  }

  return formatDateOnly(value);
}
