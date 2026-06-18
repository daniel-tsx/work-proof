"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import type { ReviewCycle } from "@/db/schema";
import {
  createReviewCycle,
  updateReviewCycle,
} from "@/lib/actions/review-cycles";
import {
  reviewCycleSchema,
  type ReviewCycleInput,
} from "@/lib/validators/review-cycle";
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

export function ReviewCycleForm({ cycle }: { cycle?: ReviewCycle }) {
  const router = useRouter();
  const isEdit = Boolean(cycle);

  const form = useForm<ReviewCycleInput>({
    resolver: zodResolver(reviewCycleSchema),
    defaultValues: {
      name: cycle?.name ?? "",
      startDate: cycle?.startDate ?? "",
      endDate: cycle?.endDate ?? "",
      reviewDate: cycle?.reviewDate ?? "",
      goal: cycle?.goal ?? "",
      notes: cycle?.notes ?? "",
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  async function onSubmit(values: ReviewCycleInput) {
    const res = cycle
      ? await updateReviewCycle(cycle.id, values)
      : await createReviewCycle(values);

    if (!res.ok) {
      toast.error("Could not save the review cycle. Please try again.");
      return;
    }

    toast.success(isEdit ? "Review cycle updated." : "Review cycle created.");
    router.push(`/review-cycles/${res.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Card>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input
                id="name"
                placeholder="2026 H1 Performance Review"
                aria-invalid={!!errors.name}
                {...register("name")}
              />
              <FieldError errors={errors.name ? [errors.name] : undefined} />
            </Field>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field>
                <FieldLabel htmlFor="startDate">Period start</FieldLabel>
                <Input id="startDate" type="date" {...register("startDate")} />
              </Field>
              <Field>
                <FieldLabel htmlFor="endDate">Period end</FieldLabel>
                <Input id="endDate" type="date" {...register("endDate")} />
              </Field>
              <Field>
                <FieldLabel htmlFor="reviewDate">Review date</FieldLabel>
                <Input id="reviewDate" type="date" {...register("reviewDate")} />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="goal">Goal</FieldLabel>
              <Input
                id="goal"
                placeholder="Make a clear case for promotion to Senior."
                {...register("goal")}
              />
              <FieldDescription>
                What outcome are you preparing for?
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="notes">Notes</FieldLabel>
              <Textarea
                id="notes"
                rows={3}
                placeholder="Anything to remember — expectations, focus areas, feedback themes."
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
          render={
            <Link
              href={cycle ? `/review-cycles/${cycle.id}` : "/review-cycles"}
            />
          }
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && (
            <Loader2 className="animate-spin" data-icon="inline-start" />
          )}
          {isEdit ? "Save changes" : "Create review cycle"}
        </Button>
      </div>
    </form>
  );
}
