"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { resetPassword } from "@/lib/auth-client";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/lib/validators/auth";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type Props = { token?: string; tokenError?: boolean };

export function ResetPasswordForm({ token, tokenError }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  async function onSubmit(values: ResetPasswordInput) {
    if (!token) return;

    const { error } = await resetPassword({ newPassword: values.password, token });

    if (error) {
      toast.error(error.message ?? "Couldn't reset your password. Try again.");
      return;
    }

    toast.success("Your password has been reset. Please sign in.");
    // Password changes cross an authentication boundary. A document navigation
    // clears any route state preserved by React Activity before sign-in.
    window.location.replace("/login");
  }

  if (!token || tokenError) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-3xl font-medium tracking-tight">
            Link expired or invalid
          </h1>
          <p className="text-sm text-muted-foreground">
            This password-reset link is no longer valid. Request a fresh one and
            we&apos;ll email you a new link.
          </p>
        </div>
        <Button render={<Link href="/forgot-password" />} className="w-full">
          Request a new link
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="ledger-label">Reset password</p>
        <h1 className="font-display text-3xl font-medium tracking-tight">
          Set a new password
        </h1>
        <p className="text-sm text-muted-foreground">
          Choose a new password for your account.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          <Field data-invalid={!!errors.password}>
            <FieldLabel htmlFor="password">New password</FieldLabel>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            <FieldError
              errors={errors.password ? [errors.password] : undefined}
            />
            <FieldDescription>Use 8 or more characters.</FieldDescription>
          </Field>

          <Field data-invalid={!!errors.confirmPassword}>
            <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              aria-invalid={!!errors.confirmPassword}
              {...register("confirmPassword")}
            />
            <FieldError
              errors={
                errors.confirmPassword ? [errors.confirmPassword] : undefined
              }
            />
          </Field>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting && (
              <Loader2 className="animate-spin" data-icon="inline-start" />
            )}
            Reset password
          </Button>
        </FieldGroup>
      </form>
    </div>
  );
}
