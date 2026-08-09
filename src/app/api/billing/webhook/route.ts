import * as Sentry from "@sentry/nextjs";

import { isBillingConfigured } from "@/lib/billing/config";
import {
  processWebhook,
  verifyWebhookSignature,
  webhookHasMeta,
} from "@/lib/billing/webhook";
import { clientIp, rateLimit, rateLimitHeaders } from "@/lib/rate-limit";

// HMAC verification needs the raw body and node:crypto. The project uses the
// Node runtime by default; POST handlers are request-time and are never
// prerendered, so Cache Components needs no route-segment overrides here.
const MAX_WEBHOOK_BYTES = 256 * 1_024;

export async function POST(request: Request) {
  if (!isBillingConfigured()) {
    return new Response("Billing is not configured.", { status: 503 });
  }

  // Defense-in-depth flood guard only — the real security boundary is the HMAC
  // signature check below. Keyed by source IP and set well above Lemon Squeezy's
  // real delivery rate; no-ops when Upstash isn't configured.
  const limited = await rateLimit("webhook", clientIp(request.headers));
  if (!limited.success) {
    return new Response("Too many requests.", {
      status: 429,
      headers: rateLimitHeaders(limited),
    });
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_WEBHOOK_BYTES) {
    return new Response("Payload too large.", { status: 413 });
  }

  // Read the raw body BEFORE parsing — the signature is over these exact bytes.
  // Enforce the cap while streaming so a chunked request cannot force an
  // unbounded allocation before it can be rejected.
  const rawBody = await readLimitedBody(request, MAX_WEBHOOK_BYTES);
  if (rawBody === null) {
    return new Response("Payload too large.", { status: 413 });
  }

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

async function readLimitedBody(
  request: Request,
  maxBytes: number,
): Promise<string | null> {
  if (!request.body) return "";

  const reader = request.body.getReader();
  const chunks: Buffer[] = [];
  let bytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(Buffer.from(value));
  }

  return Buffer.concat(chunks, bytes).toString("utf8");
}
