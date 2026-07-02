import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Seal } from "@/components/brand";
import { CaptureCard } from "@/components/marketing/capture-card";
import { MonthMarker, Spine } from "@/components/marketing/timeline";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Example — from messy notes to career evidence",
  description:
    "See how a messy work recap becomes organized wins, goals, and learning — then a review-ready draft. Grounded in your own work, and always yours to review.",
  alternates: { canonical: "/example" },
};

function H({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-8 mb-3 font-display text-xl font-medium tracking-tight first:mt-0">
      {children}
    </h2>
  );
}

export default function ExampleBragDocPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge variant="brass">Example output</Badge>
          <p className="mt-2 text-sm text-muted-foreground">
            How twenty-second captures, kept across a year, become a
            review-ready draft. Yours stays grounded in your own work —
            and it&rsquo;s yours to review.
          </p>
        </div>
        <Button render={<Link href="/signup" />}>
          Start your own
          <ArrowRight data-icon="inline-end" />
        </Button>
      </div>

      {/* During the year → December: the capture that feeds the draft below */}
      <div className="relative mb-10">
        <Spine className="top-1.5 bottom-1.5 left-[5px]" />
        <div className="flex flex-col gap-8">
          <div>
            <MonthMarker month="During the year — captured in ~20s" />
            <CaptureCard
              className="mt-4 ml-7"
              paste="“shipped the onboarding rework today — drop-off was brutal, new flow looks way better. first-week activation 41% → 52%”"
              kept="Reduced onboarding drop-off · activation 41% → 52%"
              register="Win · Customer impact · one of 24 kept this year"
            />
          </div>
          <div>
            <MonthMarker month="December — review season" />
            <p className="mt-3 ml-7 text-sm text-muted-foreground text-pretty">
              One click turns the kept year into the draft below — grounded
              only in the captured wins, with missing numbers asked for, never
              invented.
            </p>
          </div>
        </div>
      </div>

      <Card>
        <CardContent className="prose-none leading-relaxed">
          {/* Archival letterhead */}
          <div className="mb-6 flex items-center justify-between border-b border-border/70 pb-4">
            <span className="inline-flex items-center gap-2">
              <Seal className="size-7" />
              <span className="ledger-label">Cookd · Generated draft</span>
            </span>
            <span className="ledger-label">2026 · H1</span>
          </div>
          <h1 className="font-display text-2xl font-medium tracking-tight">
            2026 H1 Performance Review — Jordan Rivera
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Senior Product Engineer · Northwind · Growth
          </p>

          <H>Executive summary</H>
          <p className="text-muted-foreground">
            Over the first half of 2026, I led work across customer impact,
            technical depth, collaboration, and mentorship — improving
            onboarding activation, resolving a production performance issue, and
            unblocking a cross-team integration, several backed by clear
            before-and-after numbers.
          </p>

          <H>Key accomplishments</H>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-muted-foreground">
            <li>
              <span className="font-medium text-foreground">
                Reduced onboarding drop-off
              </span>{" "}
              by reworking the first-run checklist — first-week activation up
              from 41% to 52%.
            </li>
            <li>
              <span className="font-medium text-foreground">
                Fixed a production performance issue
              </span>{" "}
              on a core page — p95 latency down ~38%.
            </li>
            <li>
              <span className="font-medium text-foreground">
                Streamlined the AI prompt flow
              </span>{" "}
              — token usage down 28% (~$3k/mo saved) with no measurable quality
              drop.
            </li>
            <li>
              <span className="font-medium text-foreground">
                Unblocked a cross-team API integration
              </span>{" "}
              — two teams unblocked and shipped roughly a week early.
            </li>
          </ul>

          <H>Impact by category</H>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-muted-foreground">
            <li>Customer impact — onboarding activation, urgent client launch</li>
            <li>Technical impact — performance fix, reusable components</li>
            <li>Collaboration — cross-team API unblock</li>
            <li>Mentorship — guided a teammate&rsquo;s first major feature</li>
          </ul>

          <H>Skills demonstrated</H>
          <p className="text-muted-foreground">
            product sense · data analysis · Postgres · debugging · design
            systems · cross-team collaboration · mentoring · prompt engineering
          </p>

          <H>Suggested self-review wording</H>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-muted-foreground">
            <li>
              &ldquo;I improved first-week activation from 41% to 52% by
              redesigning the onboarding checklist around the first key
              moment.&rdquo;
            </li>
            <li>
              &ldquo;I led a cross-team effort to resolve an API contract
              dispute, unblocking two teams ahead of deadline.&rdquo;
            </li>
          </ul>

          <p className="mt-4 rounded-lg bg-muted px-4 py-3 text-sm text-muted-foreground">
            Tip: where a result reads generally, add a concrete number, outcome,
            or quote to make it stronger.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
