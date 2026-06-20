import * as Sentry from "@sentry/nextjs";

import { isBillingConfigured } from "@/lib/billing/config";
import {
  processWebhook,
  verifyWebhookSignature,
  webhookHasMeta,
} from "@/lib/billing/webhook";
import { rateLimit } from "@/lib/rate-limit";

// HMAC verification needs the raw body and node:crypto.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isBillingConfigured()) {
    return new Response("Billing is not configured.", { status: 503 });
  }

  // Defense-in-depth flood guard only — the real security boundary is the HMAC
  // signature check below. Keyed by source IP and set well above Lemon Squeezy's
  // real delivery rate; no-ops when Upstash isn't configured.
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";
  const limited = await rateLimit("webhook", ip);
  if (!limited.success) {
    return new Response("Too many requests.", {
      status: 429,
      headers: { "Retry-After": String(limited.retryAfter) },
    });
  }

  // Read the raw body BEFORE parsing — the signature is over these exact bytes.
  const rawBody = await request.text();

  if (!verifyWebhookSignature(rawBody, request.headers.get("X-Signature"))) {
    return new Response("Invalid signature.", { status: 401 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return new Response("Invalid JSON.", { status: 400 });
  }

  if (!webhookHasMeta(payload)) {
    return new Response("Unrecognized payload.", { status: 400 });
  }

  try {
    await processWebhook(payload);
  } catch (error) {
    // Already logged + recorded. Non-2xx so Lemon Squeezy retries delivery.
    console.error("[billing] webhook error:", error);
    Sentry.captureException(error);
    return new Response("Webhook processing failed.", { status: 500 });
  }

  return new Response("OK", { status: 200 });
}
