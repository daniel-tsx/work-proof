import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Seal } from "@/components/brand";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Example brag doc",
  description:
    "A sample performance-review draft generated from a handful of captured wins.",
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
            Generated from a handful of sample wins. Yours stays grounded in
            your own work — nothing is invented.
          </p>
        </div>
        <Button render={<Link href="/signup" />}>
          Start your own
          <ArrowRight data-icon="inline-end" />
        </Button>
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
