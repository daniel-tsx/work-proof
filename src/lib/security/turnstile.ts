import { captcha } from "better-auth/plugins";

import {
  TURNSTILE_ACTION,
  TURNSTILE_TEST_ACTION,
} from "@/lib/security/turnstile-config";

// Cloudflare's official always-pass test secret. It is intentionally restricted
// to non-production environments and accepts only dummy test tokens.
const DEVELOPMENT_TEST_SECRET = "1x0000000000000000000000000000000AA";
const TURNSTILE_TEST_SECRETS = new Set([
  DEVELOPMENT_TEST_SECRET,
  "2x0000000000000000000000000000000AA",
  "3x0000000000000000000000000000000AA",
]);

type TurnstilePluginOverrides = {
  secretKey?: string;
  allowedHostnames?: string[];
  siteVerifyURLOverride?: string;
};

export function isTurnstileConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() &&
      process.env.TURNSTILE_SECRET_KEY?.trim(),
  );
}

/**
 * Better Auth performs the Siteverify call server-side and rejects missing,
 * invalid, expired, replayed, wrong-action, wrong-hostname, and provider-error
 * responses. Only signup and password-reset email requests are challenged.
 */
export function createTurnstilePlugin(
  overrides: TurnstilePluginOverrides = {},
) {
  const production = process.env.NODE_ENV === "production";
  const secretKey =
    overrides.secretKey ??
    process.env.TURNSTILE_SECRET_KEY?.trim() ??
    (production ? "" : DEVELOPMENT_TEST_SECRET);
  const hostnames = overrides.allowedHostnames ?? allowedHostnames();

  // Better Auth intentionally skips hostname comparison for an empty list.
  // Keep production closed if both configured app URLs are missing/invalid.
  if (production && hostnames.length === 0) {
    hostnames.push("invalid-turnstile-hostname.invalid");
  }

  return captcha({
    provider: "cloudflare-turnstile",
    secretKey,
    endpoints: ["/sign-up/email", "/request-password-reset"],
    expectedAction: TURNSTILE_TEST_SECRETS.has(secretKey)
      ? TURNSTILE_TEST_ACTION
      : TURNSTILE_ACTION,
    allowedHostnames: hostnames,
    siteVerifyURLOverride: overrides.siteVerifyURLOverride,
  });
}

function allowedHostnames(): string[] {
  const hostnames = new Set<string>();
  for (const value of [
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_URL,
  ]) {
    if (!value) continue;
    try {
      const url = value.includes("://") ? value : `https://${value}`;
      hostnames.add(new URL(url).hostname);
    } catch {
      // Better Auth reports its own invalid base URL configuration separately.
    }
  }

  if (process.env.NODE_ENV !== "production") {
    hostnames.add("localhost");
    hostnames.add("127.0.0.1");
  }

  return [...hostnames];
}
