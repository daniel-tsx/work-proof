"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { CalendarCheck, Loader2, Save, Sparkles, Target, X } from "lucide-react";
import { toast } from "sonner";

import {
  runReadiness,
  saveReadinessReport,
  type ReadinessWin,
} from "@/lib/actions/readiness";
import type { CompetencyDef, ReadinessResult } from "@/lib/ai";
import {
  CAREER_LEVELS,
  CAREER_TRACKS,
  DEFAULT_RUBRIC_NAME,
  careerLevelLabel,
  careerTrackLabel,
  competencyLabel,
} from "@/lib/constants";
import { DatePickerField } from "@/components/app/form-date-picker";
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
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

type Option = { value: string; label: string };

export type RubricOption = {
  id: string;
  name: string;
  track: string;
  targetLevel: string;
};

/** A review cycle the analysis is scoped to (its linked wins, not a date range). */
export type CycleScope = {
  id: string;
  name: string;
  from: string;
  to: string;
};

type ResultMeta = {
  rubricName: string;
  track: string;
  level: string;
  defs: CompetencyDef[];
  /** The date range actually analyzed — snapshot so saving can't use newer,
   * un-analyzed input values. */
  from: string;
  to: string;
};

const COVERAGE: Record<string, { label: string; pct: number; strong: boolean }> = {
  strong: { label: "Strong", pct: 100, strong: true },
  some: { label: "Some", pct: 60, strong: true },
  thin: { label: "Thin", pct: 28, strong: false },
  none: { label: "No evidence", pct: 0, strong: false },
};

const DEFAULT_RUBRIC_VALUE = "__default__";

