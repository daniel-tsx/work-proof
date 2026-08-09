"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";

import type { CaptureDraft } from "@/lib/ai";
import { draftCapture, saveCapture } from "@/lib/actions/capture";
import {
  IMPACT_CATEGORIES,
  LEARNING_SOURCE_TYPES,
} from "@/lib/constants";
import { today } from "@/lib/format";
import type { GoalInput } from "@/lib/validators/goal";
import type { LearningInput } from "@/lib/validators/learning";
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

// One flat review row keyed by `kind`; unused fields per kind stay "". Editable
// fields are surfaced below; the rest are carried silently and saved, to be
// refined later in each item's full editor.
type Row = {
  kind: CaptureDraft["kind"];
  include: boolean;
  title: string;
  // win
  impactSummary: string;
  impactCategory: string;
  winDate: string;
  impactMetric: string;
  situation: string;
  action: string;
  result: string;
  peopleInvolved: string;
  // goal
  description: string;
  successMetric: string;
  targetDate: string;
  // learning
  skill: string;
  sourceType: string;
  lesson: string;
  summary: string;
  nextStep: string;
  // shared
  skills: string;
};

const categoryOptions = IMPACT_CATEGORIES as readonly {
  value: string;
  label: string;
}[];
const sourceOptions = LEARNING_SOURCE_TYPES as readonly {
  value: string;
  label: string;
}[];

const KIND_LABEL: Record<Row["kind"], string> = {
  win: "Win",
  goal: "Goal",
  learning: "Learning",
};

/** The pasted text carried into (but not surfaced as an input on) each draft. */
function capturedPreview(row: Row): string {
  if (row.kind === "win") {
    return [row.situation, row.action, row.result].filter(Boolean).join(" · ");
  }
  if (row.kind === "goal") return row.description;
  return [row.summary, row.nextStep].filter(Boolean).join(" · ");
}

function toRow(d: CaptureDraft): Row {
  const base: Row = {
    kind: d.kind,
    include: true,
    title: d.title,
    impactSummary: "",
    impactCategory: "other",
    winDate: today(),
    impactMetric: "",
    situation: "",
    action: "",
    result: "",
    peopleInvolved: "",
    description: "",
    successMetric: "",
    targetDate: "",
    skill: "",
    sourceType: "other",
    lesson: "",
    summary: "",
    nextStep: "",
    skills: "",
  };
  if (d.kind === "win") {
    return {
      ...base,
      impactSummary: d.impactSummary,
      impactCategory: d.impactCategory,
      impactMetric: d.impactMetric,
      situation: d.situation,
      action: d.action,
      result: d.result,
      peopleInvolved: d.peopleInvolved.join(", "),
      skills: d.skills.join(", "),
    };
  }
  if (d.kind === "goal") {
    return {
      ...base,
      description: d.description,
      successMetric: d.successMetric,
      targetDate: d.targetDate,
      skills: d.skills.join(", "),
    };
  }
  return {
    ...base,
    skill: d.skill,
    sourceType: d.sourceType,
    lesson: d.lesson,
    summary: d.summary,
    nextStep: d.nextStep,
  };
}

