import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight, Check } from "lucide-react";

import { Seal } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Counter } from "@/components/motion/counter";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";
import { FREE_AI_MONTHLY_LIMIT, PRO_PRICING } from "@/lib/billing/plans";

import { ProtoTag } from "../_components/proto-tag";

export const metadata: Metadata = {
  title: "A Year, Kept",
  description:
    "Design direction 04 — the scroll as a working year. Two minutes now, a promotion case in December.",
};

/* Scoped motion — the spine gently draws with scroll where the browser supports
   scroll-driven animations; everywhere else it's simply present. Motion-safe only. */
const styles = `
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: scroll()) {
    .yk-spine-progress {
      transform-origin: top;
      animation: yk-spine linear both;
      animation-timeline: scroll(root);
    }
    @keyframes yk-spine { from { transform: scaleY(0); } to { transform: scaleY(1); } }
  }
}
`;

const CHAPTERS = [
  {
    month: "February",
    moment:
      "You spend a Saturday hunting a p95 regression. Monday, it's fixed and forgotten by everyone — including, eventually, you.",
    paste: "“p95 back under 200ms — turned out to be the N+1 on events”",
    kept: "Fixed the production p95 regression · latency −38%",
    register: "Win · Technical",
  },
  {
    month: "April",
    moment:
      "Priya ships her first major feature. Half the review comments were yours. No ticket says so.",
    paste: "“walked P through the deploy pipeline + reviewed the rollout plan”",
    kept: "Mentored a first major feature to ship · ramp-up halved",
    register: "Win · Mentorship",
  },
  {
    month: "July",
    moment:
      "Mid-year check-in. Your goal was “own a system end-to-end.” Turns out three captured wins already prove it.",
    paste: "Goal: own the events pipeline end-to-end",
    kept: "3 linked wins already evidence this goal",
    register: "Goal · On track",
  },
  {
    month: "October",
    moment:
      "You finish the data-systems book that untangled the queue redesign. That's a skill grown, not just a book read.",
    paste: "“finished DDIA — used ch.11 thinking for the queue redesign”",
    kept: "Learning logged, linked to the redesign win",
    register: "Learning · Systems",
  },
];

const CADENCE = [
  {
    title: "Weekly or whenever",
    body: "Cookd is built for people who come back after a week or three — not a daily planner with a guilt streak.",
  },
  {
    title: "Twenty seconds an entry",
    body: "Paste the messy version. AI structures it; you approve it. That's the whole habit.",
  },
  {
    title: "Gentle, not needy",
    body: "A quiet nudge if you want one. No shame mechanics, no fire emojis, no “you lost your streak.”",
  },
  {
    title: "Private by default",
    body: "Single-user, no sharing, no required integrations. Export or delete everything, anytime.",
  },
];

const FAQ = [
  {
    q: "What if I start in the middle of the year?",
    a: "Start anywhere. Backfill the wins you still remember — Cookd has a guided backfill flow — and capture forward from there. A half-kept year still beats a blank page.",
  },
  {
    q: "What if I miss a month?",
    a: "Nothing happens. There's no streak to lose. Come back when something worth keeping happens; the record picks up where you left off.",
  },
  {
    q: "Is the AI going to embellish my year?",
    a: "No. Every draft is grounded only in what you captured, and a missing number is asked for rather than invented. The December draft is your year, argued clearly — not inflated.",
  },
  {
    q: "Do I need to connect my tools?",
    a: "No integrations required. Pasting from Slack, PRs, or notes is the whole input model — you get value on day one with nothing connected.",
  },
  {
    q: "What does it cost?",
    a: `Free forever for the record itself, with ${FREE_AI_MONTHLY_LIMIT} AI generations a month. Pro is ${PRO_PRICING.month.price}${PRO_PRICING.month.suffix} (or ${PRO_PRICING.year.price}${PRO_PRICING.year.suffix} — ${PRO_PRICING.year.note}) for unlimited AI capture, the work-memory coach, exports, and custom rubrics.`,
  },
];

function MonthMarker({ month }: { month: string }) {
  return (
    <div className="relative flex items-center gap-3 lg:justify-center">
      <span
        className="relative z-10 size-3 rounded-full border-2 border-brass bg-background"
        aria-hidden
      />
      <span className="ledger-label lg:absolute lg:left-[calc(50%+1.25rem)]">
        {month}
      </span>
    </div>
  );
}

