import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import {
  clientIp,
  rateLimit,
  rateLimitHeaders,
  type RateLimitPreset,
  type RateLimitResult,
} from "@/lib/rate-limit";

const AUTH_BODY_LIMIT_BYTES = 64 * 1_024;

type AuthProtection = {
  ipPolicy: RateLimitPreset;
  emailPolicy?: RateLimitPreset;
};

/** Only public Better Auth mutations with meaningful abuse or email cost. */
function protectionFor(pathname: string): AuthProtection | null {
  if (pathname.endsWith("/sign-in/email")) {
    return { ipPolicy: "authSignIn" };
  }
  if (pathname.endsWith("/sign-up/email")) {
    return { ipPolicy: "authSignUp" };
  }
  if (
    pathname.endsWith("/request-password-reset") ||
    pathname.endsWith("/forget-password")
  ) {
    return {
      ipPolicy: "authEmailIp",
      emailPolicy: "authEmailAddress",
    };
  }
  if (pathname.endsWith("/send-verification-email")) {
    return {
      ipPolicy: "authEmailIp",
      emailPolicy: "authEmailAddress",
    };
  }
  if (pathname.endsWith("/reset-password")) {
    return { ipPolicy: "authPasswordReset" };
  }
  return null;
}

export async function proxy(request: NextRequest) {
  if (request.method !== "POST") return NextResponse.next();

  const protection = protectionFor(request.nextUrl.pathname);
  if (!protection) return NextResponse.next();

  const body = await readSmallAuthBody(request);
  if (body instanceof Response) return body;

  const ipResult = await rateLimit(
    protection.ipPolicy,
    clientIp(request.headers),
  );
  if (!ipResult.success) return blockedResponse(ipResult);

  if (protection.emailPolicy && body.email) {
    const emailResult = await rateLimit(protection.emailPolicy, body.email);
    if (!emailResult.success) return blockedResponse(emailResult);
  }

  const response = NextResponse.next();
  for (const [name, value] of Object.entries(rateLimitHeaders(ipResult))) {
    response.headers.set(name, value);
  }
  return response;
}

async function readSmallAuthBody(
  request: NextRequest,
): Promise<{ email: string | null } | Response> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > AUTH_BODY_LIMIT_BYTES) {
    return NextResponse.json(
      { message: "This request is too large.", code: "PAYLOAD_TOO_LARGE" },
      { status: 413 },
    );
  }

  const text = await request.clone().text();
  if (new TextEncoder().encode(text).byteLength > AUTH_BODY_LIMIT_BYTES) {
    return NextResponse.json(
      { message: "This request is too large.", code: "PAYLOAD_TOO_LARGE" },
      { status: 413 },
    );
  }

  try {
    const body = JSON.parse(text) as { email?: unknown };
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : null;
    return { email };
  } catch {
    // Better Auth owns schema/error handling; the IP bucket still applies.
    return { email: null };
  }
}

function blockedResponse(result: RateLimitResult) {
  const unavailable = result.reason === "unavailable";
  return NextResponse.json(
    {
      message: unavailable
        ? "Security checks are temporarily unavailable. Please try again shortly."
        : "Too many attempts. Please wait before trying again.",
      code: unavailable ? "ABUSE_PROTECTION_UNAVAILABLE" : "RATE_LIMITED",
    },
    {
      status: unavailable ? 503 : 429,
      headers: rateLimitHeaders(result),
    },
  );
}

export const config = {
  matcher: "/api/auth/:path*",
};
