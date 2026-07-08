"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { updateSettings } from "@/lib/actions/settings";
import { REMINDER_CADENCES, WRITING_TONES } from "@/lib/constants";
import { settingsSchema, type SettingsInput } from "@/lib/validators/settings";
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

type Props = {
  email: string;
  cycles: { id: string; name: string }[];
  defaults: SettingsInput;
};

export function SettingsForm({ email, cycles, defaults }: Props) {
  const router = useRouter();

  const form = useForm<SettingsInput>({
    resolver: zodResolver(settingsSchema),
    defaultValues: defaults,
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting, isDirty },
  } = form;

  const cycleOptions = [
    { value: "none", label: "No default" },
    ...cycles.map((c) => ({ value: c.id, label: c.name })),
  ];

  async function onSubmit(values: SettingsInput) {
    const res = await updateSettings(values);
    if (!res.ok) {
      toast.error("Could not save your settings.");
      return;
    }
    toast.success("Settings saved.");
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
                aria-invalid={!!errors.name}
                {...register("name")}
              />
              <FieldError errors={errors.name ? [errors.name] : undefined} />
            </Field>

            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" value={email} disabled readOnly />
              <FieldDescription>
                Your sign-in email. Contact support to change it.
              </FieldDescription>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="role">Current role / title</FieldLabel>
                <Input
                  id="role"
                  placeholder="Senior Product Manager"
                  {...register("role")}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="company">Company / team</FieldLabel>
                <Input
                  id="company"
                  placeholder="Acme · Growth"
                  {...register("company")}
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormSelect
                control={control}
                name="preferredTone"
                label="Preferred writing tone"
                options={WRITING_TONES}
                description="Used as the default when generating documents."
              />
              <FormSelect
                control={control}
                name="defaultReviewCycleId"
                label="Default review cycle"
                options={cycleOptions}
              />
            </div>

            <FormSelect
              control={control}
              name="captureReminderCadence"
              label="Capture reminders"
              options={REMINDER_CADENCES}
              description="Show a gentle in-app nudge on your dashboard when you haven't logged a win."
            />
          </FieldGroup>
        </CardContent>
      </Card>

      <div className="mt-6 flex justify-end">
        <Button type="submit" disabled={isSubmitting || !isDirty}>
          {isSubmitting && (
            <Loader2 className="animate-spin" data-icon="inline-start" />
          )}
          Save settings
        </Button>
      </div>
    </form>
  );
}
