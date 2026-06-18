"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import type { Win } from "@/db/schema";
import { createWin, updateWin } from "@/lib/actions/wins";
import { IMPACT_CATEGORIES } from "@/lib/constants";
import { joinList, today } from "@/lib/format";
import { winSchema, type WinInput } from "@/lib/validators/win";
import { FormSelect } from "@/components/app/form-select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

type Option = { id: string; name: string };

const STRENGTH_OPTIONS = [
  { value: "none", label: "Not rated" },
  { value: "1", label: "1 · Rough note" },
  { value: "2", label: "2 · Worth keeping" },
  { value: "3", label: "3 · Solid evidence" },
  { value: "4", label: "4 · Strong" },
  { value: "5", label: "5 · Standout, metric-backed" },
] as const;

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-sm font-semibold tracking-tight text-muted-foreground">
      {children}
    </h2>
  );
}

export function WinForm({
  win,
  projects,
  cycles,
  defaults,
  draft,
}: {
  win?: Win;
  projects: Option[];
  cycles: Option[];
  defaults?: { projectId?: string; reviewCycleId?: string };
  /** Quick Capture pre-fill (form-shaped). Only applied when creating. */
  draft?: Partial<WinInput>;
}) {
  const router = useRouter();
  const isEdit = Boolean(win);

  const projectOptions = [
    { value: "none", label: "No project" },
    ...projects.map((p) => ({ value: p.id, label: p.name })),
  ];
  const cycleOptions = [
    { value: "none", label: "No review cycle" },
    ...cycles.map((c) => ({ value: c.id, label: c.name })),
  ];

  const form = useForm<WinInput>({
    resolver: zodResolver(winSchema),
    defaultValues: {
      title: win?.title ?? draft?.title ?? "",
      winDate: win?.winDate ?? today(),
      projectId: win?.projectId ?? defaults?.projectId ?? "none",
      reviewCycleId: win?.reviewCycleId ?? defaults?.reviewCycleId ?? "none",
      roleContext: win?.roleContext ?? "",
      situation: win?.situation ?? draft?.situation ?? "",
      action: win?.action ?? draft?.action ?? "",
      result: win?.result ?? draft?.result ?? "",
      impactSummary: win?.impactSummary ?? draft?.impactSummary ?? "",
      impactCategory:
        (win?.impactCategory as WinInput["impactCategory"]) ??
        draft?.impactCategory ??
        "delivery",
      impactMetric: win?.impactMetric ?? draft?.impactMetric ?? "",
      skills: joinList(win?.skills) || draft?.skills || "",
      peopleInvolved: joinList(win?.peopleInvolved) || draft?.peopleInvolved || "",
      evidenceLinks: (win?.evidenceLinks ?? []).join("\n"),
      notes: win?.notes ?? "",
      isPrivate: win?.isPrivate ?? true,
      strengthScore: win?.strengthScore ? String(win.strengthScore) : "none",
    },
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = form;

  async function onSubmit(values: WinInput) {
    const res = win
      ? await updateWin(win.id, values)
      : await createWin(values);

    if (!res.ok) {
      toast.error("Could not save this win. Please try again.");
      return;
    }

    toast.success(isEdit ? "Win updated." : "Win captured.");
    router.push(`/wins/${res.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Card>
        <CardContent className="flex flex-col gap-8">
          {/* The basics */}
          <FieldGroup>
            <Field data-invalid={!!errors.title}>
              <FieldLabel htmlFor="title">Title</FieldLabel>
              <Input
                id="title"
                placeholder="Reduced onboarding drop-off with a clearer first-run checklist"
                aria-invalid={!!errors.title}
                {...register("title")}
              />
              <FieldError errors={errors.title ? [errors.title] : undefined} />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!errors.winDate}>
                <FieldLabel htmlFor="winDate">Date</FieldLabel>
                <Input
                  id="winDate"
                  type="date"
                  aria-invalid={!!errors.winDate}
                  {...register("winDate")}
                />
                <FieldError
                  errors={errors.winDate ? [errors.winDate] : undefined}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="roleContext">Role / context</FieldLabel>
                <Input
                  id="roleContext"
                  placeholder="Senior PM on the Growth team"
                  {...register("roleContext")}
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormSelect
                control={control}
                name="projectId"
                label="Project"
                options={projectOptions}
              />
              <FormSelect
                control={control}
                name="reviewCycleId"
                label="Review cycle"
                options={cycleOptions}
              />
            </div>
          </FieldGroup>

          <Separator />

          {/* What happened */}
          <div className="flex flex-col gap-4">
            <SectionTitle>What happened?</SectionTitle>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="situation">The situation</FieldLabel>
                <Textarea
                  id="situation"
                  rows={2}
                  placeholder="What was the situation or problem? Why did it matter to the team or business?"
                  {...register("situation")}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="action">What you did</FieldLabel>
                <Textarea
                  id="action"
                  rows={2}
                  placeholder="What did you personally contribute? Be specific about your role."
                  {...register("action")}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="result">Why it mattered</FieldLabel>
                <Textarea
                  id="result"
                  rows={2}
                  placeholder="What changed because of your work? Who benefited?"
                  {...register("result")}
                />
              </Field>
            </FieldGroup>
          </div>

          <Separator />

          {/* Impact */}
          <div className="flex flex-col gap-4">
            <SectionTitle>Impact</SectionTitle>
            <FieldGroup>
              <Field data-invalid={!!errors.impactSummary}>
                <FieldLabel htmlFor="impactSummary">One-line summary</FieldLabel>
                <Input
                  id="impactSummary"
                  placeholder="A crisp sentence you could paste into a review."
                  aria-invalid={!!errors.impactSummary}
                  {...register("impactSummary")}
                />
                <FieldError
                  errors={
                    errors.impactSummary ? [errors.impactSummary] : undefined
                  }
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormSelect
                  control={control}
                  name="impactCategory"
                  label="Impact category"
                  options={IMPACT_CATEGORIES}
                />
                <FormSelect
                  control={control}
                  name="strengthScore"
                  label="Evidence strength"
                  options={STRENGTH_OPTIONS}
                  description="How strong is this as evidence today?"
                />
              </div>

              <Field>
                <FieldLabel htmlFor="impactMetric">
                  Metric or outcome
                </FieldLabel>
                <Input
                  id="impactMetric"
                  placeholder="e.g. drop-off down 18%, 3 teams unblocked, $40k saved"
                  {...register("impactMetric")}
                />
                <FieldDescription>
                  Can you attach a number, outcome, or quote? Add it if you can —
                  leave it out if you can&rsquo;t.
                </FieldDescription>
              </Field>
            </FieldGroup>
          </div>

          <Separator />

          {/* Evidence & context */}
          <div className="flex flex-col gap-4">
            <SectionTitle>Evidence &amp; context</SectionTitle>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="skills">Skills demonstrated</FieldLabel>
                <Input
                  id="skills"
                  placeholder="cross-team collaboration, data analysis, mentoring"
                  {...register("skills")}
                />
                <FieldDescription>Separate with commas.</FieldDescription>
              </Field>

              <Field>
                <FieldLabel htmlFor="peopleInvolved">
                  People / teams involved
                </FieldLabel>
                <Input
                  id="peopleInvolved"
                  placeholder="Design, Platform team, a mentee"
                  {...register("peopleInvolved")}
                />
                <FieldDescription>Separate with commas.</FieldDescription>
              </Field>

              <Field>
                <FieldLabel htmlFor="evidenceLinks">Evidence links</FieldLabel>
                <Textarea
                  id="evidenceLinks"
                  rows={2}
                  placeholder="One link per line — a PR, doc, dashboard, or message."
                  {...register("evidenceLinks")}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="notes">Notes</FieldLabel>
                <Textarea
                  id="notes"
                  rows={2}
                  placeholder="Anything else worth remembering."
                  {...register("notes")}
                />
              </Field>

              <Controller
                control={control}
                name="isPrivate"
                render={({ field }) => (
                  <Field orientation="horizontal" className="rounded-lg border p-4">
                    <FieldContent>
                      <FieldLabel htmlFor="isPrivate">Keep private</FieldLabel>
                      <FieldDescription>
                        Wins are private by default. Visibility controls are here
                        for the future; nothing is shared today.
                      </FieldDescription>
                    </FieldContent>
                    <Switch
                      id="isPrivate"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </Field>
                )}
              />
            </FieldGroup>
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          render={<Link href={win ? `/wins/${win.id}` : "/wins"} />}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && (
            <Loader2 className="animate-spin" data-icon="inline-start" />
          )}
          {isEdit ? "Save changes" : "Capture win"}
        </Button>
      </div>
    </form>
  );
}
