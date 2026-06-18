"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Loader2, Save, Sparkles, Target } from "lucide-react";
import { toast } from "sonner";

import {
  runReadiness,
  saveReadinessReport,
  type ReadinessWin,
} from "@/lib/actions/readiness";
import type { ReadinessResult } from "@/lib/ai";
import {
  CAREER_LEVELS,
  CAREER_TRACKS,
  careerLevelLabel,
  careerTrackLabel,
  competencyLabel,
} from "@/lib/constants";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Option = { value: string; label: string };

const COVERAGE: Record<string, { label: string; pct: number; strong: boolean }> = {
  strong: { label: "Strong", pct: 100, strong: true },
  some: { label: "Some", pct: 60, strong: true },
  thin: { label: "Thin", pct: 28, strong: false },
  none: { label: "No evidence", pct: 0, strong: false },
};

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

export function ReadinessTool() {
  const router = useRouter();
  const [analyzing, startAnalyzing] = useTransition();
  const [saving, startSaving] = useTransition();

  const [track, setTrack] = useState<string>(CAREER_TRACKS[0].value);
  const [level, setLevel] = useState<string>("senior");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [result, setResult] = useState<ReadinessResult | null>(null);
  const [source, setSource] = useState<"ai" | "rules" | null>(null);
  const [wins, setWins] = useState<ReadinessWin[]>([]);
  const [markdown, setMarkdown] = useState("");

  const titleById = useMemo(
    () => new Map(wins.map((w) => [w.id, w.title])),
    [wins],
  );

  function analyze() {
    startAnalyzing(async () => {
      const res = await runReadiness({ track, level, from, to } as never);
      if (!res.ok) {
        toast.error(res.error ?? "Couldn't run the analysis.");
        return;
      }
      setResult(res.readiness);
      setSource(res.source);
      setWins(res.wins);
      setMarkdown(res.markdown);
    });
  }

  function save() {
    startSaving(async () => {
      const selectedWinIds = [
        ...new Set(result?.competencies.flatMap((c) => c.evidenceWinIds) ?? []),
      ];
      const res = await saveReadinessReport({
        title: `Promotion readiness — ${careerLevelLabel(level)} (${careerTrackLabel(track)})`,
        content: markdown,
        dateRangeStart: from,
        dateRangeEnd: to,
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
              Pick the level you&rsquo;re building a case for.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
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
            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel htmlFor="from">From</FieldLabel>
                <Input
                  id="from"
                  type="date"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="to">To</FieldLabel>
                <Input
                  id="to"
                  type="date"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                />
              </Field>
            </div>
          </CardContent>
        </Card>

        <Button size="lg" onClick={analyze} disabled={analyzing}>
          {analyzing ? (
            <Loader2 className="animate-spin" data-icon="inline-start" />
          ) : (
            <Target data-icon="inline-start" />
          )}
          Analyze readiness
        </Button>
      </div>

      <div className="flex flex-col gap-6">
        {!result ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <Target className="size-8 text-muted-foreground" />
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
                      Readiness for {careerLevelLabel(level)} (
                      {careerTrackLabel(track)})
                    </CardTitle>
                    {result.summary && (
                      <CardDescription>{result.summary}</CardDescription>
                    )}
                  </div>
                  <Badge variant="secondary" className="shrink-0 gap-1.5">
                    <Sparkles className="size-3.5" />
                    {source === "ai" ? "AI analysis" : "Category mapping"}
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
                        {competencyLabel(c.key)}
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
