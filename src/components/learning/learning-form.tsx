"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import type { LearningEntry } from "@/db/schema";
import {
  createLearningEntry,
  updateLearningEntry,
} from "@/lib/actions/learning";
import { LEARNING_SOURCE_TYPES } from "@/lib/constants";
import { today } from "@/lib/format";
import { learningSchema, type LearningInput } from "@/lib/validators/learning";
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

export function LearningForm({
  entry,
  goals,
  wins,
}: {
  entry?: LearningEntry;
  goals: Option[];
  wins: LinkableWin[];
}) {
  const router = useRouter();
  const isEdit = Boolean(entry);

  const goalOptions = [
    { value: "none", label: "No goal" },
    ...goals.map((g) => ({ value: g.id, label: g.name })),
  ];

  const form = useForm<LearningInput>({
    resolver: zodResolver(learningSchema),
    defaultValues: {
      title: entry?.title ?? "",
      entryDate: entry?.entryDate ?? today(),
      skill: entry?.skill ?? "",
      sourceType: (entry?.sourceType as LearningInput["sourceType"]) ?? "other",
      summary: entry?.summary ?? "",
      lesson: entry?.lesson ?? "",
      nextStep: entry?.nextStep ?? "",
      linkedWinIds: entry?.linkedWinIds ?? [],
      goalId: entry?.goalId ?? "none",
    },
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = form;

  async function onSubmit(values: LearningInput) {
    const res = entry
      ? await updateLearningEntry(entry.id, values)
      : await createLearningEntry(values);

    if (!res.ok) {
      toast.error("Could not save this entry. Please try again.");
      return;
    }

    toast.success(isEdit ? "Entry updated." : "Entry saved.");
    if (!isEdit) form.reset();
    router.push(`/learning/${res.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Card>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={!!errors.title}>
              <FieldLabel htmlFor="title">What did you learn?</FieldLabel>
              <Input
                id="title"
                placeholder="Took a course on distributed systems"
                aria-invalid={!!errors.title}
                {...register("title")}
              />
              <FieldError errors={errors.title ? [errors.title] : undefined} />
            </Field>

            <div className="grid gap-4 sm:grid-cols-3">
              <FormDatePicker control={control} name="entryDate" label="Date" />
              <FormSelect
                control={control}
                name="sourceType"
                label="Source"
                options={LEARNING_SOURCE_TYPES}
              />
              <Field>
                <FieldLabel htmlFor="skill">Skill</FieldLabel>
                <Input
                  id="skill"
                  placeholder="system design"
                  {...register("skill")}
                />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="summary">Summary</FieldLabel>
              <Textarea
                id="summary"
                rows={2}
                placeholder="What was it, and what did you cover?"
                {...register("summary")}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="lesson">Key takeaway</FieldLabel>
              <Textarea
                id="lesson"
                rows={2}
                placeholder="The one thing worth remembering — what changed in how you work?"
                {...register("lesson")}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="nextStep">Next step</FieldLabel>
              <Input
                id="nextStep"
                placeholder="e.g. apply it to the caching rewrite"
                {...register("nextStep")}
              />
              <FieldDescription>
                Where you&rsquo;ll put this to use, if you know yet.
              </FieldDescription>
            </Field>

            <FormSelect
              control={control}
              name="goalId"
              label="Goal"
              options={goalOptions}
              description="Optionally connect this to a goal it advances."
            />

            <Controller
              control={control}
              name="linkedWinIds"
              render={({ field }) => (
                <Field>
                  <FieldLabel>Linked wins</FieldLabel>
                  <FieldDescription>
                    Connect the wins this learning helped you produce.
                  </FieldDescription>
                  <WinMultiSelect
                    wins={wins}
                    value={field.value ?? []}
                    onChange={field.onChange}
                  />
                </Field>
              )}
            />
          </FieldGroup>
        </CardContent>
      </Card>

      <div className="mt-6 flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          render={<Link href={entry ? `/learning/${entry.id}` : "/learning"} />}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && (
            <Loader2 className="animate-spin" data-icon="inline-start" />
          )}
          {isEdit ? "Save changes" : "Save entry"}
        </Button>
      </div>
    </form>
  );
}
