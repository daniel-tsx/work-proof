"use client";

import { useState, useTransition } from "react";
import { Copy, FileText, Loader2, Sparkles, Target } from "lucide-react";
import { toast } from "sonner";

import {
  analyzeGoalEvidenceAction,
  generateGoalSummaryAction,
} from "@/lib/actions/goals";
import type { GoalEvidenceResult } from "@/lib/ai";
import { Markdown } from "@/components/brag-docs/markdown";
import { ProUpgradeCard } from "@/components/billing/pro-upgrade-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

type LinkedWin = { id: string; title: string };

const STRENGTH: Record<
  GoalEvidenceResult["strength"],
  { label: string; variant: "secondary" | "outline" }
> = {
  strong: { label: "Strong evidence", variant: "secondary" },
  some: { label: "Some evidence", variant: "secondary" },
  thin: { label: "Thin evidence", variant: "outline" },
  none: { label: "No evidence yet", variant: "outline" },
};

export function GoalCoachPanel({
  goalId,
  canAnalyze,
  linkedWins,
}: {
  goalId: string;
  canAnalyze: boolean;
  linkedWins: LinkedWin[];
}) {
  const [evidence, setEvidence] = useState<GoalEvidenceResult | null>(null);
  const [evidenceSource, setEvidenceSource] = useState<"ai" | "rules" | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [summarySource, setSummarySource] = useState<"ai" | "template" | null>(null);
  const [analyzing, startAnalyzing] = useTransition();
  const [summarizing, startSummarizing] = useTransition();

  const titleById = new Map(linkedWins.map((w) => [w.id, w.title]));

  if (!canAnalyze) {
    return (
      <ProUpgradeCard
        title="Goal coach is Pro"
        description="Upgrade to analyze how well your wins evidence this goal and generate a review-ready summary. Your goals stay editable for free."
      />
    );
  }

  function analyze() {
    startAnalyzing(async () => {
      const res = await analyzeGoalEvidenceAction(goalId);
      if (!res.ok) {
        toast.error(res.error ?? "Couldn't analyze this goal.");
        return;
      }
      setEvidence(res.evidence);
      setEvidenceSource(res.source);
    });
  }

  function summarize() {
    startSummarizing(async () => {
      const res = await generateGoalSummaryAction(goalId);
      if (!res.ok) {
        toast.error(res.error ?? "Couldn't generate a summary.");
        return;
      }
      setSummary(res.content);
      setSummarySource(res.source);
    });
  }

  async function copySummary() {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(summary);
      toast.success("Summary copied.");
    } catch {
      toast.error("Couldn't copy to clipboard.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="size-4 text-brass" />
          Goal coach
        </CardTitle>
        <CardDescription>
          Grounded in your linked wins — nothing is invented.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-2">
          <Button onClick={analyze} disabled={analyzing} variant="outline">
            {analyzing ? (
              <Loader2 className="animate-spin" data-icon="inline-start" />
            ) : (
              <Target data-icon="inline-start" />
            )}
            Analyze evidence
          </Button>
          <Button onClick={summarize} disabled={summarizing} variant="outline">
            {summarizing ? (
              <Loader2 className="animate-spin" data-icon="inline-start" />
            ) : (
              <FileText data-icon="inline-start" />
            )}
            Generate summary
          </Button>
        </div>

        {evidence && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <span className="ledger-label">Evidence read</span>
              <div className="flex items-center gap-2">
                <Badge variant={STRENGTH[evidence.strength].variant}>
                  {STRENGTH[evidence.strength].label}
                </Badge>
                <Badge variant="brass" className="gap-1.5">
                  <Sparkles className="size-3" />
                  {evidenceSource === "ai" ? "AI" : "Heuristic"}
                </Badge>
              </div>
            </div>
            {evidence.assessment && (
              <p className="leading-relaxed">{evidence.assessment}</p>
            )}
            {evidence.supportingWinIds.length > 0 && (
              <p className="text-sm text-muted-foreground">
                <span className="text-foreground">Supporting wins: </span>
                {evidence.supportingWinIds
                  .map((id) => titleById.get(id))
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
            {evidence.gaps.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <span className="ledger-label">Gaps</span>
                <ul className="flex flex-col gap-1.5 text-sm">
                  {evidence.gaps.map((gap, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-muted-foreground">•</span>
                      <span>{gap}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {evidence.nextSteps.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <span className="ledger-label">Next steps</span>
                <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
                  {evidence.nextSteps.map((step, i) => (
                    <li key={i} className="flex gap-2">
                      <span>•</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {summary && (
          <>
            <Separator />
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <span className="ledger-label">Summary</span>
                <div className="flex items-center gap-2">
                  <Badge variant="brass" className="gap-1.5">
                    <Sparkles className="size-3" />
                    {summarySource === "ai" ? "AI" : "Template"}
                  </Badge>
                  <Button variant="ghost" size="sm" onClick={copySummary}>
                    <Copy data-icon="inline-start" />
                    Copy
                  </Button>
                </div>
              </div>
              <div className="rounded-lg border p-4">
                <Markdown content={summary} />
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
