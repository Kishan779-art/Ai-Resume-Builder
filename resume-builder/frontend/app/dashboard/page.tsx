"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Loader2 } from "lucide-react";
import { LogoutButton } from "@/components/logout-button";
import { ResumeProvider } from "@/components/resume-provider";
import { ResumeWorkspace } from "@/components/resume-workspace";
import { frontendApi } from "@/lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      try {
        const response = await frontendApi.get("/auth/me");
        setUser(response.data);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          router.replace("/login");
          return;
        }

        router.replace("/login");
      } finally {
        setLoading(false);
      }
    }

    void loadUser();
  }, [router]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[linear-gradient(180deg,#f8fbff_0%,#ffffff_40%,#f8fafc_100%)]">
        <div className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-6">
          <div className="flex items-center gap-3 rounded-full border border-white/80 bg-white/85 px-5 py-3 text-muted-foreground shadow-lg backdrop-blur">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading your workspace...
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.14),transparent_28%),radial-gradient(circle_at_top_right,rgba(15,23,42,0.08),transparent_24%),linear-gradient(180deg,#f8fbff_0%,#ffffff_42%,#f8fafc_100%)]">
      <div className="mx-auto max-w-7xl px-6 py-10 sm:py-14">
        <div className="overflow-hidden rounded-[36px] border border-white/70 bg-white/70 shadow-[0_30px_120px_rgba(15,23,42,0.08)] backdrop-blur">
          <div className="border-b border-slate-100/80 px-6 py-8 sm:px-8 lg:px-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-4">
                <div className="inline-flex items-center rounded-full border border-sky-100 bg-sky-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.32em] text-sky-700">
                  Dashboard
                </div>
                <div className="space-y-3">
                  <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                    Resume workspace
                  </h1>
                  <p className="max-w-3xl text-base leading-7 text-slate-600">
                    Manage every version of your resume in one place, iterate quickly with AI,
                    and keep a polished application pipeline ready to send.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 text-sm text-slate-500">
                  <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5">
                    Signed in as <span className="font-medium text-slate-900">{user.email}</span>
                  </span>
                  <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5">
                    Private workspace
                  </span>
                  <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5">
                    Auto-save enabled
                  </span>
                </div>
              </div>
              <div className="flex justify-start lg:justify-end">
                <LogoutButton />
              </div>
            </div>
          </div>
          <div className="px-6 py-8 sm:px-8 lg:px-10">
            <ResumeProvider>
              <ResumeWorkspace />
            </ResumeProvider>
          </div>
        </div>
      </div>
    </main>
  );
}
