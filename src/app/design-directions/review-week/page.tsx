import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, GitPullRequest, MessageSquare, StickyNote } from "lucide-react";

import { Seal } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";
import { FREE_AI_MONTHLY_LIMIT, PRO_PRICING } from "@/lib/billing/plans";

import { ProtoTag } from "../_components/proto-tag";

export const metadata: Metadata = {
  title: "Review Week",
  description:
    "Design direction 02 — a three-act narrative: the scramble, the turn, walking in ready.",
};

/* Scoped motion — a single pulse on the due-date line. Motion-safe only. */
const styles = `
@media (prefers-reduced-motion: no-preference) {
  .rw-due { animation: rw-due 2.4s ease-in-out 0.8s 2; }
  @keyframes rw-due { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
}
`;

/* The same four pieces of work appear twice: strewn in Act I, kept in Act II. */
const FRAGMENTS = [
  {
    icon: MessageSquare,
    source: "Slack · #incident-431",
    text: "“nice — p95 is back under 200ms, good catch on the N+1”",
    rotate: "-rotate-2",
    kept: {
      title: "Fixed the production p95 regression",
      detail: "Latency down ~38% · Technical impact",
    },
  },
  {
    icon: GitPullRequest,
    source: "PR #2114 · merged Feb 20",
    text: "feat(api): unblock partner-events integration for growth team",
    rotate: "rotate-1",
    kept: {
      title: "Unblocked the cross-team API integration",
      detail: "Two teams shipped a week early · Collaboration",
    },
  },
  {
    icon: StickyNote,
    source: "Sticky note · March",
    text: "walk Priya through the deploy pipeline again — she's close",
    rotate: "-rotate-1",
    kept: {
      title: "Mentored Priya's first major feature to ship",
      detail: "Ramp-up time halved · Mentorship",
    },
  },
  {
    icon: MessageSquare,
    source: "Team update · Mar 12",
    text: "onboarding rework is live — activation looking way better",
    rotate: "rotate-2",
    kept: {
      title: "Reduced onboarding drop-off",
      detail: "First-week activation 41% → 52% · Customer impact",
    },
  },
];

const COSTS = [
  "The raise that went to whoever wrote it down.",
  "The promotion delayed by a thin self-review.",
  "Six months of real work, summarized as “helped out on various projects.”",
];

const FAQ = [
  {
    q: "I already keep a brag doc. Why this?",
    a: "A doc is easy to start and easy to abandon — and it lists what happened without the context. Cookd keeps the metric, the skills, the goal it served, and the evidence link, then writes the review draft for you when the deadline lands.",
  },
  {
    q: "Will the AI exaggerate my work?",
    a: "No — and that's the point. Every draft is grounded only in what you captured. Where a number is missing, Cookd asks you for it instead of inventing one. You'll never defend a claim you didn't make.",
  },
  {
    q: "I don't have time for another tool.",
    a: "Capture is a paste. Twenty seconds when something ships, weekly or biweekly — not a daily habit. The whole product is built for people who show up right before review season; it just works far better if you start before.",
  },
  {
    q: "Does my manager or team see any of this?",
    a: "Nobody sees it but you. Single-user by design: no sharing, no integrations required, export or delete everything anytime.",
  },
  {
    q: "What does it cost?",
    a: `Free covers unlimited capture and ${FREE_AI_MONTHLY_LIMIT} AI generations a month. Pro is ${PRO_PRICING.month.price}${PRO_PRICING.month.suffix} (or ${PRO_PRICING.year.price}${PRO_PRICING.year.suffix}) for unlimited AI capture, the work-memory coach, exports, and custom rubrics.`,
  },
];

function ActMarker({ act, title }: { act: string; title: string }) {
  return (
    <div className="flex items-baseline gap-5">
      <span className="font-display text-6xl font-medium tabular-nums text-border sm:text-7xl">
        {act}
      </span>
      <span className="ledger-label text-brass">{title}</span>
    </div>
  );
}

