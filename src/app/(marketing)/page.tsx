import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Goal,
  GraduationCap,
  Inbox,
  Trophy,
} from "lucide-react";

import { CaptureCard } from "@/components/marketing/capture-card";
import { ReviewDraftPreview } from "@/components/marketing/review-draft-preview";
import { MonthMarker, Spine } from "@/components/marketing/timeline";
import { Counter } from "@/components/motion/counter";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Seal } from "@/components/brand";
import { cn } from "@/lib/utils";
import { FREE_AI_MONTHLY_LIMIT, PRO_PRICING } from "@/lib/billing/plans";
import {
  EASTBASE_NAME,
  EASTBASE_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";

export const metadata: Metadata = {
  // SEO-clear title for the tab/search result; the brand hook lives in the H1.
  title: { absolute: "Cookd — your private work memory for career evidence" },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

const FAQ = [
  {
    q: "Is my data private?",
    a: "Cookd is single-user by design — no team sharing, no manager view, and no required integrations. AI features can be turned off entirely, and even with AI on, it only ever uses your own captured work.",
  },
  {
    q: "What if I miss a month?",
    a: "Nothing happens. There's no streak to lose and no guilt mechanics. Cookd is built for people who come back weekly, biweekly, or whenever something meaningful happens — the record simply picks up where you left off.",
  },
  {
    q: "Does the AI make things up?",
    a: "It's designed not to. Every AI feature works only from the work you've captured — your wins, goals, and learning — and asks for a missing number rather than guessing it. No AI is perfect, though, so treat drafts as a strong starting point and review them before you rely on them.",
  },
  {
    q: "Do I need to connect Slack, GitHub, or Jira?",
    a: "No. There are no required integrations. Paste a note, message, or PR description and Cookd structures it into a win — you get value on day one with nothing connected.",
  },
  {
    q: "How is this different from a Notion doc, a spreadsheet, or an AI chat?",
    a: "A doc or spreadsheet is easy to start and easy to abandon by February. An AI chat is great for a one-off answer but turns into a messy, scattered thread. Cookd gives that AI structure and continuity — your wins, goals, learning, and evidence stay organized across the whole year, ready to become review drafts, readiness reports, and resume bullets.",
  },
  {
    q: "Does it work without AI?",
    a: "Yes. Every AI feature has a deterministic fallback, so the whole product is usable without an API key. AI is an enhancement, not a requirement.",
  },
  {
    q: "How much does it cost?",
    a: `The record itself is free — unlimited wins, goals, and learning entries, ${FREE_AI_MONTHLY_LIMIT} AI generations a month, and readiness against the default rubric. Pro is ${PRO_PRICING.month.price}${PRO_PRICING.month.suffix} (or ${PRO_PRICING.year.price}${PRO_PRICING.year.suffix}) and adds unlimited AI capture plus the work-memory coach — goal evidence analysis, learning-to-skill synthesis, premium exports, and custom company rubrics.`,
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. Cancel from your account and keep Pro until the end of your billing period, then move to the Free plan. Your record is never deleted when you downgrade.",
  },
  {
    q: "Can I export or delete my data?",
    a: "Anytime. You can export your wins and documents, and delete individual records or your whole account whenever you want. Your data is yours.",
  },
  {
    q: "Who's behind Cookd?",
    a: "Cookd is built by Eastbase Studio, a small independent product studio.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#eastbase`,
      name: EASTBASE_NAME,
      url: EASTBASE_URL,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/#eastbase` },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#app`,
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      publisher: { "@id": `${SITE_URL}/#eastbase` },
      offers: {
        "@type": "AggregateOffer",
        priceCurrency: "USD",
        lowPrice: "0",
        highPrice: PRO_PRICING.month.price.replace(/[^0-9.]/g, ""),
        offerCount: 2,
        url: `${SITE_URL}/pricing`,
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: FAQ.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
  ],
};

/* A working year, chapter by chapter — the same moments the app's demo data
   and /example use, so the story stays consistent across surfaces. */
const CHAPTERS = [
  {
    month: "February",
    moment:
      "You spend a Saturday hunting a p95 regression. Monday, it's fixed and forgotten by everyone — including, eventually, you.",
    paste: "“p95 back under 200ms — turned out to be the N+1 on events”",
    kept: "Fixed the production p95 regression · latency −38%",
    register: "Win · Technical · kept in ~20s",
  },
  {
    month: "April",
    moment:
      "A teammate ships their first major feature. Half the review comments were yours. No ticket says so.",
    paste: "“walked P through the deploy pipeline + reviewed the rollout plan”",
    kept: "Mentored a first major feature to ship · ramp-up halved",
    register: "Win · Mentorship · kept in ~20s",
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

const PROBLEMS = [
  {
    title: "Impact scatters as it happens",
    body: "Your work lives across tasks, docs, messages, and meetings. None of it adds up on its own.",
  },
  {
    title: "The best wins fade first",
    body: "Small fixes, cross-team help, quiet mentoring — exactly the work worth remembering is the first to go.",
  },
  {
    title: "Review season becomes a scramble",
    body: "Reconstructing six months of impact the night before a review rarely does your year justice.",
  },
  {
    title: "Invisible work stays invisible",
    body: "Mentoring, unblocking, and process fixes seldom show up anywhere — until you write them down.",
  },
];

const PILLARS = [
  {
    icon: Inbox,
    title: "Universal Capture",
    body: "Paste a messy recap and Cookd sorts it into wins, goals, and learning to review — nothing is saved until you confirm.",
  },
  {
    icon: Trophy,
    title: "Wins & evidence",
    body: "Capture wins with light structure, metrics, skills, and evidence links — organized by projects and review cycles.",
  },
  {
    icon: Goal,
    title: "Goals & OKRs",
    body: "Track what you're working toward and see which goals already have proof and which still need more.",
  },
  {
    icon: GraduationCap,
    title: "Learning & skill growth",
    body: "Log courses, books, and lessons as skill-growth evidence, linked to the wins they produced.",
  },
];

const CADENCE = [
  {
    title: "Weekly or whenever",
    body: "Cookd is built for people who come back after a week or three — not a daily planner with a guilt streak.",
  },
  {
    title: "Gentle, not needy",
    body: "A quiet nudge if you want one. No shame mechanics, no fire emojis, no “you lost your streak.”",
  },
  {
    title: "AI that never invents",
    body: "Every draft is grounded only in what you captured. A missing number is asked for — never made up for you to defend later.",
  },
  {
    title: "Private by default",
    body: "Single-user, no sharing, no required integrations. Works with AI fully off, and everything exports or deletes anytime.",
  },
];

export default function LandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <span className="wp-grain" aria-hidden />
        <div className="relative mx-auto flex w-full max-w-3xl flex-col items-center gap-7 px-4 pt-16 pb-10 text-center sm:px-6 lg:pt-24">
          <Reveal as="div" y={10}>
            <span className="inline-flex items-center gap-2 ledger-label">
              <span className="h-px w-6 bg-brass" />
              A year of your work, kept
              <span className="h-px w-6 bg-brass" />
            </span>
          </Reveal>
          <Reveal as="h1" delay={0.08}>
            <span className="font-display text-5xl leading-[1.04] font-medium tracking-tight text-balance text-letterpress sm:text-6xl">
              Two minutes now.
              <br />
              A promotion case in December.
            </span>
          </Reveal>
          <Reveal as="p" delay={0.16}>
            <span className="mx-auto block max-w-xl text-lg text-muted-foreground text-pretty">
              Cookd is your private work memory. Keep a win when it happens —
              weekly, biweekly, whenever — and it quietly compounds into review
              drafts, promotion cases, and resume bullets.
            </span>
          </Reveal>
          <Reveal as="div" delay={0.24} className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" render={<Link href="/signup" />}>
              Start your year
              <ArrowRight data-icon="inline-end" />
            </Button>
            <Button size="lg" variant="outline" render={<Link href="/example" />}>
              See where it ends up
            </Button>
          </Reveal>
          <Reveal as="p" delay={0.32}>
            <span className="inline-flex items-center gap-2 ledger-label">
              <ArrowDown className="size-3.5" aria-hidden />
              Scroll through a working year
            </span>
          </Reveal>
        </div>
      </section>

      {/* The year — spine + chapters */}
      <section id="how" className="relative scroll-mt-24">
        <div className="relative mx-auto w-full max-w-5xl px-4 pb-8 sm:px-6 lg:px-8">
          <Spine className="top-0 bottom-0 left-[1.35rem] sm:left-[1.85rem] lg:left-1/2" />

          <div className="flex flex-col gap-16 py-10 lg:gap-24">
            {CHAPTERS.map((chapter, i) => (
              <div key={chapter.month} className="relative pl-10 sm:pl-14 lg:pl-0">
                <div className="lg:absolute lg:top-0 lg:left-0 lg:w-full">
                  <div className="absolute top-1 -left-10 sm:-left-14 lg:static">
                    <MonthMarker month={chapter.month} align="center" />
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
                    <CaptureCard
                      paste={chapter.paste}
                      kept={chapter.kept}
                      register={chapter.register}
                    />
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
                plus 5 goals evidenced and 8 learnings logged — a few minutes a
                month, total.
              </p>
            </div>

            {/* December — the payoff */}
            <div className="relative pl-10 sm:pl-14 lg:pl-0">
              <div className="absolute top-1 -left-10 sm:-left-14 lg:static lg:mb-8">
                <MonthMarker month="December — review season" align="center" />
              </div>
              <Reveal y={16} className="lg:mx-auto lg:max-w-2xl lg:pt-2">
                <ReviewDraftPreview />
              </Reveal>
              <div className="mt-6 flex flex-col items-start gap-4 lg:items-center">
                <p className="text-sm text-muted-foreground lg:text-center">
                  The night-before scramble, replaced by a season you saw
                  coming.
                </p>
                <Button variant="outline" render={<Link href="/example" />}>
                  Read the full example draft
                  <ArrowRight data-icon="inline-end" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why it matters */}
      <section id="why" className="scroll-mt-24 border-t border-border/60">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:py-28 lg:px-8">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="ledger-label">Why it matters</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              Reviews are decided on the year you can prove — not the year you
              worked.
            </h2>
            <p className="mt-4 max-w-md text-muted-foreground text-pretty">
              Most people do far more than they can recall under pressure.
              Cookd makes sure the proof is already there when it counts.
            </p>
          </div>
          <div className="flex flex-col">
            {PROBLEMS.map((problem, i) => (
              <Reveal
                key={problem.title}
                className="flex gap-6 border-t border-border/70 py-7 first:border-t-0 first:pt-0"
              >
                <span className="font-display text-2xl font-medium tabular-nums text-brass">
                  0{i + 1}
                </span>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-display text-xl font-medium">
                    {problem.title}
                  </h3>
                  <p className="text-muted-foreground text-pretty">
                    {problem.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* What Cookd keeps */}
      <section className="border-t border-border/60 bg-secondary/30">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28 lg:px-8">
          <div className="max-w-2xl">
            <p className="ledger-label">What Cookd keeps</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              One record, three kinds of proof — and the context behind them.
            </h2>
            <p className="mt-4 max-w-xl text-muted-foreground text-pretty">
              Most tools track only what you shipped. Cookd keeps the whole
              story — the goals you&rsquo;re chasing, the skills you&rsquo;re
              growing, and the wins that prove both.
            </p>
          </div>
          <Reveal className="mt-12 overflow-hidden rounded-3xl border border-border shadow-archive">
            <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
              {PILLARS.map((pillar) => (
                <div
                  key={pillar.title}
                  className="flex flex-col gap-4 bg-card p-7"
                >
                  <div className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground ring-1 ring-brass/20">
                    <pillar.icon className="size-5" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-display text-lg font-medium">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-muted-foreground text-pretty">
                      {pillar.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* The honest cadence — trust */}
      <section className="border-t border-border/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28 lg:px-8">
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
                  <h3 className="font-display text-xl font-medium">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-muted-foreground text-pretty">
                    {item.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why Cookd — differentiation */}
      <section className="border-t border-border/60 bg-secondary/30">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28 lg:px-8">
          <div className="max-w-2xl">
            <p className="ledger-label">Why Cookd</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              More structure than a brag doc. More continuity than an AI chat.
            </h2>
          </div>
          <Reveal className="mt-12 overflow-hidden rounded-3xl border border-border shadow-archive">
            <div className="grid gap-px bg-border md:grid-cols-2">
              <div className="flex flex-col gap-3 bg-card p-8">
                <p className="ledger-label text-brass">
                  Why not just a brag doc?
                </p>
                <p className="text-muted-foreground text-pretty">
                  A doc is easy to start in January and easy to abandon by
                  February. Cookd keeps the context around each entry — goals,
                  learning, skills, evidence links, projects, and review
                  cycles — so a year later you understand what your work{" "}
                  <span className="text-foreground">proves</span>, not just
                  what happened.
                </p>
              </div>
              <div className="flex flex-col gap-3 bg-card p-8">
                <p className="ledger-label text-brass">
                  Why not just an AI chat?
                </p>
                <p className="text-muted-foreground text-pretty">
                  You can paste work notes into a chatbot, but threads get
                  messy, scattered, and hard to maintain across a year. Cookd
                  is AI-assisted{" "}
                  <span className="text-foreground">structure</span> for your
                  career evidence — organized into wins, goals, skills, and
                  promotion-ready proof that&rsquo;s yours to keep.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-24 border-t border-border/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28 lg:px-8">
          <div className="max-w-2xl">
            <p className="ledger-label">Pricing</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              The record is free. December is Pro.
            </h2>
            <p className="mt-4 max-w-xl text-muted-foreground text-pretty">
              Keeping the year by hand is always free. Pro is the AI
              work-memory coach you reach for when the record has to become a
              case.
            </p>
          </div>

          <Reveal className="mt-12 overflow-hidden rounded-3xl border border-border bg-card shadow-archive">
            <div className="grid divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              {/* Free */}
              <div className="flex flex-col gap-5 p-8">
                <div className="flex items-baseline justify-between">
                  <span className="ledger-label">Free</span>
                  <span className="font-display text-3xl font-medium tabular-nums">
                    $0
                  </span>
                </div>
                <p className="text-sm text-muted-foreground text-pretty">
                  Unlimited wins, goals &amp; learning ·{" "}
                  {FREE_AI_MONTHLY_LIMIT} AI generations a month · readiness
                  against the default rubric. Enough to keep a whole year.
                </p>
              </div>

              {/* Pro */}
              <div className="flex flex-col gap-5 bg-secondary/40 p-8 ring-1 ring-inset ring-brass/30">
                <div className="flex items-baseline justify-between">
                  <span className="ledger-label text-brass">Pro</span>
                  <span className="font-display text-3xl font-medium tabular-nums">
                    {PRO_PRICING.month.price}
                    <span className="text-base font-normal text-muted-foreground">
                      {PRO_PRICING.month.suffix}
                    </span>
                  </span>
                </div>
                <p className="text-sm text-muted-foreground text-pretty">
                  Unlimited AI capture, the work-memory coach — goal evidence
                  analysis &amp; learning-to-skill synthesis — PDF exports, and
                  your company&rsquo;s own rubric. Annual{" "}
                  {PRO_PRICING.year.price}
                  {PRO_PRICING.year.suffix}, {PRO_PRICING.year.note}.
                </p>
              </div>
            </div>
          </Reveal>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button render={<Link href="/signup" />}>
              Start free
              <ArrowRight data-icon="inline-end" />
            </Button>
            <Button variant="outline" render={<Link href="/pricing" />}>
              See full pricing
            </Button>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Cancel anytime. Your record is never deleted on downgrade.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 border-t border-border/60">
        <div className="mx-auto w-full max-w-3xl px-4 py-20 sm:px-6 lg:py-24 lg:px-8">
          <div className="max-w-2xl">
            <p className="ledger-label">Quiet questions</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight sm:text-4xl">
              The things people ask before starting.
            </h2>
          </div>
          <div className="mt-10 flex flex-col">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group border-t border-border/70 py-5 first:border-t-0 [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-medium text-foreground">
                  {item.q}
                  <ArrowRight
                    className="size-4 shrink-0 text-brass transition-transform duration-200 group-open:rotate-90"
                    aria-hidden
                  />
                </summary>
                <p className="mt-3 max-w-2xl text-muted-foreground text-pretty">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section>
        <div className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6 lg:px-8">
          <Reveal className="relative flex flex-col items-center gap-6 overflow-hidden rounded-3xl bg-card px-6 py-16 text-center ring-1 ring-border shadow-archive">
            <span className="wp-grain" aria-hidden />
            <Seal className="relative size-14" />
            <h2 className="relative max-w-2xl font-display text-3xl font-medium tracking-tight text-balance text-letterpress sm:text-4xl">
              Start your year mid-year. The record doesn&rsquo;t care when you
              begin.
            </h2>
            <p className="relative max-w-xl text-muted-foreground text-pretty">
              Keep this week&rsquo;s win before it fades. That&rsquo;s the
              whole ask — December takes care of itself.
            </p>
            <hr className="rule-brass relative my-1 w-24" />
            <Button size="lg" className="relative" render={<Link href="/signup" />}>
              Start your year
              <ArrowRight data-icon="inline-end" />
            </Button>
          </Reveal>
        </div>
      </section>
    </>
  );
}
