import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";

import { Seal } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { FREE_AI_MONTHLY_LIMIT, PRO_PRICING } from "@/lib/billing/plans";

import { ProtoTag } from "../_components/proto-tag";

export const metadata: Metadata = {
  title: "The Open Ledger",
  description:
    "Design direction 01 — the page as a kept ledger. Product-as-artifact, ruled hairlines, ink write-ins.",
};

/* Scoped motion — rules draw in, entries ink in. Motion-safe only; the static
   page is complete without any of it. */
const styles = `
@media (prefers-reduced-motion: no-preference) {
  .ol-rule { transform-origin: left; animation: ol-rule 0.9s cubic-bezier(0.65, 0, 0.35, 1) both; }
  .ol-rule-2 { animation-delay: 0.15s; }
  .ol-glint { animation: ol-glint 7s ease-in-out 2s infinite; }
  @keyframes ol-rule { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  @keyframes ol-glint { 0%, 100% { opacity: 1; } 46% { opacity: 0.55; } }
}
`;

const ENTRIES = [
  {
    date: "Feb 20",
    entry: "Unblocked the cross-team API integration — two teams shipped a week early.",
    register: "Win · Collaboration",
  },
  {
    date: "Mar 12",
    entry: "Reduced onboarding drop-off; first-week activation 41% → 52%.",
    register: "Win · Customer impact",
  },
  {
    date: "Apr 03",
    entry: "Fixed the production p95 regression — latency down ~38%.",
    register: "Win · Technical",
  },
  {
    date: "Apr 18",
    entry: "Guided Priya's first major feature to ship.",
    register: "Win · Mentorship",
  },
  {
    date: "May 06",
    entry: "Finished Designing Data-Intensive Applications; applied it to the queue redesign.",
    register: "Learning · Systems",
  },
];

const GAPS = [
  {
    month: "January",
    kept: "—",
    note: "The quiet fix that saved on-call a weekend. Gone.",
  },
  {
    month: "March",
    kept: "—",
    note: "Three weeks of cross-team unblocking. No record.",
  },
  {
    month: "June",
    kept: "—",
    note: "The mentoring that changed someone's year. Invisible.",
  },
];

const STEPS = [
  {
    folio: "i",
    title: "Paste the messy version",
    body: "A Slack recap, a PR description, a half-sentence. Twenty seconds, straight from where the work happened.",
  },
  {
    folio: "ii",
    title: "Review the entry",
    body: "Cookd structures it — situation, action, result, metric, skills — and shows you the draft. Nothing is kept until you approve it.",
  },
  {
    folio: "iii",
    title: "The ledger compounds",
    body: "Entries organize themselves by project, review cycle, goal, and skill. The record builds while you work.",
  },
];

const REGISTERS = [
  {
    name: "Wins",
    body: "What you did and what it changed — with the metric, the people, and the evidence links kept alongside.",
  },
  {
    name: "Goals",
    body: "What you're working toward, and which entries already prove progress against it.",
  },
  {
    name: "Learning",
    body: "The courses, books, and hard lessons — logged as skill growth and tied to the wins they produced.",
  },
];

const PRIVACY = [
  ["Readers", "One. You."],
  ["Team sharing", "None — single-user by design."],
  ["Required integrations", "None. Paste beats connect."],
  ["AI grounding", "Your entries only. A missing number is asked for, never invented."],
  ["Works with AI off", "Fully — every feature has a no-AI fallback."],
  ["Export & deletion", "Anytime. The ledger is yours, including the way out."],
];

const FAQ = [
  {
    q: "Is this a journal I have to keep every day?",
    a: "No. Cookd is built for people who come back weekly, biweekly, or whenever something meaningful happens. The ledger doesn't guilt you — it just holds what you give it.",
  },
  {
    q: "What does the AI actually do?",
    a: "It structures what you paste, sharpens the wording, and drafts your review documents — grounded only in your own entries. Where a number is missing, it asks instead of guessing.",
  },
  {
    q: "What becomes of the ledger at review time?",
    a: "Review drafts, a promotion-readiness report mapped to a competency rubric (yours or a default), resume bullets, and brag docs — with live preview and PDF export.",
  },
  {
    q: "Who can see my entries?",
    a: "You. There is no team layer, no sharing, no manager view. You can export or delete everything whenever you want.",
  },
  {
    q: "How much does it cost?",
    a: `Keeping the ledger by hand is free forever, with ${FREE_AI_MONTHLY_LIMIT} AI generations a month. Pro (${PRO_PRICING.month.price}${PRO_PRICING.month.suffix} or ${PRO_PRICING.year.price}${PRO_PRICING.year.suffix}) removes the AI ceiling and adds the work-memory coach, premium exports, and custom rubrics.`,
  },
];

