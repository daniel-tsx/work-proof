import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  FileText,
  GraduationCap,
  Link2,
  Plus,
  Target,
  TrendingUp,
  Trophy,
} from "lucide-react";

import { Seal } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { FREE_AI_MONTHLY_LIMIT, PRO_PRICING } from "@/lib/billing/plans";

import { ProtoTag } from "../_components/proto-tag";

export const metadata: Metadata = {
  title: "The Case File",
  description:
    "Design direction 03 — outcome-first: Cookd builds your promotion case. Exhibits, a readiness dial, a brass stamp.",
};

/* Scoped motion — the readiness ring sweeps to its value, the stamp presses in,
   competency bars extend. Motion-safe only; static states are the final ones. */
const styles = `
@media (prefers-reduced-motion: no-preference) {
  .cf-ring { animation: cf-ring 1.6s cubic-bezier(0.4, 0, 0.2, 1) 0.4s both; }
  .cf-stamp { animation: cf-stamp 0.5s cubic-bezier(0.2, 0.8, 0.3, 1.2) 1.9s both; }
  .cf-bar { transform-origin: left; animation: cf-bar 1s cubic-bezier(0.4, 0, 0.2, 1) 0.3s both; }
  @keyframes cf-ring { from { stroke-dashoffset: 100; } }
  @keyframes cf-stamp {
    from { transform: scale(1.7) rotate(-14deg); opacity: 0; }
    70% { transform: scale(0.94) rotate(-8deg); opacity: 1; }
    to { transform: scale(1) rotate(-8deg); }
  }
  @keyframes cf-bar { from { transform: scaleX(0); } }
}
`;

const HERO_EXHIBITS = [
  {
    label: "Exhibit A",
    title: "Fixed the production p95 regression",
    detail: "latency −38%",
  },
  {
    label: "Exhibit B",
    title: "Reduced onboarding drop-off",
    detail: "activation 41% → 52%",
  },
  {
    label: "Exhibit C",
    title: "Mentored a first major feature to ship",
    detail: "ramp-up halved",
  },
];

const INTAKE = [
  {
    step: "Intake 01",
    title: "Evidence arrives messy",
    body: "A Slack thread, a merged PR, a note from a 1:1. Paste it the week it happens — twenty seconds.",
  },
  {
    step: "Intake 02",
    title: "Cookd files it properly",
    body: "AI structures it into situation, action, result, metric, and skills. You review every draft; nothing enters the file unapproved.",
  },
  {
    step: "Intake 03",
    title: "The file cross-references itself",
    body: "Wins attach to goals and review cycles, learning attaches to skills — every exhibit knows what it proves.",
  },
];

const EXHIBITS = [
  {
    letter: "A",
    icon: Trophy,
    name: "Wins",
    claim: "What you did, and what it changed.",
    body: "Situation, action, result — with the metric, the people, and the evidence links kept alongside. Organized by project and review cycle.",
    sample: "24 wins on file · strongest: customer impact",
  },
  {
    letter: "B",
    icon: Target,
    name: "Goals",
    claim: "What you're building toward.",
    body: "Personal goals and OKRs, each showing which wins already prove progress — and where the evidence is still thin.",
    sample: "5 goals tracked · 3 fully evidenced",
  },
  {
    letter: "C",
    icon: GraduationCap,
    name: "Learning",
    claim: "The skills you grew on the way.",
    body: "Courses, books, and hard lessons logged as skill growth, tied to the wins they produced.",
    sample: "8 entries · 6 linked to shipped work",
  },
  {
    letter: "D",
    icon: TrendingUp,
    name: "Insights",
    claim: "The pattern across it all.",
    body: "Impact by category and skill over time, evidence strength, and your capture cadence — the shape of your half-year at a glance.",
    sample: "Trend: technical depth rising since Q1",
  },
];

const COMPETENCIES = [
  { name: "Technical execution", coverage: 92, note: "5 exhibits" },
  { name: "Ownership & initiative", coverage: 78, note: "4 exhibits" },
  { name: "Collaboration", coverage: 70, note: "3 exhibits" },
  { name: "Mentorship & multiplier work", coverage: 55, note: "2 exhibits — add more" },
];

