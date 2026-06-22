"use client";

import { useEffect } from "react";
import Link from "next/link";
import * as Sentry from "@sentry/nextjs";
import { RotateCw } from "lucide-react";

import { ArchiveState } from "@/components/app/archive-state";
import { Button } from "@/components/ui/button";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
    Sentry.captureException(error);
  }, [error]);

  return (
    <ArchiveState
      stamp="Misprint"
      eyebrow="Error · unexpected"
      title="Something slipped out of order"
      description="A page came loose. Your records are safe — try again in a moment."
    >
      <Button onClick={reset}>
        <RotateCw data-icon="inline-start" />
        Try again
      </Button>
      <Button variant="outline" render={<Link href="/dashboard" />}>
        Back to dashboard
      </Button>
    </ArchiveState>
  );
}
