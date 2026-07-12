import type { Metadata } from "next";
import { KeyRound, ShieldCheck } from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import { ChangePasswordForm } from "@/components/settings/change-password-form";
import { SettingsForm } from "@/components/settings/settings-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { type ReminderCadence, type WritingTone } from "@/lib/constants";
import { hasPasswordCredential } from "@/lib/queries/account";
import { getProfile } from "@/lib/queries/profile";
import { listReviewCycleOptions } from "@/lib/queries/review-cycles";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser();

  const [profile, cycles, hasPassword] = await Promise.all([
    getProfile(user.id),
    listReviewCycleOptions(user.id),
    hasPasswordCredential(user.id),
  ]);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        eyebrow="Account"
        title="Settings"
        description="Your profile and defaults. These help tailor the documents Cookd generates."
      />

      <SettingsForm
        email={user.email}
        cycles={cycles}
        defaults={{
          name: user.name,
          role: profile?.role ?? "",
          company: profile?.company ?? "",
          preferredTone: (profile?.preferredTone as WritingTone) ?? "professional",
          captureReminderCadence:
            (profile?.captureReminderCadence as ReminderCadence) ?? "weekly",
          defaultReviewCycleId: profile?.defaultReviewCycleId ?? "none",
        }}
      />

      {hasPassword ? (
        <ChangePasswordForm />
      ) : (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <KeyRound className="size-4 text-brass" />
              Password
            </CardTitle>
            <CardDescription>How you sign in to Cookd.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-muted-foreground">
            You sign in with Google, so there&apos;s no password to manage here.
            Your account is secured through your Google sign-in.
          </CardContent>
        </Card>
      )}

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="size-4 text-brass" />
            Your data is private
          </CardTitle>
          <CardDescription>How Cookd handles your wins.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm leading-relaxed text-muted-foreground">
          Your wins are private to your account and are never shared with other
          users. When an AI feature is enabled, only the content needed for that
          request is sent to the configured provider — OpenAI by default, with
          response storage disabled, or Google Gemini if the rollback is active.
          Cookd is designed to ground drafts in your work rather than invent
          details; always review AI output before you rely on it.
        </CardContent>
      </Card>
    </div>
  );
}
