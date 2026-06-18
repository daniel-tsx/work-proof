import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  FileText,
  PenLine,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import { ProductPreview } from "@/components/marketing/product-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const PROBLEMS = [
  {
    title: "Impact gets scattered",
    body: "Your work lives across tasks, docs, messages, and meetings. None of it adds up on its own.",
  },
  {
    title: "You forget your wins",
    body: "Small wins, cross-team help, and quiet fixes fade fast — exactly the things worth remembering.",
  },
  {
    title: "Review season is stressful",
    body: "Reconstructing six months of impact the night before a review rarely does it justice.",
  },
  {
    title: "Invisible work stays invisible",
    body: "Mentoring, unblocking, and process fixes seldom show up anywhere — until you write them down.",
  },
];

const STEPS = [
  {
    icon: PenLine,
    title: "Capture in seconds",
    body: "Paste a note, Slack message, or PR — AI drafts a structured win you can tweak.",
  },
  {
    icon: Sparkles,
    title: "Strengthen with AI",
    body: "Grounded suggestions sharpen your wording and flag what's missing — nothing invented.",
  },
  {
    icon: TrendingUp,
    title: "See your patterns",
    body: "Track impact by category, skill, and cadence as your evidence builds up.",
  },
  {
    icon: FileText,
    title: "Make your case",
    body: "Generate review drafts, promotion-readiness reports, and resume bullets — export to PDF.",
  },
];

const USE_CASES = [
  "Performance review",
  "Promotion readiness",
  "Raise discussion",
  "Resume update",
  "1:1 preparation",
  "Portfolio & case-study notes",
  "Weekly / monthly update",
];

export default function LandingPage() {
  return (
    <>
      {/* Hero */}
      <section className="border-b">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-8 lg:py-24 lg:px-8">
          <div className="flex flex-col gap-6">
            <Badge variant="secondary" className="w-fit gap-1.5">
              <Sparkles className="size-3.5" />
              Your private career memory
            </Badge>
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Remember your work when it matters.
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground text-pretty">
              WorkProof helps you capture wins in seconds, strengthen them with
              AI, see your impact over time, and turn them into review drafts,
              promotion cases, and resume bullets.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button size="lg" render={<Link href="/signup" />}>
                Start tracking wins
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button size="lg" variant="outline" render={<Link href="/example" />}>
                View example brag doc
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Private by default. No integrations required to get value on day
              one.
            </p>
          </div>
          <ProductPreview />
        </div>
      </section>

      {/* Problem */}
      <section className="border-b bg-muted/40">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight text-balance">
              Good self-advocacy needs evidence, not last-minute memory
            </h2>
            <p className="mt-3 text-muted-foreground">
              Most people do far more valuable work than they can recall under
              pressure. WorkProof makes sure the proof is already there.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PROBLEMS.map((p) => (
              <div
                key={p.title}
                className="rounded-xl border bg-background p-5"
              >
                <h3 className="font-medium">{p.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-b">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight">
              How it works
            </h2>
            <p className="mt-3 text-muted-foreground">
              A calm, repeatable habit — not another thing to dread.
            </p>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <div key={step.title} className="flex flex-col gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <step.icon className="size-5" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-medium text-muted-foreground tabular-nums">
                    0{i + 1}
                  </span>
                  <h3 className="font-medium">{step.title}</h3>
                </div>
                <p className="text-sm text-muted-foreground">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use cases */}
      <section className="border-b bg-muted/40">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <h2 className="text-3xl font-semibold tracking-tight">
                One record, many moments
              </h2>
              <p className="mt-3 text-muted-foreground">
                The wins you capture are ready whenever you need to make your
                case.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {USE_CASES.map((use) => (
                <Badge
                  key={use}
                  variant="outline"
                  className="bg-background px-3 py-1.5 text-sm"
                >
                  {use}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section>
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-6 rounded-2xl border bg-card px-6 py-14 text-center">
            <CalendarClock className="size-8 text-primary" />
            <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance">
              Be ready for review season — capture your wins before you forget
              them.
            </h2>
            <p className="max-w-xl text-muted-foreground">
              Start a private record of your impact today. It takes a minute,
              and your future self will thank you.
            </p>
            <Button size="lg" render={<Link href="/signup" />}>
              Start tracking wins
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
