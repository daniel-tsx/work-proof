import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Minus } from "lucide-react";

import { Seal } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { FREE_AI_MONTHLY_LIMIT, PRO_PRICING } from "@/lib/billing/plans";

import { ProtoTag } from "../_components/proto-tag";

export const metadata: Metadata = {
  title: "Plain Proof",
  description:
    "Design direction 05 — trust-first spec sheet: AI that only says what you did. Grounded, private, works with AI off.",
};

/* Scoped motion — a caret blink and one diff-highlight pass over the structured
   output. Deliberately almost nothing; the restraint is the point. */
const styles = `
@media (prefers-reduced-motion: no-preference) {
  .pp-caret { animation: pp-caret 1.1s step-end infinite; }
  .pp-sweep { animation: pp-sweep 1.4s ease-out 1s 1 both; }
  @keyframes pp-caret { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
  @keyframes pp-sweep {
    from { background-color: color-mix(in oklch, var(--brass), transparent 82%); }
    to { background-color: transparent; }
  }
}
`;

const WILL = [
  "Structure what you paste into situation, action, result, metric, skills",
  "Tighten wording you already wrote",
  "Ask you for a missing number",
  "Draft reviews, readiness reports, and resume bullets from your entries",
  "Work entirely from your own captured data",
];

const WONT = [
  "Invent a metric, date, name, or outcome",
  "Pad thin evidence to sound impressive",
  "Describe you as a “visionary”",
  "Send your entries anywhere except the model call you triggered",
  "Be required at all — every feature has a no-AI fallback",
];

const GROUNDING = [
  {
    index: "2.1",
    title: "Input: your entries, nothing else",
    body: "Generation reads the wins, goals, and learning you approved — not your calendar, not your email, not the internet.",
  },
  {
    index: "2.2",
    title: "Gaps are surfaced, not filled",
    body: "If a win has no metric, the draft says so and asks you. A blank is more useful than a plausible fabrication you'd have to defend.",
  },
  {
    index: "2.3",
    title: "Deterministic fallback, always",
    body: "No API key, no problem: every flow has a no-network fallback. The product is fully usable with AI off.",
  },
];

const DATASHEET = [
  ["Users per account", "1 — single-user by design"],
  ["Team sharing / manager view", "None"],
  ["Required integrations", "0 (paste is the input model)"],
  ["AI generation scope", "Your approved entries only"],
  ["Missing data policy", "Ask, never invent"],
  ["Operation without AI key", "Full functionality, deterministic"],
  ["Data export", "Anytime — wins, docs, everything"],
  ["Data deletion", "Per-record or whole account, anytime"],
];

const OUTPUTS = [
  {
    name: "Performance-review draft",
    spec: "Executive summary + evidence-backed accomplishments, tone-adjustable, Markdown preview, PDF export.",
  },
  {
    name: "Promotion-readiness report",
    spec: "Coverage and gaps mapped against a competency rubric — the built-in default, or your company's own on Pro.",
  },
  {
    name: "Resume bullets",
    spec: "Metric-first bullets compiled from real entries. No adjectives standing in for numbers.",
  },
  {
    name: "Weekly manager update",
    spec: "Recent wins → a one-click status update you can paste into Slack.",
  },
];

const FAQ = [
  {
    q: "How is this different from pasting my notes into a chatbot?",
    a: "A chat thread is stateless and scattered; you re-explain your context every time and the output drifts. Cookd keeps your wins, goals, and learning as structured records with metrics and links, so every draft is grounded, repeatable, and yours to keep.",
  },
  {
    q: "What model runs the AI features?",
    a: "Google Gemini via the Vercel AI SDK, only when a key is configured, only on the entries you approved. Without a key, deterministic fallbacks produce every output with no network call.",
  },
  {
    q: "Can I verify the 'never invents' claim?",
    a: "Yes, cheaply: capture a win with no metric and generate a draft. You'll get a prompt for the number, not a made-up one. The grounding design is also documented plainly in the product.",
  },
  {
    q: "What happens to my data if I leave?",
    a: "Export everything, then delete individual records or the whole account. Deletion is real deletion, and downgrade never removes data.",
  },
  {
    q: "Why is there a paid plan?",
    a: `AI calls cost money, so Free caps them at ${FREE_AI_MONTHLY_LIMIT}/month while manual capture stays unlimited. Pro (${PRO_PRICING.month.price}${PRO_PRICING.month.suffix} or ${PRO_PRICING.year.price}${PRO_PRICING.year.suffix}) removes the cap and adds the coach, exports, and custom rubrics. No usage theater, no “contact sales.”`,
  },
];

function SectionIndex({ index, title }: { index: string; title: string }) {
  return (
    <div className="flex items-baseline gap-4">
      <span className="font-mono text-sm font-semibold text-brass">{index}</span>
      <span className="ledger-label">{title}</span>
    </div>
  );
}