export function CaptureInbox() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [source, setSource] = useState<"ai" | "heuristic" | null>(null);
  // Persistent (non-toast) notice for draft failures — a capped/rate-limited or
  // empty result should stay on screen, not flash and vanish.
  const [notice, setNotice] = useState<string | null>(null);
  const [drafting, startDraft] = useTransition();
  const [saving, startSave] = useTransition();

  function updateRow(i: number, patch: Partial<Row>) {
    setRows((prev) =>
      prev ? prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)) : prev,
    );
  }

  function handleDraft() {
    setNotice(null);
    startDraft(async () => {
      const res = await draftCapture({ text });
      if (!res.ok) {
        setNotice(res.error ?? "Couldn't sort that. Try editing the text.");
        return;
      }
      if (res.drafts.length === 0) {
        setNotice("We couldn't find anything to save in that. Add more detail.");
        return;
      }
      setRows(res.drafts.map(toRow));
      setSource(res.source);
      toast.success(
        res.source === "ai"
          ? `Sorted into ${res.drafts.length} ${res.drafts.length === 1 ? "draft" : "drafts"} — review each before saving.`
          : `Split into ${res.drafts.length} ${res.drafts.length === 1 ? "draft" : "drafts"} from your notes — fill in the details.`,
      );
    });
  }

  function handleSave() {
    if (!rows) return;
    const included = rows.filter((r) => r.include);
    if (included.length === 0) {
      toast.error("Select at least one item to save.");
      return;
    }
    if (included.some((r) => !r.title.trim())) {
      toast.error("Every selected item needs a title.");
      return;
    }
    if (included.some((r) => r.kind === "win" && !r.winDate)) {
      toast.error("Every selected win needs a date.");
      return;
    }

    const winRows = included.filter((r) => r.kind === "win");
    const goalRows = included.filter((r) => r.kind === "goal");
    const learningRows = included.filter((r) => r.kind === "learning");

    const winsPayload: WinInput[] = winRows.map((r) => ({
      title: r.title.trim(),
      winDate: r.winDate,
      projectId: "none",
      reviewCycleId: "none",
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

    const goalsPayload: GoalInput[] = goalRows.map((r) => ({
      title: r.title.trim(),
      description: r.description,
      status: "active",
      confidence: "medium",
      targetDate: r.targetDate,
      successMetric: r.successMetric,
      reviewCycleId: "none",
      linkedWinIds: [],
      skills: r.skills,
      notes: "",
    }));

    const learningsPayload: LearningInput[] = learningRows.map((r) => ({
      title: r.title.trim(),
      entryDate: today(),
      skill: r.skill,
      sourceType: r.sourceType as LearningInput["sourceType"],
      summary: r.summary,
      lesson: r.lesson,
      nextStep: r.nextStep,
      linkedWinIds: [],
      goalId: "none",
    }));

    startSave(async () => {
      const res = await saveCapture({
        wins: winsPayload,
        goals: goalsPayload,
        learnings: learningsPayload,
      });
      if (!res.ok) {
        toast.error("Couldn't save these items. Please try again.");
        return;
      }
      toast.success(
        `Saved ${res.count} ${res.count === 1 ? "item" : "items"} to your archive.`,
      );
      const dest =
        winsPayload.length > 0
          ? "/wins"
          : goalsPayload.length > 0
            ? "/goals"
            : "/learning";
      setText("");
      setRows(null);
      setSource(null);
      setNotice(null);
      router.push(dest);
      router.refresh();
    });
  }

  if (drafting) {
    return <SealLoader label="Reading your notes" className="min-h-[40vh]" />;
  }

  // --- Review step ---------------------------------------------------------
  if (rows) {
    const includedCount = rows.filter((r) => r.include).length;
    return (
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <Badge variant="brass" className="gap-1.5">
            <Sparkles className="size-3.5" />
            {source === "ai" ? "Sorted with AI" : "Sorted from your notes"}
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
          don&rsquo;t want, tweak the essentials, and save. You can refine the
          full details on each item afterwards.
        </p>

        <div className="flex flex-col gap-4">
          {rows.map((row, i) => {
            const preview = capturedPreview(row);
            return (
              <Card
                key={i}
                data-included={row.include}
                className="data-[included=false]:opacity-60"
              >
                <CardContent className="flex flex-col gap-4">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      checked={row.include}
                      onCheckedChange={(v) =>
                        updateRow(i, { include: Boolean(v) })
                      }
                      className="mt-2.5"
                      aria-label={`Include "${row.title || "this item"}"`}
                    />
                    <div className="flex flex-1 flex-col gap-1.5">
                      <Badge variant="outline" className="w-fit">
                        {KIND_LABEL[row.kind]}
                      </Badge>
                      <Field>
                        <FieldLabel htmlFor={`title-${i}`}>Title</FieldLabel>
                        <Input
                          id={`title-${i}`}
                          value={row.title}
                          onChange={(e) =>
                            updateRow(i, { title: e.target.value })
                          }
                        />
                      </Field>
                    </div>
                  </div>

                  {row.kind === "win" && (
                    <>
                      <Field>
                        <FieldLabel htmlFor={`summary-${i}`}>
                          One-line impact
                        </FieldLabel>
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
                          <FieldLabel htmlFor={`category-${i}`}>
                            Category
                          </FieldLabel>
                          <Select
                            items={categoryOptions}
                            value={row.impactCategory}
                            onValueChange={(v) =>
                              updateRow(i, { impactCategory: String(v) })
                            }
                          >
                            <SelectTrigger
                              id={`category-${i}`}
                              className="w-full"
                            >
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
                    </>
                  )}

                  {row.kind === "goal" && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field>
                        <FieldLabel htmlFor={`metric-${i}`}>
                          Success metric
                        </FieldLabel>
                        <Input
                          id={`metric-${i}`}
                          value={row.successMetric}
                          placeholder="How you'll know you got there."
                          onChange={(e) =>
                            updateRow(i, { successMetric: e.target.value })
                          }
                        />
                      </Field>
                      <DatePickerField
                        name={`target-${i}`}
                        label="Target date"
                        value={row.targetDate}
                        onChange={(v) => updateRow(i, { targetDate: v })}
                      />
                    </div>
                  )}

                  {row.kind === "learning" && (
                    <>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field>
                          <FieldLabel htmlFor={`skill-${i}`}>Skill</FieldLabel>
                          <Input
                            id={`skill-${i}`}
                            value={row.skill}
                            placeholder="system design"
                            onChange={(e) =>
                              updateRow(i, { skill: e.target.value })
                            }
                          />
                        </Field>
                        <Field>
                          <FieldLabel htmlFor={`source-${i}`}>Source</FieldLabel>
                          <Select
                            items={sourceOptions}
                            value={row.sourceType}
                            onValueChange={(v) =>
                              updateRow(i, { sourceType: String(v) })
                            }
                          >
                            <SelectTrigger id={`source-${i}`} className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                {sourceOptions.map((o) => (
                                  <SelectItem key={o.value} value={o.value}>
                                    {o.label}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </Field>
                      </div>
                      <Field>
                        <FieldLabel htmlFor={`lesson-${i}`}>
                          Key takeaway
                        </FieldLabel>
                        <Input
                          id={`lesson-${i}`}
                          value={row.lesson}
                          placeholder="The one thing worth remembering."
                          onChange={(e) =>
                            updateRow(i, { lesson: e.target.value })
                          }
                        />
                      </Field>
                    </>
                  )}

                  {preview && (
                    <p className="text-xs/relaxed text-muted-foreground">
                      <span className="ledger-label">Captured</span>{" "}
                      <span className="line-clamp-2 align-middle">{preview}</span>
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
            {saving && (
              <Loader2 className="animate-spin" data-icon="inline-start" />
            )}
            Save {includedCount} {includedCount === 1 ? "item" : "items"}
          </Button>
        </div>
      </div>
    );
  }

  // --- Input step ----------------------------------------------------------
  return (
    <div className="flex flex-col gap-4">
      {notice && (
        <div className="flex flex-col gap-2 rounded-xl border border-brass/30 bg-brass/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <span className="ledger-label text-brass">Heads up</span>
            <p className="text-sm text-muted-foreground">{notice}</p>
          </div>
          {notice.includes("Billing") && (
            <Button
              variant="outline"
              size="sm"
              className="shrink-0 self-start sm:self-center"
              render={<Link href="/billing" />}
            >
              See Billing
            </Button>
          )}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Back after a while? Set it down here.
          </CardTitle>
          <CardDescription>
            Paste whatever you remember — wins you shipped, goals you&rsquo;re
            chasing, things you learned. We&rsquo;ll sort it into drafts you can
            review and save. Nothing is invented, and nothing is saved until you
            say so.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Field>
            <FieldLabel htmlFor="capture">Your notes</FieldLabel>
            <Textarea
              id="capture"
              rows={12}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={
                "e.g. Shipped the checkout redesign — drop-off down noticeably.\nWant to lead a cross-team project this half.\nTook a course on distributed systems; finally get consensus protocols.\nMentored a new hire through their first on-call."
              }
            />
            <FieldDescription>
              One line each or a messy paragraph — both work. Dates and metrics
              are never invented.
            </FieldDescription>
          </Field>
          <div className="flex justify-end">
            <Button onClick={handleDraft} disabled={text.trim().length === 0}>
              <Wand2 data-icon="inline-start" />
              Sort notes
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