export default function OpenLedgerPage() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <ProtoTag index="01" name="The Open Ledger" />

      {/* Masthead — a document header, not a nav bar */}
      <header className="relative border-b border-border/70">
        <span className="wp-grain" aria-hidden />
        <div className="relative mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-5 sm:px-6">
          <span className="inline-flex items-center gap-2.5">
            <Seal className="size-7" animated />
            <span className="font-display text-lg font-medium tracking-tight">
              Cookd
            </span>
          </span>
          <span className="ledger-label hidden sm:block">
            A private record of your work
          </span>
          <Button size="sm" variant="outline" render={<Link href="/signup" />}>
            Open your ledger
          </Button>
        </div>
      </header>

      <main className="relative overflow-hidden">
        <span className="wp-grain" aria-hidden />

        {/* ————— Hero: the ledger itself ————— */}
        <section className="relative mx-auto w-full max-w-3xl px-4 pt-20 pb-16 sm:px-6 lg:pt-28">
          <div className="flex flex-col items-center gap-6 text-center">
            <p className="ledger-label">Est. whenever you start · Kept for good</p>
            <h1 className="font-display text-5xl leading-[1.05] font-medium tracking-tight text-balance text-letterpress sm:text-6xl">
              A ledger for the work
              <br />
              you&rsquo;d otherwise forget.
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground text-pretty">
              Cookd keeps a private, structured record of your wins, goals, and
              learning — and turns it into review drafts, promotion cases, and
              resume bullets when it counts.
            </p>
          </div>

          <hr className="ol-rule ol-glint rule-brass mx-auto mt-12 w-full" aria-hidden />

          {/* The ledger sheet */}
          <div className="mt-2" role="img" aria-label="Example ledger of captured work entries">
            {ENTRIES.map((row, i) => (
              <Reveal
                key={row.date + row.entry}
                delay={0.1 + i * 0.09}
                y={8}
                className="grid grid-cols-[3.5rem_1fr] items-baseline gap-x-4 border-b border-border/60 py-4 sm:grid-cols-[4.5rem_1fr_auto] sm:gap-x-6"
              >
                <span className="ledger-label pt-1">{row.date}</span>
                <span className="font-display text-base leading-snug sm:text-lg">
                  {row.entry}
                </span>
                <span className="ledger-label col-start-2 mt-1.5 text-brass sm:col-start-3 sm:mt-0 sm:justify-self-end">
                  {row.register}
                </span>
              </Reveal>
            ))}
            <Reveal
              delay={0.6}
              y={8}
              className="grid grid-cols-[3.5rem_1fr] items-baseline gap-x-4 py-4 sm:grid-cols-[4.5rem_1fr] sm:gap-x-6"
            >
              <span className="ledger-label pt-1">Today</span>
              <span className="inline-flex items-center gap-2 text-base text-muted-foreground italic">
                <Plus className="size-4 text-brass" aria-hidden />
                Your next entry — twenty seconds, kept for good.
              </span>
            </Reveal>
          </div>

          <div className="mt-10 flex flex-col items-center gap-4">
            <Button size="lg" render={<Link href="/signup" />}>
              Open your ledger
              <ArrowRight data-icon="inline-end" />
            </Button>
            <p className="text-sm text-muted-foreground">
              Free to keep. Private by default.{" "}
              <Link href="/example" className="text-primary underline-offset-4 hover:underline">
                Read an example page
              </Link>
              .
            </p>
          </div>
        </section>

        {/* ————— № 01 · The gaps ————— */}
        <section className="relative border-t border-border/70">
          <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
            <div className="grid gap-10 lg:grid-cols-[1fr_16rem] lg:gap-14">
              <div>
                <p className="ledger-label">№ 01 — The gaps</p>
                <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
                  Every unkept month is a blank page at review time.
                </h2>
                <p className="mt-4 text-muted-foreground text-pretty">
                  Reviews, promotions, and raises are decided on articulated
                  evidence — not on effort. Most people do far more than they
                  can recall under pressure, and the record shows it:
                </p>
                <div className="mt-8">
                  {GAPS.map((gap) => (
                    <Reveal
                      key={gap.month}
                      y={10}
                      className="grid grid-cols-[6rem_2.5rem_1fr] items-baseline gap-x-4 border-b border-dashed border-border/70 py-4"
                    >
                      <span className="ledger-label">{gap.month}</span>
                      <span className="font-display text-xl text-muted-foreground/50">
                        {gap.kept}
                      </span>
                      <span className="text-sm text-muted-foreground italic">
                        {gap.note}
                      </span>
                    </Reveal>
                  ))}
                </div>
              </div>
              <aside className="hidden lg:block lg:border-l lg:border-border/60 lg:pl-6 lg:pt-16">
                <p className="text-sm leading-relaxed text-muted-foreground italic text-pretty">
                  Margin note — the work that fades fastest is the most human
                  kind: mentoring, unblocking, the quiet fix nobody saw. It
                  belongs in the record too.
                </p>
              </aside>
            </div>
          </div>
        </section>

        {/* ————— № 02 · How an entry gets made ————— */}
        <section className="relative border-t border-border/70">
          <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
            <p className="ledger-label">№ 02 — How an entry gets made</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              You bring the messy version. The ledger stays clean.
            </h2>
            <div className="mt-10">
              {STEPS.map((step) => (
                <Reveal
                  key={step.title}
                  y={10}
                  className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-border/60 py-6 last:border-b-0 sm:grid-cols-[4.5rem_1fr] sm:gap-x-6"
                >
                  <span className="font-display text-2xl font-medium text-brass">
                    {step.folio}
                  </span>
                  <span>
                    <h3 className="font-display text-xl font-medium">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 max-w-xl text-muted-foreground text-pretty">
                      {step.body}
                    </p>
                  </span>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ————— № 03 · What the ledger becomes ————— */}
        <section className="relative border-t border-border/70 bg-secondary/30">
          <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
            <p className="ledger-label">№ 03 — What the ledger becomes</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              When review season arrives, the writing is already done.
            </h2>
            <Reveal y={14} className="mt-10 border border-border bg-card shadow-archive">
              <div className="flex items-center justify-between border-b border-border/70 px-6 py-3.5">
                <span className="ledger-label">Generated from 24 entries</span>
                <span className="ledger-label text-brass">Draft · Yours to edit</span>
              </div>
              <div className="px-6 py-6 sm:px-8 sm:py-8">
                <h3 className="font-display text-2xl font-medium tracking-tight">
                  2026 H1 Performance Review
                </h3>
                <p className="mt-4 text-muted-foreground leading-relaxed text-pretty">
                  Over the first half of 2026, I drove improvements across
                  customer impact, technical depth, collaboration, and
                  mentorship — several backed by clear before-and-after
                  numbers…
                </p>
                <hr className="rule-brass my-5" aria-hidden />
                <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
                  <li>
                    <span className="font-medium text-foreground">Reduced onboarding drop-off</span>{" "}
                    — first-week activation up from 41% to 52%.
                  </li>
                  <li>
                    <span className="font-medium text-foreground">Fixed a production performance issue</span>{" "}
                    — p95 latency down ~38%.
                  </li>
                  <li>
                    <span className="font-medium text-foreground">Mentored a junior engineer</span>{" "}
                    — guided their first major feature to ship.
                  </li>
                </ul>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-border/70 px-6 py-3.5">
                {["Review draft", "Promotion packet", "Resume bullets", "Manager update"].map(
                  (format) => (
                    <span key={format} className="ledger-label">
                      {format}
                    </span>
                  ),
                )}
              </div>
            </Reveal>
            <p className="mt-6 text-sm text-muted-foreground text-pretty">
              Drafted from your entries only — with live preview, PDF export,
              and a promotion-readiness report mapped to your company&rsquo;s
              rubric.
            </p>
          </div>
        </section>

        {/* ————— № 04 · The three registers ————— */}
        <section className="relative border-t border-border/70">
          <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
            <p className="ledger-label">№ 04 — The three registers</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              One ledger, three kinds of proof.
            </h2>
            <div className="mt-10 grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-3">
              {REGISTERS.map((register) => (
                <div key={register.name} className="flex flex-col gap-3 bg-card p-6">
                  <h3 className="font-display text-xl font-medium">
                    {register.name}
                  </h3>
                  <hr className="rule-brass w-10" aria-hidden />
                  <p className="text-sm text-muted-foreground text-pretty">
                    {register.body}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm text-muted-foreground text-pretty">
              Entries link across registers — a goal cites the wins that prove
              it; a learning entry points at the work it unlocked.
            </p>
          </div>
        </section>

        {/* ————— № 05 · A personal ledger ————— */}
        <section className="relative border-t border-border/70">
          <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
            <p className="ledger-label">№ 05 — Properties of a personal ledger</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              Private, the way a record of your own career should be.
            </h2>
            <dl className="mt-10">
              {PRIVACY.map(([term, definition]) => (
                <Reveal
                  key={term}
                  y={8}
                  className="grid gap-x-6 border-b border-border/60 py-4 sm:grid-cols-[14rem_1fr]"
                >
                  <dt className="ledger-label pt-0.5">{term}</dt>
                  <dd className="mt-1 text-foreground sm:mt-0">{definition}</dd>
                </Reveal>
              ))}
            </dl>
          </div>
        </section>

        {/* ————— № 06 · The rate card ————— */}
        <section className="relative border-t border-border/70 bg-secondary/30">
          <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
            <p className="ledger-label">№ 06 — The rate card</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              Keeping the ledger is free. The coach is Pro.
            </h2>
            <div className="mt-10 border-y border-border">
              <div className="grid gap-x-6 gap-y-2 border-b border-border/60 py-6 sm:grid-cols-[8rem_1fr_auto]">
                <span className="font-display text-xl font-medium">Free</span>
                <span className="text-sm text-muted-foreground text-pretty">
                  Unlimited wins, goals &amp; learning entries ·{" "}
                  {FREE_AI_MONTHLY_LIMIT} AI generations a month · readiness
                  against the default rubric.
                </span>
                <span className="font-display text-xl font-medium tabular-nums">$0</span>
              </div>
              <div className="grid gap-x-6 gap-y-2 py-6 sm:grid-cols-[8rem_1fr_auto]">
                <span className="font-display text-xl font-medium text-brass-foreground dark:text-brass">
                  Pro
                </span>
                <span className="text-sm text-muted-foreground text-pretty">
                  Unlimited AI capture · the work-memory coach (goal-evidence
                  analysis, learning-to-skill synthesis) · PDF &amp; formatted
                  exports · your company&rsquo;s own rubric.
                </span>
                <span className="font-display text-xl font-medium tabular-nums">
                  {PRO_PRICING.month.price}
                  <span className="text-sm font-normal text-muted-foreground">
                    {PRO_PRICING.month.suffix}
                  </span>
                </span>
              </div>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Annual: {PRO_PRICING.year.price}
              {PRO_PRICING.year.suffix} — {PRO_PRICING.year.note}. Cancel
              anytime; your entries are never deleted on downgrade.
            </p>
          </div>
        </section>

        {/* ————— № 07 · Marginalia (FAQ) ————— */}
        <section className="relative border-t border-border/70">
          <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
            <p className="ledger-label">№ 07 — Marginalia</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              Questions, answered plainly.
            </h2>
            <div className="mt-8 flex flex-col">
              {FAQ.map((item) => (
                <details
                  key={item.q}
                  className="group border-b border-border/60 py-5 [&_summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex cursor-pointer list-none items-baseline gap-4 font-display text-lg font-medium">
                    <span className="text-brass" aria-hidden>
                      ¶
                    </span>
                    {item.q}
                  </summary>
                  <p className="mt-3 pl-7 text-muted-foreground text-pretty">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ————— Closing: the signature line ————— */}
        <section className="relative border-t border-border/70">
          <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-4 py-20 text-center sm:px-6 lg:py-28">
            <Seal className="size-12" />
            <h2 className="max-w-xl font-display text-3xl font-medium tracking-tight text-balance text-letterpress sm:text-4xl">
              The best time to start the record was your first week. The second
              best is now.
            </h2>
            <hr className="rule-brass w-24" aria-hidden />
            <Button size="lg" render={<Link href="/signup" />}>
              Open your ledger
              <ArrowRight data-icon="inline-end" />
            </Button>
            <p className="text-sm text-muted-foreground">
              Free to start · no integrations required · yours to export or
              delete
            </p>
          </div>
        </section>
      </main>

      {/* Colophon */}
      <footer className="border-t border-border/70">
        <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-2 px-4 py-8 text-center sm:px-6">
          <p className="ledger-label">
            Cookd — kept by Eastbase Studio · support@eastbase.studio
          </p>
          <p className="text-xs text-muted-foreground">
            Example entries shown are illustrative product previews, not user
            data.
          </p>
        </div>
      </footer>
    </>
  );
}
