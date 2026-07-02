import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { Seal } from "@/components/brand";

export const metadata: Metadata = {
  title: { absolute: "Landing design directions · Cookd" },
  description:
    "Internal index of five landing-page design-direction prototypes for Cookd.",
};

const DIRECTIONS = [
  {
    index: "01",
    slug: "open-ledger",
    name: "The Open Ledger",
    angle: "Product-as-artifact — the page is the ledger",
    feeling: "Calm ownership, permanence",
    system: "Centered document column, ruled hairlines, folio numerals",
    motion: "Ink write-ins, one brass glint",
    tone: "Literary, dignified",
  },
  {
    index: "02",
    slug: "review-week",
    name: "Review Week",
    angle: "Problem-first narrative — the scramble, the turn, walking in ready",
    feeling: "Recognition, then relief",
    system: "Three typographic acts; mess that snaps into order",
    motion: "Fragments settle, rows tick in",
    tone: "Direct, founder-honest",
  },
  {
    index: "03",
    slug: "case-file",
    name: "The Case File",
    angle: "Outcome-first — Cookd builds your promotion case",
    feeling: "Ambition, confidence",
    system: "Dossier chrome: exhibits, readiness dial, brass stamp",
    motion: "Gauge sweeps to value, stamp presses once",
    tone: "Confident, lightly legal-brief",
  },
  {
    index: "04",
    slug: "year-kept",
    name: "A Year, Kept",
    angle: "Habit + compounding — two minutes now, a case later",
    feeling: "Relief, warmth, no guilt",
    system: "One evergreen spine; the scroll is a working year",
    motion: "Spine draws, entries accrue, counter ticks",
    tone: "Warm, kind, concrete",
  },
  {
    index: "05",
    slug: "plain-proof",
    name: "Plain Proof",
    angle: "Trust-first for the AI-skeptical engineer",
    feeling: "Respect — finally, no hype",
    system: "Spec-sheet: numbered sections, will/won't contract, live diff",
    motion: "A caret blink, one highlight sweep",
    tone: "Dry, exact, engineer-to-engineer",
  },
];

export default function DesignDirectionsIndex() {
  return (
    <main className="relative overflow-hidden">
      <span className="wp-grain" aria-hidden />

      <div className="relative mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 lg:py-24">
        <header className="flex flex-col gap-5">
          <span className="inline-flex items-center gap-2.5">
            <Seal className="size-9" />
            <span className="ledger-label">
              Cookd · Internal · Not indexed
            </span>
          </span>
          <h1 className="font-display text-4xl font-medium tracking-tight text-balance text-letterpress sm:text-5xl">
            Five landing directions,
            <br />
            one signature.
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground text-pretty">
            Full-page prototypes exploring where the Cookd landing page could
            go. All five keep the Editorial Archive identity — paper, evergreen,
            brass, Fraunces — and differ in positioning, metaphor, layout
            system, narrative, and motion. The production page is untouched.
          </p>
          <p className="ledger-label">
            Brief &amp; comparison: docs/design/FABLE_LANDING_DIRECTIONS.md
          </p>
        </header>

        <div className="mt-12 flex flex-col">
          {DIRECTIONS.map((d) => (
            <Link
              key={d.slug}
              href={`/design-directions/${d.slug}`}
              className="group relative flex flex-col gap-4 border-t border-border/70 py-8 outline-none transition-colors last:border-b hover:bg-secondary/40 focus-visible:bg-secondary/40 sm:flex-row sm:items-baseline sm:gap-8 sm:px-4 sm:-mx-4"
            >
              <span className="font-display text-3xl font-medium tabular-nums text-brass">
                {d.index}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="flex items-center gap-2 font-display text-2xl font-medium tracking-tight">
                  {d.name}
                  <ArrowUpRight
                    className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brass"
                    aria-hidden
                  />
                </span>
                <span className="text-muted-foreground text-pretty">
                  {d.angle}
                </span>
                <span className="mt-1 grid gap-x-8 gap-y-1 text-sm sm:grid-cols-2">
                  <span className="text-muted-foreground">
                    <span className="ledger-label mr-2">Feels</span>
                    {d.feeling}
                  </span>
                  <span className="text-muted-foreground">
                    <span className="ledger-label mr-2">Tone</span>
                    {d.tone}
                  </span>
                  <span className="text-muted-foreground">
                    <span className="ledger-label mr-2">System</span>
                    {d.system}
                  </span>
                  <span className="text-muted-foreground">
                    <span className="ledger-label mr-2">Motion</span>
                    {d.motion}
                  </span>
                </span>
              </span>
            </Link>
          ))}
        </div>

        <footer className="mt-14 flex flex-col gap-3">
          <hr className="rule-brass w-24" aria-hidden />
          <p className="text-sm text-muted-foreground text-pretty">
            Pick one direction for the full redesign pass. Each prototype is a
            complete first impression — hero, problem, workflow, product
            artifact, trust, pricing, FAQ, and closing CTA — judged best at
            desktop and mobile widths, in light and dark mode.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            Current production landing
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </footer>
      </div>
    </main>
  );
}