function PlainSelect({
  value,
  onValueChange,
  options,
}: {
  value: string;
  onValueChange: (v: string) => void;
  options: Option[];
}) {
  return (
    <Select
      items={options}
      value={value}
      onValueChange={(v) => onValueChange((v as string) ?? value)}
    >
      <SelectTrigger className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

/** Mirrors the analyzed result layout (header card + 4 competency cards). */
function ResultSkeleton() {
  return (
    <>
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-64 max-w-full" />
          <Skeleton className="mt-1.5 h-4 w-40" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-9 w-36" />
        </CardContent>
      </Card>
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-2.5 rounded-xl border p-4">
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <Skeleton className="h-2 w-full rounded-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        ))}
      </div>
    </>
  );
}

export function ReadinessTool({
  rubrics,
  canUseCustomRubrics,
  initialRubricId = "",
  initialFrom = "",
  initialTo = "",
  cycleScope,
}: {
  rubrics: RubricOption[];
  canUseCustomRubrics: boolean;
  initialRubricId?: string;
  initialFrom?: string;
  initialTo?: string;
  cycleScope?: CycleScope;
}) {
  const router = useRouter();
  const [analyzing, startAnalyzing] = useTransition();
  const [saving, startSaving] = useTransition();

  const [rubricId, setRubricId] = useState<string>(
    initialRubricId && rubrics.some((r) => r.id === initialRubricId)
      ? initialRubricId
      : "",
  );
  const [track, setTrack] = useState<string>(CAREER_TRACKS[0].value);
  const [level, setLevel] = useState<string>("senior");
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  // When set, the analysis is scoped to a review cycle's linked wins instead of
  // a date range. Clearing it falls back to the date inputs.
  const [cycleId, setCycleId] = useState(cycleScope?.id ?? "");

  const [result, setResult] = useState<ReadinessResult | null>(null);
  const [source, setSource] = useState<"ai" | "rules" | null>(null);
  const [wins, setWins] = useState<ReadinessWin[]>([]);
  const [markdown, setMarkdown] = useState("");
  const [meta, setMeta] = useState<ResultMeta | null>(null);

  const selectedRubric = rubrics.find((r) => r.id === rubricId);
  const blockedByPlan = Boolean(selectedRubric) && !canUseCustomRubrics;

  const rubricOptions: Option[] = [
    { value: DEFAULT_RUBRIC_VALUE, label: DEFAULT_RUBRIC_NAME },
    ...rubrics.map((r) => ({ value: r.id, label: r.name })),
  ];

  const titleById = useMemo(
    () => new Map(wins.map((w) => [w.id, w.title])),
    [wins],
  );
  const labelByKey = useMemo(
    () => new Map((meta?.defs ?? []).map((d) => [d.key, d.label])),
    [meta],
  );

  function analyze() {
    const usingCycle = Boolean(cycleId);
    // Date range only applies when not scoped to a cycle.
    const effFrom = usingCycle ? (cycleScope?.from ?? "") : from;
    const effTo = usingCycle ? (cycleScope?.to ?? "") : to;
    startAnalyzing(async () => {
      const res = await runReadiness({
        track,
        level,
        from: usingCycle ? "" : from,
        to: usingCycle ? "" : to,
        rubricId: rubricId || undefined,
        reviewCycleId: cycleId || undefined,
      } as never);
      if (!res.ok) {
        toast.error(res.error ?? "Couldn't run the analysis.");
        return;
      }
      setResult(res.readiness);
      setSource(res.source);
      setWins(res.wins);
      setMarkdown(res.markdown);
      setMeta({
        rubricName: res.rubricName,
        track: res.track,
        level: res.level,
        defs: res.competencies,
        from: effFrom,
        to: effTo,
      });
    });
  }

  function save() {
    if (!meta) return;
    startSaving(async () => {
      const selectedWinIds = [
        ...new Set(result?.competencies.flatMap((c) => c.evidenceWinIds) ?? []),
      ];
      const base = `Promotion readiness — ${careerLevelLabel(meta.level)} (${careerTrackLabel(meta.track)})`;
      const title =
        meta.rubricName === DEFAULT_RUBRIC_NAME
          ? base
          : `${base} · ${meta.rubricName}`;
      const res = await saveReadinessReport({
        title,
        content: markdown,
        dateRangeStart: meta.from,
        dateRangeEnd: meta.to,
        selectedWinIds,
      });
      if (!res.ok) {
        toast.error("Couldn't save the report.");
        return;
      }
      toast.success("Saved to Brag docs.");
      router.push(`/brag-docs/${res.id}`);
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
      <div className="flex flex-col gap-6 lg:sticky lg:top-20 lg:self-start">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Target</CardTitle>
            <CardDescription>
              Pick a rubric and the level you&rsquo;re building a case for.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Field>
              <FieldLabel>Rubric</FieldLabel>
              <PlainSelect
                value={rubricId || DEFAULT_RUBRIC_VALUE}
                onValueChange={(v) =>
                  setRubricId(v === DEFAULT_RUBRIC_VALUE ? "" : v)
                }
                options={rubricOptions}
              />
            </Field>

            {selectedRubric ? (
              <Field>
                <FieldLabel>Target</FieldLabel>
                <p className="text-sm text-muted-foreground">
                  {careerLevelLabel(selectedRubric.targetLevel)} ·{" "}
                  {careerTrackLabel(selectedRubric.track)} — from this
                  rubric&rsquo;s competencies.
                </p>
              </Field>
            ) : (
              <>
                <Field>
                  <FieldLabel>Track</FieldLabel>
                  <PlainSelect
                    value={track}
                    onValueChange={setTrack}
                    options={CAREER_TRACKS.map((t) => ({
                      value: t.value,
                      label: t.label,
                    }))}
                  />
                </Field>
                <Field>
                  <FieldLabel>Target level</FieldLabel>
                  <PlainSelect
                    value={level}
                    onValueChange={setLevel}
                    options={CAREER_LEVELS.map((l) => ({
                      value: l.value,
                      label: l.label,
                    }))}
                  />
                </Field>
              </>
            )}

            {cycleId && cycleScope ? (
              <Field>
                <FieldLabel>Scope</FieldLabel>
                <div className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm">
                  <span className="flex items-center gap-1.5 truncate">
                    <CalendarCheck className="size-3.5 shrink-0 text-muted-foreground" />
                    <span className="truncate">
                      Wins in &ldquo;{cycleScope.name}&rdquo;
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setCycleId("")}
                    className="shrink-0 text-muted-foreground hover:text-foreground"
                    aria-label="Clear review-cycle scope"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </Field>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <DatePickerField
                  name="from"
                  label="From"
                  value={from}
                  onChange={setFrom}
                />
                <DatePickerField
                  name="to"
                  label="To"
                  value={to}
                  onChange={setTo}
                />
              </div>
            )}
          </CardContent>
        </Card>

        {blockedByPlan ? (
          <ProUpgradeCard
            title="Custom rubrics are Pro"
            description="Analyzing against a saved rubric requires Pro. The default Cookd rubric stays free."
          />
        ) : (
          <Button size="lg" onClick={analyze} disabled={analyzing}>
            {analyzing ? (
              <Loader2 className="animate-spin" data-icon="inline-start" />
            ) : (
              <Target data-icon="inline-start" />
            )}
            Analyze readiness
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-6">
        {analyzing ? (
          <ResultSkeleton />
        ) : !result || !meta ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <div className="mb-2 flex size-9 items-center justify-center rounded-lg bg-muted text-foreground">
                <Target className="size-4" />
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="ledger-label">Readiness</span>
                <p className="font-heading text-base font-medium">
                  Nothing analyzed yet
                </p>
              </div>
              <p className="max-w-md text-sm text-muted-foreground">
                Choose a target level and analyze. We&rsquo;ll map your captured
                wins onto the competencies a promotion case needs, show where
                you&rsquo;re strong, and name the gaps — grounded only in your own
                evidence.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1.5">
                    <CardTitle className="text-base">
                      Readiness for {careerLevelLabel(meta.level)} (
                      {careerTrackLabel(meta.track)})
                    </CardTitle>
                    <CardDescription>
                      Rubric: {meta.rubricName}
                      {result.summary ? ` — ${result.summary}` : ""}
                    </CardDescription>
                  </div>
                  <Badge variant="brass" className="shrink-0 gap-1.5">
                    <Sparkles className="size-3.5" />
                    {source === "ai" ? "AI analysis" : "Keyword mapping"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <Button onClick={save} disabled={saving} variant="outline">
                  {saving ? (
                    <Loader2 className="animate-spin" data-icon="inline-start" />
                  ) : (
                    <Save data-icon="inline-start" />
                  )}
                  Save as report
                </Button>
              </CardContent>
            </Card>

            <div className="grid gap-4 sm:grid-cols-2">
              {result.competencies.map((c) => {
                const cov = COVERAGE[c.coverage];
                const titles = c.evidenceWinIds
                  .map((id) => titleById.get(id))
                  .filter(Boolean) as string[];
                return (
                  <div
                    key={c.key}
                    className="flex flex-col gap-2.5 rounded-xl border p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium leading-snug">
                        {labelByKey.get(c.key) ?? competencyLabel(c.key)}
                      </span>
                      <Badge variant={cov.strong ? "secondary" : "outline"}>
                        {cov.label}
                      </Badge>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${cov.pct}%` }}
                      />
                    </div>
                    {c.gap && (
                      <p className="text-sm text-muted-foreground">{c.gap}</p>
                    )}
                    {c.suggestion && (
                      <p className="text-sm">
                        <span className="text-muted-foreground">Next: </span>
                        {c.suggestion}
                      </p>
                    )}
                    {titles.length > 0 && (
                      <p className="text-xs text-muted-foreground">
                        Evidence: {titles.join(" · ")}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
