"use client";

import { useState, useTransition } from "react";
import {
  Copy,
  FileText,
  ListChecks,
  Loader2,
  Sparkles,
  Target,
} from "lucide-react";
import { toast } from "sonner";

import {
  analyzeGoalEvidenceAction,
  generateGoalSummaryAction,
  mapGoalToCompetencies,
} from "@/lib/actions/goals";
import type { CompetencyDef, GoalEvidenceResult, ReadinessResult } from "@/lib/ai";
import { DEFAULT_RUBRIC_NAME, competencyLabel } from "@/lib/constants";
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

type LinkedWin = { id: string; title: string };
type RubricOption = { id: string; name: string };

const STRENGTH: Record<
  GoalEvidenceResult["strength"],
  { label: string; variant: "secondary" | "outline" }
> = {
  strong: { label: "Strong evidence", variant: "secondary" },
  some: { label: "Some evidence", variant: "secondary" },
  thin: { label: "Thin evidence", variant: "outline" },
  none: { label: "No evidence yet", variant: "outline" },
};

const COVERAGE: Record<string, { label: string; variant: "secondary" | "outline" }> = {
  strong: { label: "Strong", variant: "secondary" },
  some: { label: "Some", variant: "secondary" },
  thin: { label: "Thin", variant: "outline" },
  none: { label: "None", variant: "outline" },
};

const DEFAULT_RUBRIC_VALUE = "__default__";

export function GoalCoachPanel({
  goalId,
  canAnalyze,
  canMapEvidence,
  linkedWins,
  rubrics,
}: {
  goalId: string;
  canAnalyze: boolean;
  canMapEvidence: boolean;
  linkedWins: LinkedWin[];
  rubrics: RubricOption[];
}) {
  const [evidence, setEvidence] = useState<GoalEvidenceResult | null>(null);
  const [evidenceSource, setEvidenceSource] = useState<"ai" | "rules" | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [summarySource, setSummarySource] = useState<"ai" | "template" | null>(null);
  const [map, setMap] = useState<ReadinessResult | null>(null);
  const [mapDefs, setMapDefs] = useState<CompetencyDef[]>([]);
  const [mapSource, setMapSource] = useState<"ai" | "rules" | null>(null);
  const [rubricSel, setRubricSel] = useState<string>(DEFAULT_RUBRIC_VALUE);
  const [analyzing, startAnalyzing] = useTransition();
  const [summarizing, startSummarizing] = useTransition();
  const [mapping, startMapping] = useTransition();

  const titleById = new Map(linkedWins.map((w) => [w.id, w.title]));
  const labelByKey = new Map(mapDefs.map((d) => [d.key, d.label]));

  if (!canAnalyze && !canMapEvidence) {
    return (
      <ProUpgradeCard
        title="Goal coach is Pro"
        description="Upgrade to analyze how well your wins evidence this goal, generate a review-ready summary, and map it onto promotion competencies. Your goals stay editable for free."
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

  function runMap() {
    startMapping(async () => {
      const rubricId =
        rubricSel === DEFAULT_RUBRIC_VALUE ? undefined : rubricSel;
      const res = await mapGoalToCompetencies(goalId, rubricId);
      if (!res.ok) {
        toast.error(res.error ?? "Couldn't map this goal.");
        return;
      }
      setMap(res.readiness);
      setMapDefs(res.competencies);
      setMapSource(res.source);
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

  const rubricOptions = [
    { value: DEFAULT_RUBRIC_VALUE, label: DEFAULT_RUBRIC_NAME },
    ...rubrics.map((r) => ({ value: r.id, label: r.name })),
  ];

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
        {canAnalyze && (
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
        )}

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

        {canMapEvidence && (
          <>
            <Separator />
            <div className="flex flex-col gap-3">
              <span className="ledger-label">Promotion competencies</span>
              <div className="flex flex-wrap items-center gap-2">
                {rubrics.length > 0 && (
                  <Select
                    items={rubricOptions}
                    value={rubricSel}
                    onValueChange={(v) => setRubricSel((v as string) ?? rubricSel)}
                  >
                    <SelectTrigger className="w-56">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {rubricOptions.map((o) => (
                          <SelectItem key={o.value} value={o.value}>
                            {o.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
                <Button onClick={runMap} disabled={mapping} variant="outline">
                  {mapping ? (
                    <Loader2 className="animate-spin" data-icon="inline-start" />
                  ) : (
                    <ListChecks data-icon="inline-start" />
                  )}
                  Map to competencies
                </Button>
              </div>

              {map && (
                <div className="flex flex-col gap-2">
                  {map.summary && (
                    <p className="text-sm text-muted-foreground">{map.summary}</p>
                  )}
                  <div className="flex items-center gap-2">
                    <Badge variant="brass" className="gap-1.5">
                      <Sparkles className="size-3" />
                      {mapSource === "ai" ? "AI mapping" : "Keyword mapping"}
                    </Badge>
                  </div>
                  <ul className="flex flex-col gap-2">
                    {map.competencies.map((c) => {
                      const cov = COVERAGE[c.coverage] ?? COVERAGE.none;
                      const titles = c.evidenceWinIds
                        .map((id) => titleById.get(id))
                        .filter(Boolean) as string[];
                      return (
                        <li
                          key={c.key}
                          className="flex flex-col gap-1 rounded-lg border p-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium leading-snug">
                              {labelByKey.get(c.key) ?? competencyLabel(c.key)}
                            </span>
                            <Badge variant={cov.variant}>{cov.label}</Badge>
                          </div>
                          {titles.length > 0 && (
                            <p className="text-xs text-muted-foreground">
                              Evidence: {titles.join(" · ")}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