const OUTPUTS = [
  {
    icon: FileText,
    name: "Performance-review draft",
    body: "Your half-year, argued in your tone — executive summary plus evidence-backed accomplishments.",
  },
  {
    icon: Target,
    name: "Promotion packet",
    body: "The case for the next level, mapped to your company's rubric or the built-in default.",
  },
  {
    icon: Link2,
    name: "Resume bullets",
    body: "Metric-first bullets pulled from real exhibits — no adjectives doing a number's job.",
  },
];

const RULES = [
  {
    rule: "Grounded only",
    body: "Every generated word traces to an exhibit you approved. The AI never invents a metric, a name, or an outcome.",
  },
  {
    rule: "Missing evidence is named",
    body: "Where a number is absent, Cookd asks you for it — a gap in the case is flagged, never papered over.",
  },
  {
    rule: "Sealed to you",
    body: "Single-user by design. No team sharing, no required integrations, export or delete the whole file anytime.",
  },
  {
    rule: "Works with AI off",
    body: "Every feature has a deterministic fallback. The file is fully usable without an AI key at all.",
  },
];

const FAQ = [
  {
    q: "Is this just a brag doc with extra steps?",
    a: "A brag doc lists achievements. A case file argues them: each win carries its metric, skills, and evidence links; goals show what's proven; the readiness report shows coverage and gaps against a real rubric. The extra structure is exactly what a promotion committee reads for.",
  },
  {
    q: "Will it oversell me?",
    a: "No. Drafts are grounded only in your approved exhibits, and missing numbers are asked for, never invented. You'll never sit in a review defending a claim the AI made up.",
  },
  {
    q: "My company has its own leveling rubric.",
    a: "Pro lets you save custom rubrics — paste your company's levels and Cookd maps your evidence against them for readiness and gap analysis.",
  },
  {
    q: "Who sees my file?",
    a: "You, and only you. There's no sharing layer and nothing is submitted anywhere — you export the documents and decide what to do with them.",
  },
  {
    q: "What's free and what's Pro?",
    a: `Free: unlimited manual capture, ${FREE_AI_MONTHLY_LIMIT} AI generations a month, readiness against the default rubric. Pro (${PRO_PRICING.month.price}${PRO_PRICING.month.suffix} or ${PRO_PRICING.year.price}${PRO_PRICING.year.suffix}): unlimited AI capture, the work-memory coach, PDF/formatted exports, and custom rubrics.`,
  },
];

/** Hand-built readiness dial — pathLength=100, final state static, sweep motion-safe. */
function ReadinessRing({ value }: { value: number }) {
  const offset = 100 - value;
  return (
    <div className="relative size-36 shrink-0" role="img" aria-label={`Promotion readiness ${value} percent`}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle
          cx="50"
          cy="50"
          r="44"
          fill="none"
          className="stroke-border"
          strokeWidth="5"
        />
        <circle
          cx="50"
          cy="50"
          r="44"
          fill="none"
          pathLength={100}
          strokeDasharray={100}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="cf-ring stroke-brass"
          strokeWidth="5"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-3xl font-medium tabular-nums">
          {value}%
        </span>
        <span className="ledger-label mt-0.5">Ready</span>
      </div>
    </div>
  );
}

function ExhibitTab({ letter, name }: { letter: string; name: string }) {
  return (
    <div className="flex items-end gap-px">
      <span className="inline-flex items-center gap-2 border border-b-0 border-border bg-card px-4 py-2">
        <span className="font-display text-lg font-medium text-brass">
          {letter}
        </span>
        <span className="ledger-label">Exhibit · {name}</span>
      </span>
    </div>
  );
}

