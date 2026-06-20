"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { BadgeCheck, Loader2, LogOut } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { ConfirmDelete } from "@/components/app/confirm-delete";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  markUserVerified,
  revokeUserSessions,
  updateAdminUser,
} from "@/lib/admin/actions";
import {
  adminUpdateUserSchema,
  type AdminUpdateUserInput,
} from "@/lib/validators/admin";

type Props = {
  userId: string;
  name: string;
  role: string;
  emailVerified: boolean;
};

export function UserActions({ userId, name, role, emailVerified }: Props) {
  const router = useRouter();
  const [verifying, startVerify] = useTransition();

  const form = useForm<AdminUpdateUserInput>({
    resolver: zodResolver(adminUpdateUserSchema),
    defaultValues: { userId, name, role },
  });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  async function onSubmit(values: AdminUpdateUserInput) {
    const res = await updateAdminUser(values);
    if (!res.ok) {
      toast.error(res.error ?? "Could not save changes.");
      return;
    }
    toast.success("User updated.");
    router.refresh();
  }

  function onVerify() {
    startVerify(async () => {
      const res = await markUserVerified(userId);
      if (!res.ok) {
        toast.error(res.error ?? "Could not verify this user.");
        return;
      }
      toast.success("Email marked as verified.");
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Admin actions</CardTitle>
        <CardDescription>
          Changes apply to this account immediately.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="admin-name">Name</FieldLabel>
              <Input
                id="admin-name"
                aria-invalid={!!errors.name}
                {...register("name")}
              />
              <FieldError errors={errors.name ? [errors.name] : undefined} />
            </Field>
            <Field>
              <FieldLabel htmlFor="admin-role">Role / title</FieldLabel>
              <Input id="admin-role" {...register("role")} />
            </Field>
          </div>
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="animate-spin" data-icon="inline-start" />
              )}
              Save changes
            </Button>
          </div>
        </form>

        <Separator />

        <div className="flex flex-wrap items-center gap-2">
          {!emailVerified && (
            <Button
              variant="outline"
              size="sm"
              onClick={onVerify}
              disabled={verifying}
            >
              {verifying ? (
                <Loader2 className="animate-spin" data-icon="inline-start" />
              ) : (
                <BadgeCheck data-icon="inline-start" />
              )}
              Mark verified
            </Button>
          )}
          <ConfirmDelete
            action={() => revokeUserSessions(userId)}
            title="Revoke all sessions?"
            description="This signs the user out of every device immediately. They'll need to sign in again."
            confirmLabel="Revoke sessions"
            successMessage="Sessions revoked."
            trigger={
              <Button variant="outline" size="sm">
                <LogOut data-icon="inline-start" />
                Revoke sessions
              </Button>
            }
          />
        </div>
      </CardContent>
    </Card>
  );
}