export default function YearKeptPage() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <ProtoTag index="04" name="A Year, Kept" />

      {/* Chrome — soft, unhurried */}
      <header className="relative">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-6 sm:px-6">
          <span className="inline-flex items-center gap-2.5">
            <Seal className="size-7" animated />
            <span className="font-display text-lg font-medium tracking-tight">
              Cookd
            </span>
          </span>
          <Button size="sm" variant="outline" render={<Link href="/signup" />}>
            Start your year
          </Button>
        </div>
      </header>

      <main className="relative overflow-hidden">
        <span className="wp-grain" aria-hidden />

        {/* ————— Hero ————— */}
        <section className="relative">
          <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-7 px-4 pt-16 pb-10 text-center sm:px-6 lg:pt-24">
            <p className="ledger-label">A year of your work, kept</p>
            <h1 className="font-display text-5xl leading-[1.04] font-medium tracking-tight text-balance text-letterpress sm:text-6xl">
              Two minutes now.
              <br />
              A promotion case in December.
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground text-pretty">
              Cookd is a private work memory for people who don&rsquo;t want
              another daily habit. Keep a win when it happens — weekly,
              biweekly, whenever — and watch a year of proof quietly build.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button size="lg" render={<Link href="/signup" />}>
                Start your year
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button size="lg" variant="outline" render={<Link href="/example" />}>
                See where it ends up
              </Button>
            </div>
            <p className="inline-flex items-center gap-2 ledger-label">
              <ArrowDown className="size-3.5" aria-hidden />
              Scroll through a working year
            </p>
          </div>
        </section>

        {/* ————— The year — spine + chapters ————— */}
        <section className="relative">
          <div className="relative mx-auto w-full max-w-5xl px-4 pb-8 sm:px-6">
            {/* the spine */}
            <div
              className="absolute top-0 bottom-0 left-[1.35rem] w-px bg-border sm:left-[1.85rem] lg:left-1/2"
              aria-hidden
            >
              <div className="yk-spine-progress absolute inset-0 bg-primary/60" />
            </div>

            <div className="flex flex-col gap-16 py-10 lg:gap-24">
              {CHAPTERS.map((chapter, i) => (
                <div key={chapter.month} className="relative pl-10 sm:pl-14 lg:pl-0">
                  <div className="lg:absolute lg:top-0 lg:left-0 lg:w-full">
                    <div className="absolute top-1 -left-10 sm:-left-14 lg:static">
                      <MonthMarker month={chapter.month} />
                    </div>
                  </div>
                  <div
                    className={cn(
                      "lg:grid lg:grid-cols-2 lg:gap-16 lg:pt-10",
                      i % 2 === 1 && "lg:[direction:rtl]",
                    )}
                  >
                    <Reveal
                      y={14}
                      className={cn(
                        "lg:[direction:ltr]",
                        i % 2 === 0 ? "lg:pr-10 lg:text-right" : "lg:pl-10",
                      )}
                    >
                      <p className="font-display text-2xl leading-snug font-medium tracking-tight text-balance sm:text-[1.7rem]">
                        {chapter.moment}
                      </p>
                    </Reveal>
                    <Reveal
                      delay={0.12}
                      y={14}
                      className={cn(
                        "mt-6 lg:mt-0 lg:[direction:ltr]",
                        i % 2 === 0 ? "lg:pl-10" : "lg:pr-10",
                      )}
                    >
                      <div className="border border-border bg-card shadow-archive">
                        <p className="border-b border-border/60 px-4 py-3 font-mono text-xs leading-relaxed text-muted-foreground">
                          {chapter.paste}
                        </p>
                        <div className="flex items-start gap-2.5 px-4 py-3.5">
                          <span
                            className="mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground"
                            aria-hidden
                          >
                            <Check className="size-2.5" />
                          </span>
                          <span>
                            <span className="block text-sm font-medium leading-snug">
                              {chapter.kept}
                            </span>
                            <span className="ledger-label mt-1.5 block text-brass">
                              {chapter.register} · kept in ~20s
                            </span>
                          </span>
                        </div>
                      </div>
                    </Reveal>
                  </div>
                </div>
              ))}

              {/* running tally */}
              <div className="relative pl-10 text-left sm:pl-14 lg:pl-0 lg:text-center">
                <p className="ledger-label">Kept so far, without trying</p>
                <p className="mt-3 font-display text-5xl font-medium tracking-tight tabular-nums sm:text-6xl">
                  <Counter value={24} /> wins
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  plus 5 goals evidenced and 8 learnings logged — a few minutes
                  a month, total.
                </p>
              </div>

              {/* December */}
              <div className="relative pl-10 sm:pl-14 lg:pl-0">
                <div className="absolute top-1 left-0 sm:left-0 lg:static lg:mb-8">
                  <MonthMarker month="December — review season" />
                </div>
                <Reveal y={16} className="lg:mx-auto lg:max-w-2xl">
                  <div className="border border-border bg-card shadow-archive">
                    <div className="flex items-center justify-between border-b border-border/70 px-5 py-3">
                      <span className="ledger-label">Cookd · Generated from your year</span>
                      <span className="ledger-label text-brass">Ready before you are</span>
                    </div>
                    <div className="p-6 sm:p-7">
                      <h3 className="font-display text-2xl font-medium tracking-tight">
                        2026 Performance Review — draft
                      </h3>
                      <p className="mt-3 leading-relaxed text-muted-foreground text-pretty">
                        This year I shipped measurable improvements across
                        reliability, onboarding, and team growth — a fixed p95
                        regression (−38%), activation up 41% → 52%, and a
                        mentee&rsquo;s first major feature in production…
                      </p>
                      <hr className="rule-brass my-4" aria-hidden />
                      <p className="text-sm text-muted-foreground">
                        Review draft · promotion-readiness report · resume
                        bullets — each grounded in the year you actually kept,
                        exported to PDF.
                      </p>
                    </div>
                  </div>
                </Reveal>
                <p className="mt-6 text-sm text-muted-foreground lg:text-center">
                  The night-before scramble, replaced by a season you saw
                  coming.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ————— The cadence promise ————— */}
        <section className="relative border-t border-border/70 bg-secondary/30">
          <div className="mx-auto w-full max-w-5xl px-4 py-20 sm:px-6 lg:py-24">
            <div className="mx-auto max-w-2xl text-center">
              <p className="ledger-label">The honest cadence</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
                Built for the way you&rsquo;ll actually use it.
              </h2>
              <p className="mt-4 text-muted-foreground text-pretty">
                Most tracking tools assume daily devotion and die in a week.
                Cookd assumes you&rsquo;re busy — and that a light record, kept
                honestly, beats a perfect one abandoned in February.
              </p>
            </div>
            <div className="mt-12 grid gap-x-12 gap-y-8 sm:grid-cols-2">
              {CADENCE.map((item) => (
                <Reveal key={item.title} y={12}>
                  <div className="border-t border-border pt-4">
                    <h3 className="font-display text-xl font-medium">{item.title}</h3>
                    <p className="mt-2 text-muted-foreground text-pretty">{item.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ————— Pricing ————— */}
        <section className="relative border-t border-border/70">
          <div className="mx-auto w-full max-w-5xl px-4 py-20 sm:px-6 lg:py-24">
            <div className="mx-auto max-w-2xl text-center">
              <p className="ledger-label">Pricing</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
                The record is free. December is Pro.
              </h2>
            </div>
            <div className="mx-auto mt-12 grid max-w-3xl gap-px overflow-hidden border border-border bg-border sm:grid-cols-2">
              <div className="flex flex-col gap-4 bg-card p-7">
                <div className="flex items-baseline justify-between">
                  <span className="ledger-label">Free</span>
                  <span className="font-display text-2xl font-medium tabular-nums">$0</span>
                </div>
                <p className="text-sm text-muted-foreground text-pretty">
                  Unlimited wins, goals &amp; learning · {FREE_AI_MONTHLY_LIMIT}{" "}
                  AI generations a month · readiness against the default rubric.
                  Enough to keep a whole year.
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
                  Unlimited AI capture, the work-memory coach, PDF exports, and
                  your company&rsquo;s rubric — for the season when the record
                  has to become a case. Annual {PRO_PRICING.year.price}
                  {PRO_PRICING.year.suffix}, {PRO_PRICING.year.note}.
                </p>
              </div>
            </div>
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Cancel anytime. Your record is never deleted on downgrade.
            </p>
          </div>
        </section>

        {/* ————— FAQ ————— */}
        <section className="relative border-t border-border/70">
          <div className="mx-auto w-full max-w-3xl px-4 py-20 sm:px-6 lg:py-24">
            <p className="ledger-label">Quiet questions</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              The things people ask before starting.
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
          <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-4 py-24 text-center sm:px-6 lg:py-28">
            <Seal className="size-12" />
            <h2 className="max-w-xl font-display text-3xl font-medium tracking-tight text-balance text-letterpress sm:text-4xl">
              Start your year mid-year. The record doesn&rsquo;t care when you
              begin.
            </h2>
            <p className="max-w-lg text-muted-foreground text-pretty">
              Keep this week&rsquo;s win. That&rsquo;s the whole ask — December
              takes care of itself.
            </p>
            <hr className="rule-brass w-24" aria-hidden />
            <Button size="lg" render={<Link href="/signup" />}>
              Start your year
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-3 px-4 py-8 sm:flex-row sm:px-6">
          <span className="inline-flex items-center gap-2">
            <Seal className="size-5" />
            <span className="ledger-label">Cookd · by Eastbase Studio</span>
          </span>
          <p className="text-xs text-muted-foreground">
            The year shown is an illustrative preview, not user data ·
            support@eastbase.studio
          </p>
        </div>
      </footer>
    </>
  );
}
