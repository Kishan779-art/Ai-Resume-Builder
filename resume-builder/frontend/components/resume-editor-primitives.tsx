"use client";

import type { ReactNode } from "react";
import { CheckCircle2, Clock3, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function Field({
  label,
  children,
  className
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-2 block text-sm font-medium text-slate-700">{label}</label>
      {children}
    </div>
  );
}

export function SectionCard({
  title,
  description,
  children
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[28px] border border-slate-200 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(248,250,252,0.92))] p-5 shadow-sm">
      <div className="mb-5 space-y-1">
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

export function CollectionSection({
  title,
  description,
  addLabel,
  onAdd,
  children
}: {
  title: string;
  description: string;
  addLabel: string;
  onAdd: () => void;
  children: ReactNode;
}) {
  return (
    <SectionCard title={title} description={description}>
      <div className="space-y-4">{children}</div>
      <Button type="button" variant="outline" className="mt-4" onClick={onAdd}>
        <Plus className="mr-2 h-4 w-4" />
        {addLabel}
      </Button>
    </SectionCard>
  );
}

export function EntryCard({
  title,
  onRemove,
  children
}: {
  title: string;
  onRemove: () => void;
  children: ReactNode;
}) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="font-medium text-slate-900">{title}</h3>
        <Button type="button" variant="outline" onClick={onRemove}>
          <Trash2 className="mr-2 h-4 w-4" />
          Remove
        </Button>
      </div>
      {children}
    </div>
  );
}

export function BulletEditor({
  items,
  onChange,
  addLabel
}: {
  items: string[];
  onChange: (items: string[]) => void;
  addLabel: string;
}) {
  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div key={index} className="flex gap-2">
          <Textarea
            value={item}
            onChange={(event) =>
              onChange(items.map((current, itemIndex) => (itemIndex === index ? event.target.value : current)))
            }
            placeholder="Describe a result, achievement, or responsibility"
            className="min-h-24"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              onChange(items.length > 1 ? items.filter((_, itemIndex) => itemIndex !== index) : [""])
            }
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" onClick={() => onChange([...items, ""])}>
        <Plus className="mr-2 h-4 w-4" />
        {addLabel}
      </Button>
    </div>
  );
}

export function SaveIndicator({
  state,
  label,
  saving
}: {
  state: "idle" | "dirty" | "saving" | "saved";
  label: string;
  saving: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
      {saving || state === "saving" ? (
        <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
      ) : state === "saved" ? (
        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
      ) : (
        <Clock3 className="h-4 w-4 text-amber-600" />
      )}
      <span>{label}</span>
    </div>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p>;
}

export function EmptyEditor({ onCreate }: { onCreate: () => Promise<void> }) {
  return (
    <div className="rounded-[28px] border border-dashed border-slate-200 bg-slate-50/80 p-10 text-center">
      <h2 className="text-xl font-semibold text-slate-900">Start a new resume</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Create a resume to unlock the editor and live preview.
      </p>
      <Button type="button" className="mt-5" onClick={() => void onCreate()}>
        <Plus className="mr-2 h-4 w-4" />
        Create resume
      </Button>
    </div>
  );
}
