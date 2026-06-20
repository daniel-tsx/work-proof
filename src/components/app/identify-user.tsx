"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
import { usePostHog } from "posthog-js/react";

import { isPostHogEnabled, isSentryEnabled } from "@/lib/observability/config";

/**
 * Associates the signed-in user with PostHog + Sentry on the client. Rendered in
 * the authenticated layout, so it only runs for logged-in users — anonymous
 * marketing/auth routes never identify. Conservative PII: id + email only.
 * The matching PostHog `reset()` on sign-out lives in nav-user.tsx.
 */
export function IdentifyUser({ id, email }: { id: string; email: string }) {
  const posthog = usePostHog();

  useEffect(() => {
    if (isPostHogEnabled()) posthog?.identify(id, { email });
    if (isSentryEnabled()) Sentry.setUser({ id, email });
  }, [posthog, id, email]);

  return null;
}
