"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type NotificationItem = {
  id: string;
  message: string;
  tone: "success" | "error";
};

export function NotificationCenter({
  items
}: {
  items: NotificationItem[];
}) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className="fixed right-4 top-4 z-50 flex w-[min(360px,calc(100vw-2rem))] flex-col gap-3">
      {items.map((item) => (
        <div
          key={item.id}
          className={cn(
            "flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-lg backdrop-blur",
            item.tone === "success"
              ? "border-emerald-200 bg-white/95 text-emerald-950"
              : "border-red-200 bg-white/95 text-red-950"
          )}
        >
          {item.tone === "success" ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600" />
          ) : (
            <XCircle className="mt-0.5 h-5 w-5 text-red-600" />
          )}
          <p className="text-sm font-medium">{item.message}</p>
        </div>
      ))}
    </div>
  );
}
