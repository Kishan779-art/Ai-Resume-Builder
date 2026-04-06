import Link from "next/link";
import { ArrowRight, FileText, ShieldCheck, WandSparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    title: "AI-assisted drafting",
    description: "Prepare for OpenAI-powered resume generation, rewriting, and tailoring.",
    icon: WandSparkles
  },
  {
    title: "Secure architecture",
    description: "FastAPI, JWT auth foundations, and PostgreSQL-backed persistence.",
    icon: ShieldCheck
  },
  {
    title: "Modern workflow",
    description: "Monorepo setup with Next.js App Router and clean backend modules.",
    icon: FileText
  }
];

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <section className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-20 lg:flex-row lg:items-center">
        <div className="flex-1 space-y-6">
          <span className="inline-flex rounded-full bg-accent px-3 py-1 text-sm font-medium text-accent-foreground">
            Production-ready starter
          </span>
          <div className="space-y-4">
            <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-6xl">
              Launch an AI Resume Builder SaaS with a clean full-stack foundation.
            </h1>
            <p className="max-w-2xl text-lg text-muted-foreground">
              This starter ships with a modern frontend, a modular FastAPI backend,
              database wiring, auth scaffolding, and room for future AI features.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/signup">
                Create account
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/login">Log in</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <a href="http://localhost:8000/docs" target="_blank" rel="noreferrer">
                API docs
              </a>
            </Button>
          </div>
        </div>
        <Card className="flex-1 border-white/50 bg-white/80 shadow-2xl shadow-sky-100 backdrop-blur">
          <CardHeader>
            <CardTitle>What’s included</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="rounded-2xl border bg-white p-4">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="font-semibold">{feature.title}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{feature.description}</p>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
