"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";

import { createWinsBulk, draftBackfill } from "@/lib/actions/wins";
import { IMPACT_CATEGORIES } from "@/lib/constants";
import { today } from "@/lib/format";
import type { WinInput } from "@/lib/validators/win";
import { DatePickerField } from "@/components/app/form-date-picker";
import { SealLoader } from "@/components/app/seal-loader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type Option = { id: string; name: string };
type Period = { from: string; to: string };

// A draft row: the fields we surface for editing, plus the STAR/impact details
// the AI captured (carried silently — refined later in the normal win editor).
type DraftRow = {
  include: boolean;
  title: string;
  impactSummary: string;
  impactCategory: string;
  winDate: string;
  situation: string;
  action: string;
  result: string;
  impactMetric: string;
  skills: string;
  peopleInvolved: string;
};

const categoryOptions = IMPACT_CATEGORIES as readonly { value: string; label: string }[];

export function BackfillTool({
  cycles,
  defaultPeriod,
}: {
  cycles: Option[];
  defaultPeriod: Period;
}) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [period, setPeriod] = useState<Period>(defaultPeriod);
  const [cycleId, setCycleId] = useState("none");
  const [rows, setRows] = useState<DraftRow[] | null>(null);
  const [source, setSource] = useState<"ai" | "heuristic" | null>(null);
  const [drafting, startDraft] = useTransition();
  const [saving, startSave] = useTransition();

  const cycleOptions = [
    { value: "none", label: "No review cycle" },
    ...cycles.map((c) => ({ value: c.id, label: c.name })),
  ];

  function updateRow(i: number, patch: Partial<DraftRow>) {
    setRows((prev) =>
      prev ? prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)) : prev,
    );
  }

  function handleDraft() {
    startDraft(async () => {
      const res = await draftBackfill({ text });
      if (!res.ok) {
        toast.error(res.error ?? "Couldn't draft from that. Try editing the text.");
        return;
      }
      if (res.drafts.length === 0) {
        toast.error("We couldn't find distinct wins in that. Try adding more detail.");
        return;
      }
      setRows(
        res.drafts.map((d) => ({
          include: true,
          title: d.title ?? "",
          impactSummary: d.impactSummary ?? "",
          impactCategory: d.impactCategory ?? "delivery",
          winDate: period.to || today(),
          situation: d.situation ?? "",
          action: d.action ?? "",
          result: d.result ?? "",
          impactMetric: d.impactMetric ?? "",
          skills: d.skills ?? "",
          peopleInvolved: d.peopleInvolved ?? "",
        })),
      );
      setSource(res.source);
      toast.success(
        res.source === "ai"
          ? `Drafted ${res.drafts.length} wins — review every one before saving.`
          : `Split into ${res.drafts.length} drafts from your notes — fill in the details.`,
      );
    });
  }

  function handleSave() {
    if (!rows) return;
    const included = rows.filter((r) => r.include);
    if (included.length === 0) {
      toast.error("Select at least one win to save.");
      return;
    }
    if (included.some((r) => !r.title.trim() || !r.winDate)) {
      toast.error("Every selected win needs a title and a date.");
      return;
    }

    const payload: WinInput[] = included.map((r) => ({
      title: r.title.trim(),
      winDate: r.winDate,
      projectId: "none",
      reviewCycleId: cycleId,
      roleContext: "",
      situation: r.situation,
      action: r.action,
      result: r.result,
      impactSummary: r.impactSummary,
      impactCategory: r.impactCategory as WinInput["impactCategory"],
      impactMetric: r.impactMetric,
      skills: r.skills,
      peopleInvolved: r.peopleInvolved,
      evidenceLinks: "",
      notes: "",
      isPrivate: true,
      strengthScore: "none",
    }));

    startSave(async () => {
      const res = await createWinsBulk({ wins: payload });
      if (!res.ok) {
        toast.error("Couldn't save these wins. Please try again.");
        return;
      }
      toast.success(
        `Saved ${res.count} ${res.count === 1 ? "win" : "wins"} to your archive.`,
      );
      setText("");
      setPeriod(defaultPeriod);
      setCycleId("none");
      setRows(null);
      setSource(null);
      router.push("/wins");
      router.refresh();
    });
  }

  if (drafting) {
    return <SealLoader label="Reading your recap" className="min-h-[40vh]" />;
  }

  // --- Review step ---------------------------------------------------------
  if (rows) {
    const includedCount = rows.filter((r) => r.include).length;
    return (
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <Badge variant="brass" className="gap-1.5">
            <Sparkles className="size-3.5" />
            {source === "ai" ? "Drafted with AI" : "Drafted from your notes"}
          </Badge>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setRows(null);
              setSource(null);
            }}
          >
            Start over
          </Button>
        </div>

        <p className="text-sm text-muted-foreground">
          {rows.length} {rows.length === 1 ? "draft" : "drafts"} — uncheck any you
          don&rsquo;t want, tweak the essentials, and save. You can refine the full
          details on each win afterwards.
        </p>

        <div className="flex flex-col gap-4">
          {rows.map((row, i) => {
            const details = [row.situation, row.action, row.result]
              .filter(Boolean)
              .join(" · ");
            return (
              <Card key={i} data-included={row.include} className="data-[included=false]:opacity-60">
                <CardContent className="flex flex-col gap-4">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      checked={row.include}
                      onCheckedChange={(v) => updateRow(i, { include: Boolean(v) })}
                      className="mt-2.5"
                      aria-label={`Include "${row.title || "this win"}"`}
                    />
                    <div className="flex-1">
                      <Field>
                        <FieldLabel htmlFor={`title-${i}`}>Title</FieldLabel>
                        <Input
                          id={`title-${i}`}
                          value={row.title}
                          onChange={(e) => updateRow(i, { title: e.target.value })}
                        />
                      </Field>
                    </div>
                  </div>

                  <Field>
                    <FieldLabel htmlFor={`summary-${i}`}>One-line impact</FieldLabel>
                    <Input
                      id={`summary-${i}`}
                      value={row.impactSummary}
                      placeholder="A crisp sentence you could paste into a review."
                      onChange={(e) =>
                        updateRow(i, { impactSummary: e.target.value })
                      }
                    />
                  </Field>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor={`category-${i}`}>Category</FieldLabel>
                      <Select
                        items={categoryOptions}
                        value={row.impactCategory}
                        onValueChange={(v) =>
                          updateRow(i, { impactCategory: String(v) })
                        }
                      >
                        <SelectTrigger id={`category-${i}`} className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {categoryOptions.map((o) => (
                              <SelectItem key={o.value} value={o.value}>
                                {o.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>

                    <DatePickerField
                      name={`date-${i}`}
                      label="Date"
                      value={row.winDate}
                      onChange={(v) => updateRow(i, { winDate: v })}
                    />
                  </div>

                  {details && (
                    <p className="text-xs/relaxed text-muted-foreground">
                      <span className="ledger-label">Captured</span>{" "}
                      <span className="line-clamp-2 align-middle">{details}</span>
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" onClick={() => setRows(null)}>
            Back
          </Button>
          <Button onClick={handleSave} disabled={saving || includedCount === 0}>
            {saving && <Loader2 className="animate-spin" data-icon="inline-start" />}
            Save {includedCount} {includedCount === 1 ? "win" : "wins"}
          </Button>
        </div>
      </div>
    );
  }

  // --- Input step ----------------------------------------------------------
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          What have you cooked this period?
        </CardTitle>
        <CardDescription>
          Set the window you&rsquo;re recalling, then dump everything you
          remember — one line each, a messy paragraph, whatever. We&rsquo;ll
          split it into separate wins for you to review.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <DatePickerField
            name="period-from"
            label="Period start"
            value={period.from}
            onChange={(v) => setPeriod((p) => ({ ...p, from: v }))}
          />
          <DatePickerField
            name="period-to"
            label="Period end"
            value={period.to}
            onChange={(v) => setPeriod((p) => ({ ...p, to: v }))}
          />
        </div>

        <Field>
          <FieldLabel htmlFor="cycle">Attach to a review cycle</FieldLabel>
          <Select
            items={cycleOptions}
            value={cycleId}
            onValueChange={(v) => setCycleId(String(v))}
          >
            <SelectTrigger id="cycle" className="w-full">
              <SelectValue placeholder="No review cycle" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {cycleOptions.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <FieldDescription>
            Optional — groups every win from this backfill under one cycle.
          </FieldDescription>
        </Field>

        <Field>
          <FieldLabel htmlFor="recap">Your recap</FieldLabel>
          <Textarea
            id="recap"
            rows={12}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              "e.g. Led the checkout redesign — shipped in March, cut drop-off.\nMentored two new hires through onboarding.\nFixed the recurring on-call pager storm by rewriting the retry logic.\nDrove the quarterly planning doc for the platform team."
            }
          />
          <FieldDescription>
            The more you write, the more wins we can pull out — dates and metrics
            are never invented.
          </FieldDescription>
        </Field>

        <div className="flex justify-end">
          <Button onClick={handleDraft} disabled={text.trim().length === 0}>
            <Wand2 data-icon="inline-start" />
            Draft wins
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
