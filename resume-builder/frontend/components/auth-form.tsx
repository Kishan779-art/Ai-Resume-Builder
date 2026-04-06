"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import type { Route } from "next";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { frontendApi } from "@/lib/api";
import { validateEmail, validatePassword } from "@/lib/validators";

type Mode = "login" | "signup";

type FormState = {
  email: string;
  password: string;
};

const content = {
  login: {
    title: "Welcome back",
    subtitle: "Sign in to continue building and tailoring resumes.",
    submit: "Log in",
    alternateLabel: "Need an account?",
    alternateHref: "/signup",
    alternateCta: "Create one"
  },
  signup: {
    title: "Create your account",
    subtitle: "Start your AI resume workflow with a secure account.",
    submit: "Sign up",
    alternateLabel: "Already have an account?",
    alternateHref: "/login",
    alternateCta: "Log in"
  }
} as const;

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [form, setForm] = useState<FormState>({ email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const nextPath = useMemo<Route>(() => {
    const requestedPath = searchParams.get("next");
    if (requestedPath && requestedPath.startsWith("/")) {
      return requestedPath as Route;
    }
    return "/dashboard";
  }, [searchParams]);

  const fieldErrors = useMemo(
    () => ({
      email:
        form.email.length > 0 && !validateEmail(form.email)
          ? "Enter a valid email address."
          : "",
      password:
        form.password.length > 0 && !validatePassword(form.password)
          ? "Password must be at least 8 characters."
          : ""
    }),
    [form.email, form.password]
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!validateEmail(form.email) || !validatePassword(form.password)) {
      setError("Please fix the highlighted fields before continuing.");
      return;
    }

    setSubmitting(true);

    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/signup";
      await frontendApi.post(endpoint, form);
      router.replace(nextPath);
      router.refresh();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const message =
          typeof err.response?.data?.detail === "string"
            ? err.response.data.detail
            : "Authentication failed. Please try again.";
        setError(message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const copy = content[mode];

  return (
    <Card className="w-full max-w-md border-white/70 bg-white/85 shadow-2xl shadow-sky-100 backdrop-blur">
      <CardHeader className="space-y-3">
        <CardTitle>{copy.title}</CardTitle>
        <p className="text-sm text-muted-foreground">{copy.subtitle}</p>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="email">
              Email
            </label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              placeholder="you@example.com"
              aria-invalid={Boolean(fieldErrors.email)}
            />
            {fieldErrors.email ? <p className="text-sm text-red-600">{fieldErrors.email}</p> : null}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="password">
              Password
            </label>
            <Input
              id="password"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={form.password}
              onChange={(event) =>
                setForm((current) => ({ ...current, password: event.target.value }))
              }
              placeholder="At least 8 characters"
              aria-invalid={Boolean(fieldErrors.password)}
            />
            {fieldErrors.password ? (
              <p className="text-sm text-red-600">{fieldErrors.password}</p>
            ) : null}
          </div>

          {error ? <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

          <Button className="w-full" type="submit" size="lg" disabled={submitting}>
            {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {copy.submit}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            {copy.alternateLabel}{" "}
            <Link className="font-medium text-primary" href={copy.alternateHref}>
              {copy.alternateCta}
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