export default function ReviewWeekPage() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <ProtoTag index="02" name="Review Week" />

      {/* Chrome — stark and minimal; the hook does the talking */}
      <header className="absolute inset-x-0 top-0 z-40">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2.5">
            <Seal className="size-7" />
            <span className="font-display text-lg font-medium tracking-tight">
              Cookd
            </span>
          </span>
          <Button size="sm" variant="outline" render={<Link href="/signup" />}>
            Start remembering
          </Button>
        </div>
      </header>

      <main className="relative overflow-hidden">
        <span className="wp-grain" aria-hidden />

        {/* ————— The hook ————— */}
        <section className="relative flex min-h-[92svh] items-center">
          {/* faded fragments behind the type */}
          <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden>
            <div className="absolute top-[16%] left-[6%] w-56 -rotate-3 border border-border/50 bg-card/50 p-3 text-xs text-muted-foreground/60">
              &ldquo;nice — p95 is back under 200ms&rdquo;
            </div>
            <div className="absolute top-[22%] right-[8%] w-60 rotate-2 border border-border/50 bg-card/50 p-3 text-xs text-muted-foreground/60">
              PR #2114 · unblock partner-events integration
            </div>
            <div className="absolute bottom-[18%] left-[12%] w-52 rotate-1 border border-border/50 bg-card/50 p-3 text-xs text-muted-foreground/60">
              walk Priya through the deploy pipeline again
            </div>
            <div className="absolute right-[14%] bottom-[24%] w-56 -rotate-2 border border-border/50 bg-card/50 p-3 text-xs text-muted-foreground/60">
              onboarding rework is live — activation way up
            </div>
          </div>

          <div className="relative mx-auto flex w-full max-w-4xl flex-col items-center gap-7 px-4 py-28 text-center sm:px-6">
            <p className="rw-due ledger-label text-destructive/80">
              Thursday · self-review due 9:00 am
            </p>
            <h1 className="font-display text-5xl leading-[1.02] font-medium tracking-tight text-balance text-letterpress sm:text-7xl">
              Quick — what did
              <br />
              you ship in March?
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground text-pretty">
              Exactly. The work was real; the memory isn&rsquo;t. Cookd keeps a
              private record of your wins as they happen — so review week finds
              you ready, not reconstructing.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button size="lg" render={<Link href="/signup" />}>
                Start remembering
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button size="lg" variant="outline" render={<Link href="/example" />}>
                See a finished review
              </Button>
            </div>
            <p className="ledger-label">Free to start · private by default</p>
          </div>
        </section>

        {/* ————— ACT I · The scramble ————— */}
        <section className="relative border-t border-border/70">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28 lg:px-8">
            <ActMarker act="I" title="The scramble" />
            <div className="mt-10 grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
              <div>
                <h2 className="font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
                  Six months of work, scattered across four apps and a memory
                  under pressure.
                </h2>
                <p className="mt-4 max-w-md text-muted-foreground text-pretty">
                  The night before a review, you dig: Slack threads, merged
                  PRs, meeting notes, a sticky from March. Each fragment was a
                  win once. None of them add up on their own.
                </p>
                <ul className="mt-8 flex flex-col gap-4">
                  {COSTS.map((cost) => (
                    <Reveal key={cost} y={10}>
                      <li className="border-l-2 border-destructive/40 pl-4 font-display text-lg text-foreground text-pretty">
                        {cost}
                      </li>
                    </Reveal>
                  ))}
                </ul>
              </div>
              {/* the mess — deliberately misaligned */}
              <div className="grid content-start gap-5 sm:grid-cols-2">
                {FRAGMENTS.map((fragment, i) => (
                  <Reveal
                    key={fragment.source}
                    delay={i * 0.07}
                    y={14}
                    className={cn(i % 2 === 1 && "sm:mt-8")}
                  >
                    <div
                      className={cn(
                        "border border-border bg-card p-4 shadow-archive",
                        fragment.rotate,
                      )}
                    >
                      <p className="ledger-label flex items-center gap-1.5">
                        <fragment.icon className="size-3.5" aria-hidden />
                        {fragment.source}
                      </p>
                      <p className="mt-2.5 text-sm text-muted-foreground">
                        {fragment.text}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ————— ACT II · The turn ————— */}
        <section className="relative border-t border-border/70 bg-secondary/30">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28 lg:px-8">
            <ActMarker act="II" title="The turn" />
            <div className="mt-10 grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
              <div>
                <h2 className="font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
                  Twenty seconds, when it happens — not six hours, the night
                  before.
                </h2>
                <p className="mt-4 max-w-md text-muted-foreground text-pretty">
                  Paste the fragment into Cookd the week it happens. AI sorts
                  it into a structured win — situation, action, result, metric,
                  skills — and you approve it before anything is kept.
                </p>
                <p className="mt-4 max-w-md text-muted-foreground text-pretty">
                  Same four fragments. Now they&rsquo;re a record:
                </p>
              </div>
              {/* the same items, kept — snapped to the grid */}
              <div className="border border-border bg-card shadow-archive">
                <div className="flex items-center justify-between border-b border-border/70 px-5 py-3">
                  <span className="ledger-label">Your record · H1 2026</span>
                  <span className="ledger-label text-brass">4 wins kept</span>
                </div>
                <ul>
                  {FRAGMENTS.map((fragment, i) => (
                    <Reveal
                      key={fragment.kept.title}
                      delay={i * 0.09}
                      y={10}
                      as="li"
                      className="flex items-start gap-3.5 border-b border-border/60 px-5 py-4 last:border-b-0"
                    >
                      <span
                        className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground"
                        aria-hidden
                      >
                        <Check className="size-3" />
                      </span>
                      <span>
                        <span className="block text-sm font-medium leading-snug">
                          {fragment.kept.title}
                        </span>
                        <span className="ledger-label mt-1.5 block">
                          {fragment.kept.detail}
                        </span>
                      </span>
                    </Reveal>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ————— ACT III · Review week, ready ————— */}
        <section className="relative border-t border-border/70">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28 lg:px-8">
            <ActMarker act="III" title="Review week, ready" />
            <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-16">
              <div>
                <h2 className="font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
                  Thursday, 9:00 am. The draft is already written.
                </h2>
                <p className="mt-4 max-w-md text-muted-foreground text-pretty">
                  One click turns your record into a performance-review draft, a
                  promotion-readiness report against your company&rsquo;s
                  rubric, or resume bullets — grounded in what you actually
                  did, exported to PDF.
                </p>
                <ul className="mt-6 flex flex-col gap-2.5 text-sm text-muted-foreground">
                  {[
                    "Review drafts in your tone — professional, concise, or confident",
                    "Readiness report: coverage and gaps against a target level",
                    "Weekly reflection → a manager update in one click",
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 size-4 shrink-0 text-brass" aria-hidden />
                      {line}
                    </li>
                  ))}
                </ul>
                <Button className="mt-8" render={<Link href="/example" />}>
                  Read the full example draft
                  <ArrowRight data-icon="inline-end" />
                </Button>
              </div>
              <Reveal delay={0.1} y={16}>
                <div className="border border-border bg-card shadow-archive">
                  <div className="flex items-center justify-between border-b border-border/70 px-5 py-3">
                    <span className="ledger-label">Cookd · Generated draft</span>
                    <span className="ledger-label text-brass">From your record only</span>
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-xl font-medium tracking-tight">
                      2026 H1 Performance Review
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground text-pretty">
                      Over the first half of 2026, I drove improvements across
                      customer impact, technical depth, collaboration, and
                      mentorship — several backed by clear before-and-after
                      numbers.
                    </p>
                    <hr className="rule-brass my-4" aria-hidden />
                    <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
                      <li>
                        <span className="font-medium text-foreground">
                          Reduced onboarding drop-off
                        </span>{" "}
                        — activation 41% → 52%.
                      </li>
                      <li>
                        <span className="font-medium text-foreground">
                          Fixed the p95 regression
                        </span>{" "}
                        — latency down ~38%.
                      </li>
                      <li>
                        <span className="font-medium text-foreground">
                          Unblocked a cross-team integration
                        </span>{" "}
                        — shipped a week early.
                      </li>
                      <li>
                        <span className="font-medium text-foreground">
                          Mentored a junior engineer
                        </span>{" "}
                        — first major feature shipped.
                      </li>
                    </ul>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ————— What it costs ————— */}
        <section className="relative border-t border-border/70 bg-secondary/30">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-24 lg:px-8">
            <div className="max-w-2xl">
              <p className="ledger-label">What it costs</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
                Less than one forgotten win.
              </h2>
              <p className="mt-4 text-muted-foreground text-pretty">
                An under-argued review costs real money and real titles. The
                record that prevents it is free to keep — Pro adds the
                unlimited AI coach for when the stakes arrive.
              </p>
            </div>
            <div className="mt-10 grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2">
              <div className="flex flex-col gap-4 bg-card p-7">
                <div className="flex items-baseline justify-between">
                  <span className="ledger-label">Free</span>
                  <span className="font-display text-2xl font-medium tabular-nums">$0</span>
                </div>
                <p className="text-sm text-muted-foreground text-pretty">
                  Unlimited wins, goals &amp; learning · {FREE_AI_MONTHLY_LIMIT}{" "}
                  AI generations a month · readiness against the default
                  rubric.
                </p>
              </div>
              <div className="flex flex-col gap-4 bg-card p-7 ring-1 ring-inset ring-brass/30">
                <div className="flex items-baseline justify-between">
                  <span className="ledger-label text-brass">Pro</span>
                  <span className="font-display text-2xl font-medium tabular-nums">
                    {PRO_PRICING.month.price}
                    <span className="text-sm font-normal text-muted-foreground">
                      {PRO_PRICING.month.suffix}
                    </span>
                  </span>
                </div>
                <p className="text-sm text-muted-foreground text-pretty">
                  Unlimited AI capture · goal-evidence analysis &amp;
                  learning-to-skill synthesis · PDF exports · your
                  company&rsquo;s rubric. Annual {PRO_PRICING.year.price}
                  {PRO_PRICING.year.suffix} — {PRO_PRICING.year.note}.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ————— Objections ————— */}
        <section className="relative border-t border-border/70">
          <div className="mx-auto w-full max-w-3xl px-4 py-20 sm:px-6 lg:py-24">
            <p className="ledger-label">Fair objections</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              You&rsquo;re right to be skeptical.
            </h2>
            <div className="mt-8 flex flex-col">
              {FAQ.map((item) => (
                <details
                  key={item.q}
                  className="group border-t border-border/70 py-5 first:border-t-0 [&_summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-medium">
                    {item.q}
                    <ArrowRight
                      className="size-4 shrink-0 text-brass transition-transform duration-200 group-open:rotate-90"
                      aria-hidden
                    />
                  </summary>
                  <p className="mt-3 text-muted-foreground text-pretty">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ————— Final CTA ————— */}
        <section className="relative border-t border-border/70">
          <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-6 px-4 py-24 text-center sm:px-6 lg:py-32">
            <p className="ledger-label">Act IV is yours</p>
            <h2 className="font-display text-4xl font-medium tracking-tight text-balance text-letterpress sm:text-5xl">
              Next review season starts today.
            </h2>
            <p className="max-w-xl text-lg text-muted-foreground text-pretty">
              Capture this week&rsquo;s win before it fades. Your future self —
              the one staring at a blank self-review — will owe you one.
            </p>
            <Button size="lg" render={<Link href="/signup" />}>
              Start remembering
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2">
            <Seal className="size-5" />
            <span className="ledger-label">Cookd · by Eastbase Studio</span>
          </span>
          <p className="text-xs text-muted-foreground">
            Example wins and drafts are illustrative previews, not user data ·
            support@eastbase.studio
          </p>
        </div>
      </footer>
    </>
  );
}
