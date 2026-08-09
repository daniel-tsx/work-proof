"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";

import type { Rubric } from "@/db/schema";
import { createRubric, updateRubric } from "@/lib/actions/rubrics";
import { CAREER_LEVELS, CAREER_TRACKS, COMPETENCIES } from "@/lib/constants";
import { rubricSchema, type RubricInput } from "@/lib/validators/rubric";
import { FormSelect } from "@/components/app/form-select";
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

/** Start a new rubric from Cookd's generic competencies so there's a real
 * framework to edit rather than an empty form. */
const DEFAULT_COMPETENCIES = COMPETENCIES.map((c) => ({
  key: c.value,
  label: c.label,
  description: c.description,
}));

export function RubricForm({ rubric }: { rubric?: Rubric }) {
  const router = useRouter();
  const isEdit = Boolean(rubric);

  const form = useForm<RubricInput>({
    resolver: zodResolver(rubricSchema),
    defaultValues: {
      name: rubric?.name ?? "",
      track: (rubric?.track as RubricInput["track"]) ?? "ic",
      targetLevel: (rubric?.targetLevel as RubricInput["targetLevel"]) ?? "senior",
      sourceText: rubric?.sourceText ?? "",
      competencies: rubric?.competencies?.length
        ? rubric.competencies.map((c) => ({
            key: c.key,
            label: c.label,
            description: c.description,
          }))
        : DEFAULT_COMPETENCIES,
    },
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "competencies",
  });

  async function onSubmit(values: RubricInput) {
    const res = rubric
      ? await updateRubric(rubric.id, values)
      : await createRubric(values);

    if (!res.ok) {
      toast.error(res.error ?? "Could not save the rubric. Please try again.");
      return;
    }

    toast.success(isEdit ? "Rubric updated." : "Rubric created.");
    if (!isEdit) form.reset();
    router.push("/rubrics");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Card>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="name">Rubric name</FieldLabel>
              <Input
                id="name"
                placeholder="Acme Engineering — Senior ladder"
                aria-invalid={!!errors.name}
                {...register("name")}
              />
              <FieldError errors={errors.name ? [errors.name] : undefined} />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormSelect
                control={control}
                name="track"
                label="Track"
                options={CAREER_TRACKS}
              />
              <FormSelect
                control={control}
                name="targetLevel"
                label="Target level"
                options={CAREER_LEVELS}
              />
            </div>

            <Field>
              <FieldLabel htmlFor="sourceText">Pasted rubric text</FieldLabel>
              <Textarea
                id="sourceText"
                rows={5}
                placeholder="Optional: paste your company's rubric for this level. It grounds the AI's read of each competency — your wins are still the only evidence."
                {...register("sourceText")}
              />
              <FieldDescription>
                Optional. Kept private and used only to interpret the
                competencies below — never as evidence of your work.
              </FieldDescription>
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <div className="mt-6 flex flex-col gap-3">
        <div className="flex items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="font-heading text-lg font-medium">Competencies</h2>
            <p className="text-sm text-muted-foreground">
              The dimensions your readiness analysis will score against.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ key: "", label: "", description: "" })}
          >
            <Plus data-icon="inline-start" />
            Add competency
          </Button>
        </div>

        {errors.competencies?.root && (
          <p className="text-sm text-destructive">
            {errors.competencies.root.message}
          </p>
        )}

        <div className="flex flex-col gap-3">
          {fields.map((field, index) => (
            <Card key={field.id}>
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="ledger-label">Competency {index + 1}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => remove(index)}
                    disabled={fields.length <= 1}
                    aria-label={`Remove competency ${index + 1}`}
                  >
                    <Trash2 />
                  </Button>
                </div>
                <input
                  type="hidden"
                  {...register(`competencies.${index}.key`)}
                />
                <Field data-invalid={!!errors.competencies?.[index]?.label}>
                  <FieldLabel htmlFor={`comp-${index}-label`}>Name</FieldLabel>
                  <Input
                    id={`comp-${index}-label`}
                    placeholder="Technical excellence"
                    aria-invalid={!!errors.competencies?.[index]?.label}
                    {...register(`competencies.${index}.label`)}
                  />
                  <FieldError
                    errors={
                      errors.competencies?.[index]?.label
                        ? [errors.competencies[index]!.label!]
                        : undefined
                    }
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor={`comp-${index}-desc`}>
                    What it means
                  </FieldLabel>
                  <Textarea
                    id={`comp-${index}-desc`}
                    rows={2}
                    placeholder="How your company describes this competency at the target level."
                    {...register(`competencies.${index}.description`)}
                  />
                </Field>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          render={<Link href="/rubrics" />}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && (
            <Loader2 className="animate-spin" data-icon="inline-start" />
          )}
          {isEdit ? "Save changes" : "Create rubric"}
        </Button>
      </div>
    </form>
  );
}
