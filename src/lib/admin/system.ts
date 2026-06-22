import { sql } from "drizzle-orm";

import { db } from "@/db";
import { adminEnv, isAdminConfigured } from "@/lib/admin/config";
import { isBillingConfigured } from "@/lib/billing/config";
import { isPostHogEnabled, isSentryEnabled } from "@/lib/observability/config";

export type IntegrationStatus = {
  name: string;
  enabled: boolean;
  detail?: string;
};

export type SystemStatus = Awaited<ReturnType<typeof getSystemStatus>>;

/** Masks an email for display, e.g. `daniel@x.com` → `d•••@x.com`. */
function maskEmail(email?: string): string | undefined {
  if (!email) return undefined;
  const [local, domain] = email.split("@");
  if (!domain) return email;
  return `${local.slice(0, 1)}•••@${domain}`;
}

/** Lightweight liveness check on the database connection. */
async function checkDatabase(): Promise<IntegrationStatus> {
  try {
    await db.execute(sql`select 1`);
    return { name: "Database", enabled: true, detail: "Connected" };
  } catch {
    return { name: "Database", enabled: false, detail: "Unreachable" };
  }
}

/**
 * A read-only snapshot of which integrations are configured, derived purely
 * from env presence (no secrets are returned). Useful for confirming a
 * deploy's wiring at a glance.
 */
export async function getSystemStatus() {
  const database = await checkDatabase();

  const integrations: IntegrationStatus[] = [
    database,
    {
      name: "Authentication",
      enabled: Boolean(process.env.BETTER_AUTH_SECRET),
      detail: process.env.BETTER_AUTH_URL || undefined,
    },
    {
      name: "Admin access",
      enabled: isAdminConfigured(),
      detail: maskEmail(adminEnv.email),
    },
    {
      name: "AI (Gemini)",
      enabled: Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY),
      detail: process.env.GOOGLE_GENERATIVE_AI_API_KEY
        ? process.env.GEMINI_MODEL || "gemini-3-flash-preview"
        : "Template fallback",
    },
    {
      name: "Billing (Lemon Squeezy)",
      enabled: isBillingConfigured(),
    },
    {
      name: "Email (Resend)",
      enabled: Boolean(process.env.RESEND_API_KEY),
      detail: process.env.RESEND_API_KEY ? undefined : "Console fallback",
    },
    {
      name: "Google sign-in",
      enabled: Boolean(
        process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
      ),
    },
    { name: "Sentry", enabled: isSentryEnabled() },
    { name: "PostHog", enabled: isPostHogEnabled() },
  ];

  return {
    environment: process.env.NODE_ENV ?? "development",
    integrations,
  };
}
