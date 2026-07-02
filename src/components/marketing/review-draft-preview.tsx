import { ChevronDown, Sparkles } from "lucide-react";

import { Seal } from "@/components/brand";
import { Badge } from "@/components/ui/badge";

const ACCOMPLISHMENTS = [
  {
    lead: "Reduced onboarding drop-off",
    rest: "first-week activation up from 41% to 52%.",
  },
  {
    lead: "Fixed a production performance issue",
    rest: "p95 latency down ~38%.",
  },
  {
    lead: "Unblocked a cross-team integration",
    rest: "two teams shipped a week early.",
  },
  {
    lead: "Mentored a junior engineer",
    rest: "guided their first major feature to ship.",
  },
];

/**
 * The December payoff artifact: a condensed, stylized snapshot of the review
 * draft Cookd generates from a kept year. Mirrors the full `/example`.
 */
export function ReviewDraftPreview() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-card ring-1 ring-border shadow-archive">
      <span className="wp-grain" aria-hidden />
      <div className="relative flex items-center justify-between border-b border-border/70 bg-secondary/40 px-5 py-3">
        <span className="inline-flex items-center gap-2">
          <Seal className="size-6" />
          <span className="ledger-label">Cookd · Generated from your year</span>
        </span>
        <Badge variant="brass" className="gap-1.5">
          <Sparkles className="size-3" />
          AI
        </Badge>
      </div>
      <div className="relative flex flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-medium tracking-tight">
              2026 Performance Review
            </h3>
            <p className="ledger-label mt-1.5">Drafted from 24 kept wins</p>
          </div>
          {/* Tone chip — styled like a selector so it reads as adjustable. */}
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-foreground">
            <span className="text-muted-foreground">Tone</span>
            Professional
            <ChevronDown className="size-3 text-muted-foreground" aria-hidden />
          </span>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
          This year I shipped measurable improvements across reliability,
          onboarding, and team growth — several backed by clear
          before-and-after numbers.
        </p>
        <hr className="rule-brass" aria-hidden />
        <ul className="flex flex-col gap-2.5">
          {ACCOMPLISHMENTS.map((item) => (
            <li key={item.lead} className="flex gap-2.5 text-sm leading-snug">
              <span
                className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brass"
                aria-hidden
              />
              <span className="text-muted-foreground">
                <span className="font-medium text-foreground">{item.lead}</span>{" "}
                — {item.rest}
              </span>
            </li>
          ))}
        </ul>
        <p className="border-t border-border/70 pt-3 text-xs text-muted-foreground">
          Review draft · promotion-readiness report · resume bullets — grounded
          in the year you actually kept, exported to PDF.
        </p>
      </div>
    </div>
  );
}