export default function PlainProofPage() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <ProtoTag index="05" name="Plain Proof" />

      {/* Chrome — a datasheet header */}
      <header className="border-b border-border">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <span className="inline-flex items-center gap-2.5">
            <Seal className="size-7" />
            <span className="font-display text-lg font-medium tracking-tight">
              Cookd
            </span>
          </span>
          <span className="ledger-label hidden sm:block">
            Product datasheet · rev 2026-07
          </span>
          <Button size="sm" variant="outline" render={<Link href="/signup" />}>
            Try it on a real note
          </Button>
        </div>
      </header>

      <main className="relative overflow-hidden">
        <span className="wp-grain" aria-hidden />

        {/* ————— Hero: the transformation ————— */}
        <section className="relative border-b border-border">
          <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 lg:py-20">
            <div className="max-w-3xl">
              <p className="ledger-label">
                A career tool for people who don&rsquo;t trust career tools
              </p>
              <h1 className="mt-5 font-display text-5xl leading-[1.05] font-medium tracking-tight text-balance text-letterpress sm:text-6xl">
                AI that only says
                <br />
                what you did.
              </h1>
              <p className="mt-5 max-w-xl text-lg text-muted-foreground text-pretty">
                Cookd turns messy work notes into structured career evidence —
                review drafts, readiness reports, resume bullets. Grounded in
                your own entries. Missing numbers are asked for, never
                invented.
              </p>
            </div>

            {/* input → output */}
            <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_auto_1fr] lg:items-stretch">
              <div className="flex flex-col border border-border bg-card">
                <p className="ledger-label border-b border-border px-4 py-2.5">
                  Input · pasted from Slack, 09:41
                </p>
                <p className="flex-1 p-4 font-mono text-sm leading-relaxed text-muted-foreground">
                  shipped the onboarding rework today — drop-off was brutal,
                  new flow looks way better. also finally killed that N+1 on
                  the events endpoint while I was in there
                  <span className="pp-caret ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 bg-brass" aria-hidden />
                </p>
              </div>

              <div className="flex items-center justify-center lg:flex-col" aria-hidden>
                <ArrowRight className="size-5 rotate-90 text-brass lg:rotate-0" />
              </div>

              <div className="pp-sweep flex flex-col border border-border bg-card">
                <p className="ledger-label border-b border-border px-4 py-2.5">
                  Output · 2 win drafts, awaiting your review
                </p>
                <dl className="grid flex-1 content-start gap-x-4 gap-y-2 p-4 text-sm sm:grid-cols-[7rem_1fr]">
                  <dt className="ledger-label pt-0.5">Action</dt>
                  <dd>Reworked the onboarding flow</dd>
                  <dt className="ledger-label pt-0.5">Result</dt>
                  <dd>Drop-off reduced (new flow live)</dd>
                  <dt className="ledger-label pt-0.5">Metric</dt>
                  <dd className="font-medium text-brass-foreground dark:text-brass">
                    Missing — what was drop-off before/after?
                  </dd>
                  <dt className="ledger-label pt-0.5">Skills</dt>
                  <dd>Product thinking · UX · funnel analysis</dd>
                  <dt className="ledger-label pt-0.5">Also found</dt>
                  <dd className="text-muted-foreground">
                    Win #2: fixed N+1 on events endpoint
                  </dd>
                </dl>
                <p className="border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
                  Nothing is saved until you approve it.
                </p>
              </div>
            </div>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button size="lg" render={<Link href="/signup" />}>
                Try it on a real note
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button size="lg" variant="outline" render={<Link href="/example" />}>
                Read a full generated draft
              </Button>
              <span className="text-sm text-muted-foreground sm:ml-2">
                Free · no integrations · works with AI off
              </span>
            </div>
          </div>
        </section>

        {/* ————— 01 · The contract ————— */}
        <section className="relative border-b border-border">
          <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 lg:py-20">
            <SectionIndex index="01" title="The contract" />
            <h2 className="mt-4 max-w-2xl font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              What the AI will do. What it won&rsquo;t. In writing.
            </h2>
            <div className="mt-10 grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2">
              <div className="bg-card p-6 sm:p-7">
                <p className="ledger-label text-primary">The AI will</p>
                <ul className="mt-4 flex flex-col gap-3">
                  {WILL.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-card p-6 sm:p-7">
                <p className="ledger-label">The AI won&rsquo;t</p>
                <ul className="mt-4 flex flex-col gap-3">
                  {WONT.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-muted-foreground"
                    >
                      <Minus className="mt-0.5 size-4 shrink-0" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="mt-5 max-w-2xl text-sm text-muted-foreground text-pretty">
              No AI is perfect — treat drafts as strong starting points and
              review them. The design goal is simple: you should never have to
              defend a claim you didn&rsquo;t make.
            </p>
          </div>
        </section>

        {/* ————— 02 · Grounding ————— */}
        <section className="relative border-b border-border bg-secondary/30">
          <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 lg:py-20">
            <SectionIndex index="02" title="How grounding works" />
            <h2 className="mt-4 max-w-2xl font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              Grounded is a mechanism, not a marketing word.
            </h2>
            <div className="mt-10 border-t border-border">
              {GROUNDING.map((item) => (
                <Reveal
                  key={item.index}
                  y={10}
                  className="grid gap-x-8 gap-y-2 border-b border-border py-6 sm:grid-cols-[4rem_16rem_1fr]"
                >
                  <span className="font-mono text-sm font-semibold text-brass">
                    {item.index}
                  </span>
                  <h3 className="font-display text-lg font-medium">{item.title}</h3>
                  <p className="text-sm text-muted-foreground text-pretty">
                    {item.body}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ————— 03 · Privacy datasheet ————— */}
        <section className="relative border-b border-border">
          <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 lg:py-20">
            <SectionIndex index="03" title="Privacy datasheet" />
            <h2 className="mt-4 max-w-2xl font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              Private by default — verifiable line by line.
            </h2>
            <dl className="mt-10 border-t border-border">
              {DATASHEET.map(([term, definition]) => (
                <div
                  key={term}
                  className="grid gap-x-8 border-b border-border py-3.5 sm:grid-cols-[18rem_1fr]"
                >
                  <dt className="ledger-label pt-1">{term}</dt>
                  <dd className="mt-1 font-mono text-sm sm:mt-0">{definition}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ————— 04 · Outputs ————— */}
        <section className="relative border-b border-border">
          <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 lg:py-20">
            <SectionIndex index="04" title="What it produces" />
            <h2 className="mt-4 max-w-2xl font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              Four documents. Each one traceable to your entries.
            </h2>
            <div className="mt-10 grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2">
              {OUTPUTS.map((output) => (
                <div key={output.name} className="bg-card p-6">
                  <h3 className="font-display text-lg font-medium">{output.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground text-pretty">
                    {output.spec}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ————— 05 · Pricing ————— */}
        <section className="relative border-b border-border bg-secondary/30">
          <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 lg:py-20">
            <SectionIndex index="05" title="Pricing" />
            <h2 className="mt-4 max-w-2xl font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              A rate table, not a persuasion funnel.
            </h2>
            <div className="mt-10 overflow-x-auto">
              <table className="w-full min-w-[36rem] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th className="ledger-label py-3 pr-4 font-normal">Capability</th>
                    <th className="ledger-label py-3 pr-4 font-normal">Free · $0</th>
                    <th className="ledger-label py-3 font-normal">
                      Pro · {PRO_PRICING.month.price}
                      {PRO_PRICING.month.suffix} or {PRO_PRICING.year.price}
                      {PRO_PRICING.year.suffix}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Manual capture (wins, goals, learning)", "Unlimited", "Unlimited"],
                    [
                      "AI generations",
                      `${FREE_AI_MONTHLY_LIMIT} / month`,
                      "Unlimited",
                    ],
                    ["Readiness rubric", "Default rubric", "Custom company rubrics"],
                    ["Work-memory coach (goal & learning AI)", "—", "Included"],
                    ["PDF / formatted export", "—", "Included"],
                    ["Data export & deletion", "Always", "Always"],
                  ].map(([capability, free, pro]) => (
                    <tr key={capability} className="border-b border-border/70">
                      <td className="py-3 pr-4 font-medium">{capability}</td>
                      <td className="py-3 pr-4 font-mono text-muted-foreground">{free}</td>
                      <td className="py-3 font-mono text-muted-foreground">{pro}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Annual is {PRO_PRICING.year.note?.toLowerCase()}. Cancel anytime;
              downgrade never deletes data.
            </p>
          </div>
        </section>

        {/* ————— 06 · FAQ ————— */}
        <section className="relative border-b border-border">
          <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 lg:py-20">
            <SectionIndex index="06" title="Remaining questions" />
            <div className="mt-8 flex flex-col">
              {FAQ.map((item) => (
                <details
                  key={item.q}
                  className="group border-t border-border py-5 first:border-t-0 [&_summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-medium">
                    {item.q}
                    <span className="font-mono text-brass transition-transform duration-200 group-open:rotate-45" aria-hidden>
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-3xl text-muted-foreground text-pretty">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ————— Final CTA ————— */}
        <section className="relative">
          <div className="mx-auto flex w-full max-w-5xl flex-col items-start gap-6 px-4 py-20 sm:px-6 lg:py-24">
            <hr className="rule-brass w-24" aria-hidden />
            <h2 className="max-w-2xl font-display text-4xl font-medium tracking-tight text-balance text-letterpress sm:text-5xl">
              Bring one messy note.
            </h2>
            <p className="max-w-xl text-lg text-muted-foreground text-pretty">
              That&rsquo;s the whole test. Paste it, review what comes back,
              and decide if the structure earns its keep.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button size="lg" render={<Link href="/signup" />}>
                Run the test
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button size="lg" variant="outline" render={<Link href="/example" />}>
                Read the example output first
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-3 px-4 py-8 sm:flex-row sm:px-6">
          <span className="inline-flex items-center gap-2">
            <Seal className="size-5" />
            <span className="ledger-label">Cookd · by Eastbase Studio</span>
          </span>
          <p className="text-xs text-muted-foreground">
            Example inputs/outputs are illustrative previews, not user data ·
            support@eastbase.studio
          </p>
        </div>
      </footer>
    </>
  );
}
