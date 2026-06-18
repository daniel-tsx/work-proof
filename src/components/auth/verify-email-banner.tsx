"use client";

import { useState } from "react";
import { Loader2, MailWarning } from "lucide-react";
import { toast } from "sonner";

import { sendVerificationEmail } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

type Props = { email: string };

export function VerifyEmailBanner({ email }: Props) {
  const [sending, setSending] = useState(false);

  async function resend() {
    setSending(true);
    const { error } = await sendVerificationEmail({
      email,
      callbackURL: "/dashboard",
    });
    setSending(false);

    if (error) {
      toast.error(error.message ?? "Couldn't send the email. Try again.");
      return;
    }
    toast.success("Verification email sent. Check your inbox.");
  }

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-xl border border-brass/30 bg-brass/5 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <MailWarning className="size-5 shrink-0 text-brass" />
        <div>
          <p className="font-medium">Verify your email</p>
          <p className="text-sm text-muted-foreground">
            Confirm{" "}
            <span className="font-medium text-foreground">{email}</span> to
            secure your account. Check your inbox for the link.
          </p>
        </div>
      </div>
      <Button
        variant="outline"
        onClick={resend}
        disabled={sending}
        className="shrink-0"
      >
        {sending && <Loader2 className="animate-spin" data-icon="inline-start" />}
        Resend email
      </Button>
    </div>
  );
}