export default function CaseFilePage() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <ProtoTag index="03" name="The Case File" />

      {/* Chrome — a filing-cabinet header with tab nav */}
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2.5">
            <Seal className="size-7" />
            <span className="font-display text-lg font-medium tracking-tight">
              Cookd
            </span>
          </span>
          <nav className="hidden items-center gap-6 sm:flex" aria-label="Sections">
            {[
              ["#exhibits", "Exhibits"],
              ["#readiness", "Readiness"],
              ["#rules", "Rules of evidence"],
              ["#pricing", "Pricing"],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="ledger-label transition-colors hover:text-foreground"
              >
                {label}
              </a>
            ))}
          </nav>
          <Button size="sm" render={<Link href="/signup" />}>
            Open your file
          </Button>
        </div>
      </header>

      <main className="relative overflow-hidden">
        <span className="wp-grain" aria-hidden />

        {/* ————— Hero: the case, already made ————— */}
        <section className="relative border-b border-border/70">
          <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:py-24 lg:px-8">
            <div className="flex flex-col gap-6">
              <span className="inline-flex items-center gap-2 ledger-label">
                <span className="h-px w-6 bg-brass" aria-hidden />
                Your promotion case, kept current
              </span>
              <h1 className="font-display text-5xl leading-[1.04] font-medium tracking-tight text-balance text-letterpress sm:text-6xl">
                Walk in with the case already made.
              </h1>
              <p className="max-w-xl text-lg text-muted-foreground text-pretty">
                Cookd files your wins, goals, and learning as evidence — then
                builds the review draft, the promotion packet, and the
                readiness report that argue your next level for you.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button size="lg" render={<Link href="/signup" />}>
                  Open your file
                  <ArrowRight data-icon="inline-end" />
                </Button>
                <Button size="lg" variant="outline" render={<Link href="/example" />}>
                  Inspect an example case
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                Free to start. Private by default — the file is sealed to you.
              </p>
            </div>

            {/* The case-file artifact */}
            <div className="relative">
              <div className="relative border border-border bg-card shadow-archive">
                <span className="wp-grain" aria-hidden />
                <div className="relative flex items-center justify-between border-b border-border/70 px-5 py-3">
                  <span className="ledger-label">Case № 2026-H1 · In re: your promotion</span>
                  <Seal className="size-5" />
                </div>
                <div className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:gap-7 sm:p-6">
                  <ReadinessRing value={82} />
                  <div className="min-w-0 flex-1">
                    <p className="ledger-label">Evidence on file</p>
                    <ul className="mt-3 flex flex-col">
                      {HERO_EXHIBITS.map((exhibit) => (
                        <li
                          key={exhibit.label}
                          className="flex items-baseline gap-3 border-b border-border/60 py-2.5 last:border-b-0"
                        >
                          <span className="ledger-label shrink-0 text-brass">
                            {exhibit.label}
                          </span>
                          <span className="min-w-0 text-sm leading-snug">
                            <span className="font-medium">{exhibit.title}</span>{" "}
                            <span className="text-muted-foreground">
                              — {exhibit.detail}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="relative flex items-center justify-between border-t border-border/70 px-5 py-3">
                  <span className="ledger-label">
                    Target: Senior Engineer · default rubric
                  </span>
                  <span className="ledger-label">24 wins · 5 goals · 8 learnings</span>
                </div>
              </div>
              {/* the stamp */}
              <span
                className="cf-stamp pointer-events-none absolute -top-5 -right-3 inline-flex -rotate-[8deg] items-center border-2 border-brass px-3 py-1.5 font-mono text-xs font-semibold tracking-[0.18em] text-brass uppercase sm:-right-5"
                aria-hidden
              >
                Review-ready
              </span>
            </div>
          </div>
        </section>

        {/* ————— Intake: how evidence enters the file ————— */}
        <section className="relative border-b border-border/70">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-24 lg:px-8">
            <div className="max-w-2xl">
              <p className="ledger-label">Evidence intake</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
                Twenty seconds of filing beats six hours of reconstruction.
              </h2>
            </div>
            <div className="mt-12 grid gap-px overflow-hidden border border-border bg-border lg:grid-cols-3">
              {INTAKE.map((item) => (
                <div key={item.step} className="flex flex-col gap-3 bg-card p-7">
                  <span className="ledger-label text-brass">{item.step}</span>
                  <h3 className="font-display text-xl font-medium">{item.title}</h3>
                  <p className="text-sm text-muted-foreground text-pretty">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ————— Exhibits A–D ————— */}
        <section id="exhibits" className="relative scroll-mt-20 border-b border-border/70 bg-secondary/30">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-24 lg:px-8">
            <div className="max-w-2xl">
              <p className="ledger-label">The file</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
                Four exhibits. One argument: you&rsquo;re ready.
              </h2>
            </div>
            <div className="mt-12 grid gap-x-8 gap-y-12 md:grid-cols-2">
              {EXHIBITS.map((exhibit, i) => (
                <Reveal key={exhibit.letter} delay={(i % 2) * 0.08} y={14}>
                  <ExhibitTab letter={exhibit.letter} name={exhibit.name} />
                  <div className="border border-border bg-card p-6 shadow-archive">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="font-display text-xl font-medium">
                        {exhibit.claim}
                      </h3>
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground ring-1 ring-brass/20">
                        <exhibit.icon className="size-4.5" aria-hidden />
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm text-muted-foreground text-pretty">
                      {exhibit.body}
                    </p>
                    <p className="ledger-label mt-5 border-t border-dashed border-border pt-3">
                      {exhibit.sample}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ————— The readiness report ————— */}
        <section id="readiness" className="relative scroll-mt-20 border-b border-border/70">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:py-24 lg:px-8">
            <div>
              <p className="ledger-label">The readiness report</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
                Know your gaps before the committee does.
              </h2>
              <p className="mt-4 max-w-md text-muted-foreground text-pretty">
                Cookd maps your evidence onto a competency framework for your
                target level — your company&rsquo;s own rubric on Pro, or the
                built-in default — and shows exactly where the case is strong
                and where it needs one more exhibit.
              </p>
              <Button className="mt-7" variant="outline" render={<Link href="/signup" />}>
                Run your readiness
                <ArrowRight data-icon="inline-end" />
              </Button>
            </div>
            <Reveal delay={0.1} y={16}>
              <div className="border border-border bg-card shadow-archive">
                <div className="flex items-center justify-between border-b border-border/70 px-5 py-3">
                  <span className="ledger-label">Readiness · Senior Engineer</span>
                  <span className="ledger-label text-brass">82% coverage</span>
                </div>
                <ul className="flex flex-col gap-5 p-6">
                  {COMPETENCIES.map((c) => (
                    <li key={c.name}>
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="text-sm font-medium">{c.name}</span>
                        <span className="ledger-label">{c.note}</span>
                      </div>
                      <div className="mt-2 h-1.5 w-full bg-muted" aria-hidden>
                        <div
                          className="cf-bar h-full bg-primary"
                          style={{ width: `${c.coverage}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="border-t border-border/70 px-5 py-3 text-xs text-muted-foreground">
                  Gap flagged: mentorship needs one more evidenced win — Cookd
                  suggests which recent capture qualifies.
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ————— The outputs ————— */}
        <section className="relative border-b border-border/70">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-24 lg:px-8">
            <div className="max-w-2xl">
              <p className="ledger-label">Filed → argued</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
                The documents that leave the file with you.
              </h2>
            </div>
            <div className="mt-12 grid gap-px overflow-hidden border border-border bg-border md:grid-cols-3">
              {OUTPUTS.map((output) => (
                <div key={output.name} className="flex flex-col gap-4 bg-card p-7">
                  <span className="flex size-10 items-center justify-center rounded-full bg-accent text-accent-foreground ring-1 ring-brass/20">
                    <output.icon className="size-4.5" aria-hidden />
                  </span>
                  <h3 className="font-display text-lg font-medium">{output.name}</h3>
                  <p className="text-sm text-muted-foreground text-pretty">
                    {output.body}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              Live Markdown preview, PDF export, and formatted copy — plus a
              one-click weekly manager update from recent wins.
            </p>
          </div>
        </section>

        {/* ————— Rules of evidence ————— */}
        <section id="rules" className="relative scroll-mt-20 border-b border-border/70 bg-secondary/30">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-24 lg:px-8">
            <div className="max-w-2xl">
              <p className="ledger-label">Rules of evidence</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
                A case is only as good as its sourcing.
              </h2>
            </div>
            <div className="mt-12 grid gap-x-12 gap-y-8 sm:grid-cols-2">
              {RULES.map((item, i) => (
                <Reveal key={item.rule} delay={(i % 2) * 0.08} y={12}>
                  <div className="border-t-2 border-brass/60 pt-4">
                    <h3 className="font-display text-xl font-medium">{item.rule}</h3>
                    <p className="mt-2 text-muted-foreground text-pretty">{item.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ————— Pricing ————— */}
        <section id="pricing" className="relative scroll-mt-20 border-b border-border/70">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-24 lg:px-8">
            <div className="max-w-2xl">
              <p className="ledger-label">Retainer</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
                Filing is free. The advocate is Pro.
              </h2>
            </div>
            <div className="mt-12 grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2">
              <div className="flex flex-col gap-5 bg-card p-8">
                <div className="flex items-baseline justify-between">
                  <span className="ledger-label">Free</span>
                  <span className="font-display text-3xl font-medium tabular-nums">$0</span>
                </div>
                <ul className="flex flex-col gap-2.5 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2.5">
                    <Plus className="mt-0.5 size-4 shrink-0" aria-hidden />
                    Unlimited wins, goals &amp; learning on file
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Plus className="mt-0.5 size-4 shrink-0" aria-hidden />
                    {FREE_AI_MONTHLY_LIMIT} AI generations a month
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Plus className="mt-0.5 size-4 shrink-0" aria-hidden />
                    Readiness against the default rubric
                  </li>
                </ul>
              </div>
              <div className="flex flex-col gap-5 bg-card p-8 ring-1 ring-inset ring-brass/30">
                <div className="flex items-baseline justify-between">
                  <span className="ledger-label text-brass">Pro</span>
                  <span className="font-display text-3xl font-medium tabular-nums">
                    {PRO_PRICING.month.price}
                    <span className="text-base font-normal text-muted-foreground">
                      {PRO_PRICING.month.suffix}
                    </span>
                  </span>
                </div>
                <ul className="flex flex-col gap-2.5 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2.5">
                    <Plus className="mt-0.5 size-4 shrink-0 text-brass" aria-hidden />
                    <span>
                      <span className="font-medium text-foreground">Unlimited AI capture</span>{" "}
                      — every fragment filed, no ceiling
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Plus className="mt-0.5 size-4 shrink-0 text-brass" aria-hidden />
                    <span>
                      <span className="font-medium text-foreground">Work-memory coach</span>{" "}
                      — goal-evidence analysis &amp; learning synthesis
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Plus className="mt-0.5 size-4 shrink-0 text-brass" aria-hidden />
                    <span>
                      <span className="font-medium text-foreground">Custom rubrics + exports</span>{" "}
                      — your company&rsquo;s levels, PDF &amp; formatted copy
                    </span>
                  </li>
                </ul>
                <p className="ledger-label mt-auto">
                  Annual {PRO_PRICING.year.price}
                  {PRO_PRICING.year.suffix} · {PRO_PRICING.year.note}
                </p>
              </div>
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button render={<Link href="/signup" />}>
                Start free
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button variant="outline" render={<Link href="/pricing" />}>
                Full pricing
              </Button>
            </div>
          </div>
        </section>

        {/* ————— FAQ ————— */}
        <section className="relative border-b border-border/70">
          <div className="mx-auto w-full max-w-3xl px-4 py-20 sm:px-6 lg:py-24">
            <p className="ledger-label">Cross-examination</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              Ask the hard questions first.
            </h2>
            <div className="mt-8 flex flex-col">
              {FAQ.map((item) => (
                <details
                  key={item.q}
                  className="group border-t border-border/70 py-5 first:border-t-0 [&_summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-medium">
                    {item.q}
                    <Plus
                      className="size-5 shrink-0 text-brass transition-transform duration-200 group-open:rotate-45"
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
        <section className="relative">
          <div className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6 lg:px-8">
            <div className="relative flex flex-col items-center gap-6 overflow-hidden border border-border bg-card px-6 py-16 text-center shadow-archive">
              <span className="wp-grain" aria-hidden />
              <Seal className="relative size-13" />
              <h2 className="relative max-w-2xl font-display text-3xl font-medium tracking-tight text-balance text-letterpress sm:text-4xl">
                Open a file on yourself. The good kind.
              </h2>
              <p className="relative max-w-xl text-muted-foreground text-pretty">
                Your next review is closer than it feels. Start filing the
                evidence now — the case builds itself from there.
              </p>
              <hr className="rule-brass relative my-1 w-24" aria-hidden />
              <Button size="lg" className="relative" render={<Link href="/signup" />}>
                Open your file
                <ArrowRight data-icon="inline-end" />
              </Button>
            </div>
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
            All case contents shown are illustrative previews, not user data ·
            support@eastbase.studio
          </p>
        </div>
      </footer>
    </>
  );
}
