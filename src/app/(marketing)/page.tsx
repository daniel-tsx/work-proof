import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  FileText,
  Goal,
  GraduationCap,
  Inbox,
  PenLine,
  Plus,
  Sparkles,
  TrendingUp,
  Trophy,
} from "lucide-react";

import { HeroSeal } from "@/components/marketing/hero-seal";
import { ProductPreview } from "@/components/marketing/product-preview";
import { ReviewDraftPreview } from "@/components/marketing/review-draft-preview";
import { Counter } from "@/components/motion/counter";
import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Seal } from "@/components/brand";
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
    a: "Cookd is single-user by design — no team sharing and no required integrations. AI features can be turned off entirely, and even with AI on, it only ever uses your own captured work.",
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
    a: "A doc or spreadsheet is easy to start and easy to abandon. An AI chat is great for a one-off answer but turns into a messy, scattered thread you can't maintain. Cookd gives that AI structure and continuity — your wins, goals, learning, and evidence stay organized and owned by you, ready to become review drafts, promotion-readiness reports, and resume bullets.",
  },
  {
    q: "Does it work without AI?",
    a: "Yes. Every AI feature has a deterministic fallback, so the whole product is usable without an API key. AI is an enhancement, not a requirement.",
  },
  {
    q: "How much does it cost?",
    a: `Cookd is free to start — unlimited wins, goals, and learning entries, ${FREE_AI_MONTHLY_LIMIT} AI generations a month, and readiness against the default rubric. Pro is ${PRO_PRICING.month.price}${PRO_PRICING.month.suffix} (or ${PRO_PRICING.year.price}${PRO_PRICING.year.suffix}) and adds unlimited AI capture plus the work-memory coach — goal evidence analysis, learning-to-skill synthesis, premium exports, and custom company rubrics.`,
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. Cancel from your account and keep Pro until the end of your billing period, then move to the Free plan. Your wins and documents are never deleted when you downgrade.",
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

const STATS = [
  { value: 7, suffix: "", label: "Ways to use your record" },
  { value: 4, suffix: "", label: "Brag-doc formats" },
  { value: 100, suffix: "%", label: "Private to you" },
];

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
    title: "Capture the recap",
    body: "Paste a messy note or recap — AI sorts it into wins, goals, and learning you review before anything is saved.",
  },
  {
    icon: Sparkles,
    title: "Strengthen with AI",
    body: "Grounded AI sharpens wins, reads your goal evidence, and turns learning into skill growth — drawn from your work, always yours to review.",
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
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:py-28 lg:px-8">
          <div className="flex flex-col gap-6">
            <Reveal as="div" y={10}>
              <span className="inline-flex items-center gap-2 ledger-label">
                <span className="h-px w-6 bg-brass" />
                Your private work memory
              </span>
            </Reveal>
            <Reveal as="h1" delay={0.08}>
              <span className="font-display text-5xl leading-[1.04] font-medium tracking-tight text-balance text-letterpress sm:text-6xl">
                You cook at work.{" "}
                <em className="font-normal text-primary not-italic">
                  Keep the receipts.
                </em>
              </span>
            </Reveal>
            <Reveal as="p" delay={0.16}>
              <span className="block max-w-xl text-lg text-muted-foreground text-pretty">
                Cookd is your private work memory — wins, goals, learning, and
                the evidence behind them. Capture the messy version in seconds,
                and Cookd keeps it structured and ready for reviews, promotions,
                and resumes.
              </span>
            </Reveal>
            <Reveal as="div" delay={0.24} className="flex flex-col gap-3 sm:flex-row">
              <Button size="lg" render={<Link href="/signup" />}>
                Start your record
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button size="lg" variant="outline" render={<Link href="/example" />}>
                See an example
              </Button>
            </Reveal>
            <Reveal as="p" delay={0.32}>
              <span className="block text-sm text-muted-foreground">
                Private by default. Come back weekly, biweekly, or whenever
                something meaningful happens — Cookd keeps the thread.
              </span>
            </Reveal>
          </div>

          <HeroSeal />
        </div>
      </section>

      {/* Stats band */}
      <section className="border-y border-border/60 bg-secondary/30">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 divide-y divide-border/60 px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center gap-1.5 px-6 py-8 text-center sm:py-10"
            >
              <span className="font-display text-4xl font-medium tracking-tight tabular-nums">
                <Counter value={stat.value} suffix={stat.suffix} />
              </span>
              <span className="ledger-label">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Real work → real evidence */}
      <section className="border-b border-border/60">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-28 lg:px-8">
          <Reveal className="flex flex-col gap-5">
            <p className="ledger-label">From real work to real evidence</p>
            <h2 className="font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              You fixed a production bug. Mentored a junior dev. Improved
              onboarding. Unblocked a client for sales.
            </h2>
            <p className="max-w-md text-lg text-muted-foreground text-pretty">
              It all counts — and most of it fades by review time. Cookd turns
              those into{" "}
              <span className="text-foreground">review-ready evidence</span>.
            </p>
            <Button
              variant="outline"
              className="w-fit"
              render={<Link href="/example" />}
            >
              See the full draft
              <ArrowRight data-icon="inline-end" />
            </Button>
          </Reveal>
          <Reveal delay={0.1}>
            <ReviewDraftPreview />
          </Reveal>
        </div>
      </section>

      {/* Problem */}
      <section id="why" className="scroll-mt-24 border-b border-border/60">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:py-28 lg:px-8">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="ledger-label">Why it matters</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              Good self-advocacy needs evidence, not last-minute memory.
            </h2>
            <p className="mt-4 max-w-md text-muted-foreground text-pretty">
              Most people cook far more than they can recall under pressure.
              Cookd makes sure the receipts are already there.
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

      {/* How it works */}
      <section id="how" className="scroll-mt-24 border-b border-border/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28 lg:px-8">
          <div className="max-w-2xl">
            <p className="ledger-label">How it works</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight sm:text-4xl">
              A calm, repeatable habit — not another thing to dread.
            </h2>
          </div>
          <div className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <Reveal
                key={step.title}
                delay={i * 0.08}
                className="flex flex-col gap-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground ring-1 ring-brass/20">
                    <step.icon className="size-5" />
                  </div>
                  <span className="font-display text-3xl font-medium tabular-nums text-border">
                    0{i + 1}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-display text-lg font-medium">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground text-pretty">
                    {step.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* What Cookd keeps */}
      <section className="border-b border-border/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28 lg:px-8">
          <div className="max-w-2xl">
            <p className="ledger-label">More than a brag doc</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              Save the context behind your achievements.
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

      {/* Product preview */}
      <section className="border-b border-border/60 bg-secondary/30">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-28 lg:px-8">
          <Reveal className="flex flex-col gap-5">
            <p className="ledger-label">A calm home for your impact</p>
            <h2 className="font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              Everything in one private, well-kept record.
            </h2>
            <p className="max-w-md text-muted-foreground text-pretty">
              No more digging through old messages and docs. Your wins, your
              patterns, and your evidence — organized and ready the moment you
              need to make your case.
            </p>
            <Button
              variant="outline"
              className="w-fit"
              render={<Link href="/signup" />}
            >
              Start your record
              <ArrowRight data-icon="inline-end" />
            </Button>
          </Reveal>
          <Reveal delay={0.1}>
            <ProductPreview />
          </Reveal>
        </div>
      </section>

      {/* Use cases */}
      <section className="border-b border-border/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-24 lg:px-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="ledger-label">One record, many moments</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight sm:text-4xl">
                Ready whenever you need to make your case.
              </h2>
            </div>
            <div className="flex flex-wrap gap-2.5 lg:max-w-md lg:justify-end">
              {USE_CASES.map((use) => (
                <Badge
                  key={use}
                  variant="outline"
                  className="bg-card px-3.5 py-1.5 text-sm"
                >
                  {use}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why Cookd — differentiation */}
      <section className="border-b border-border/60">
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
                  Brag-doc apps list achievements and stop there. Cookd keeps the
                  context around them — goals, learning, skills, evidence links,
                  projects, and review cycles — so you understand what your work{" "}
                  <span className="text-foreground">proves</span>, not just what
                  happened.
                </p>
              </div>
              <div className="flex flex-col gap-3 bg-card p-8">
                <p className="ledger-label text-brass">Why not just an AI chat?</p>
                <p className="text-muted-foreground text-pretty">
                  You can paste work notes into a chatbot, but threads get messy,
                  scattered, and hard to maintain. Cookd is AI-assisted{" "}
                  <span className="text-foreground">structure</span>{" "}for your
                  career evidence — organized into wins, goals, skills, and
                  promotion-ready proof that&rsquo;s yours to keep.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Pricing */}
      <section
        id="pricing"
        className="scroll-mt-24 border-b border-border/60 bg-secondary/30"
      >
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28 lg:px-8">
          <div className="max-w-2xl">
            <p className="ledger-label">Pricing</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              Free to keep your record. Pro for when it counts.
            </h2>
            <p className="mt-4 max-w-xl text-muted-foreground text-pretty">
              Capturing your work by hand is always free. Pro is the AI
              work-memory coach you reach for right before a review or promotion.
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
                <ul className="flex flex-col gap-2.5 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    Unlimited wins, goals &amp; learning
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    {FREE_AI_MONTHLY_LIMIT} AI generations a month
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    Readiness against the default rubric
                  </li>
                </ul>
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
                <ul className="flex flex-col gap-2.5 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-brass" />
                    <span>
                      <span className="font-medium text-foreground">
                        Unlimited AI capture
                      </span>{" "}
                      — messy recaps into wins, goals &amp; learning, no ceiling
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-brass" />
                    <span>
                      <span className="font-medium text-foreground">
                        Work-memory coach
                      </span>{" "}
                      — goal evidence analysis &amp; learning-to-skill synthesis
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-brass" />
                    <span>
                      <span className="font-medium text-foreground">
                        Premium exports + custom rubrics
                      </span>{" "}
                      — PDF, formatted copy &amp; your company&rsquo;s levels
                    </span>
                  </li>
                </ul>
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
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 border-b border-border/60">
        <div className="mx-auto w-full max-w-3xl px-4 py-20 sm:px-6 lg:py-24 lg:px-8">
          <div className="max-w-2xl">
            <p className="ledger-label">Questions</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight sm:text-4xl">
              Honest answers before you sign up.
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
                  <Plus className="size-5 shrink-0 text-brass transition-transform duration-200 group-open:rotate-45" />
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
              Be ready for review season — save the work you&rsquo;ll need
              before you forget it.
            </h2>
            <p className="relative max-w-xl text-muted-foreground text-pretty">
              Start a private record of your impact today. It takes a minute, and
              your future self will thank you.
            </p>
            <hr className="rule-brass relative my-1 w-24" />
            <Button size="lg" className="relative" render={<Link href="/signup" />}>
              Start your record
              <ArrowRight data-icon="inline-end" />
            </Button>
          </Reveal>
        </div>
      </section>
    </>
  );
}
