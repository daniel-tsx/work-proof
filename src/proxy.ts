import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { rateLimit } from "@/lib/rate-limit";

/**
 * Proxy (Next.js 16's renamed Middleware). Its only job here is to IP rate-limit
 * the unauthenticated BetterAuth endpoints — the app's main public attack
 * surface (credential stuffing, signup spam, password-reset email bombing).
 *
 * It deliberately touches *only* the sensitive POST paths: session reads
 * (`get-session`), OAuth callbacks, and GET verification links pass straight
 * through, so normal auth traffic isn't slowed and no Redis command is spent on
 * it. When Upstash isn't configured the limiter fails open (see `rate-limit.ts`).
 *
 * Note: Server Actions are POSTs to their *page* route, not `/api/auth/*`, so
 * they aren't covered here by design — AI burst limits live inside the actions.
 */

// POST endpoints worth limiting. Matched as path fragments so this stays robust
// across BetterAuth's route spellings (e.g. /sign-in/email, /sign-in/social).
const SENSITIVE_AUTH_PATHS = [
  "/sign-in",
  "/sign-up",
  "/forget-password",
  "/request-password-reset",
  "/reset-password",
  "/send-verification-email",
];

/** Best-effort client IP from proxy headers (NextRequest has no `.ip`). */
function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isSensitive =
    request.method === "POST" &&
    SENSITIVE_AUTH_PATHS.some((p) => pathname.includes(p));

  if (!isSensitive) return NextResponse.next();

  const { success, retryAfter } = await rateLimit("auth", clientIp(request));
  if (success) return NextResponse.next();

  return NextResponse.json(
    { error: "Too many attempts. Please try again in a few minutes." },
    { status: 429, headers: { "Retry-After": String(retryAfter) } },
  );
}

export const config = {
  matcher: "/api/auth/:path*",
};
