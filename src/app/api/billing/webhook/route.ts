import * as Sentry from "@sentry/nextjs";

import { isBillingConfigured } from "@/lib/billing/config";
import {
  processWebhook,
  verifyWebhookSignature,
  webhookHasMeta,
} from "@/lib/billing/webhook";

// HMAC verification needs the raw body and node:crypto.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isBillingConfigured()) {
    return new Response("Billing is not configured.", { status: 503 });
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
