"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import type { Goal } from "@/db/schema";
import { createGoal, updateGoal } from "@/lib/actions/goals";
import { GOAL_CONFIDENCE_LEVELS, GOAL_STATUSES } from "@/lib/constants";
import { joinList } from "@/lib/format";
import { goalSchema, type GoalInput } from "@/lib/validators/goal";
import { FormDatePicker } from "@/components/app/form-date-picker";
import { FormSelect } from "@/components/app/form-select";
import {
  WinMultiSelect,
  type LinkableWin,
} from "@/components/app/win-multi-select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Option = { id: string; name: string };

export function GoalForm({
  goal,
  cycles,
  wins,
}: {
  goal?: Goal;
  cycles: Option[];
  wins: LinkableWin[];
}) {
  const router = useRouter();
  const isEdit = Boolean(goal);

  const cycleOptions = [
    { value: "none", label: "No review cycle" },
    ...cycles.map((c) => ({ value: c.id, label: c.name })),
  ];

  const form = useForm<GoalInput>({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      title: goal?.title ?? "",
      description: goal?.description ?? "",
      status: (goal?.status as GoalInput["status"]) ?? "active",
      confidence: (goal?.confidence as GoalInput["confidence"]) ?? "medium",
      targetDate: goal?.targetDate ?? "",
      successMetric: goal?.successMetric ?? "",
      reviewCycleId: goal?.reviewCycleId ?? "none",
      linkedWinIds: goal?.linkedWinIds ?? [],
      skills: joinList(goal?.skills),
      notes: goal?.notes ?? "",
    },
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = form;

  async function onSubmit(values: GoalInput) {
    const res = goal
      ? await updateGoal(goal.id, values)
      : await createGoal(values);

    if (!res.ok) {
      toast.error("Could not save the goal. Please try again.");
      return;
    }

    toast.success(isEdit ? "Goal updated." : "Goal created.");
    if (!isEdit) form.reset();
    router.push(`/goals/${res.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Card>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={!!errors.title}>
              <FieldLabel htmlFor="title">Goal</FieldLabel>
              <Input
                id="title"
                placeholder="Lead a cross-team project end to end"
                aria-invalid={!!errors.title}
                {...register("title")}
              />
              <FieldError errors={errors.title ? [errors.title] : undefined} />
            </Field>

            <Field>
              <FieldLabel htmlFor="description">Description</FieldLabel>
              <Textarea
                id="description"
                rows={3}
                placeholder="What does success look like, and why does it matter for your growth?"
                {...register("description")}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-3">
              <FormSelect
                control={control}
                name="status"
                label="Status"
                options={GOAL_STATUSES}
              />
              <FormSelect
                control={control}
                name="confidence"
                label="Confidence"
                options={GOAL_CONFIDENCE_LEVELS}
              />
              <FormDatePicker
                control={control}
                name="targetDate"
                label="Target date"
              />
            </div>

            <Field>
              <FieldLabel htmlFor="successMetric">Success metric</FieldLabel>
              <Input
                id="successMetric"
                placeholder="e.g. ship v1 to 3 teams, give 2 conference talks"
                {...register("successMetric")}
              />
              <FieldDescription>
                How you&rsquo;ll know you got there. Leave it out if you&rsquo;re
                not sure yet — it&rsquo;s never invented for you.
              </FieldDescription>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormSelect
                control={control}
                name="reviewCycleId"
                label="Review cycle"
                options={cycleOptions}
              />
              <Field>
                <FieldLabel htmlFor="skills">Skills</FieldLabel>
                <Input
                  id="skills"
                  placeholder="leadership, system design"
                  {...register("skills")}
                />
                <FieldDescription>Separate with commas.</FieldDescription>
              </Field>
            </div>

            <Controller
              control={control}
              name="linkedWinIds"
              render={({ field }) => (
                <Field>
                  <FieldLabel>Linked wins</FieldLabel>
                  <FieldDescription>
                    Connect the wins that are evidence toward this goal.
                  </FieldDescription>
                  <WinMultiSelect
                    wins={wins}
                    value={field.value ?? []}
                    onChange={field.onChange}
                  />
                </Field>
              )}
            />

            <Field>
              <FieldLabel htmlFor="notes">Notes</FieldLabel>
              <Textarea
                id="notes"
                rows={2}
                placeholder="Anything else worth remembering."
                {...register("notes")}
              />
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <div className="mt-6 flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          render={<Link href={goal ? `/goals/${goal.id}` : "/goals"} />}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && (
            <Loader2 className="animate-spin" data-icon="inline-start" />
          )}
          {isEdit ? "Save changes" : "Create goal"}
        </Button>
      </div>
    </form>
  );
}
