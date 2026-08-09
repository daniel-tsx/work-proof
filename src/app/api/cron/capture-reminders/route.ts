import * as Sentry from "@sentry/nextjs";

import { sendCaptureReminders } from "@/lib/reminders";

// Runs on the project's default Node runtime. Reading the Authorization request
// header keeps this GET request-time under Cache Components.

/**
 * Daily capture-reminder cron. Vercel Cron invokes this with
 * `Authorization: Bearer <CRON_SECRET>`; without a matching secret it's a 401,
 * so the endpoint is inert until `CRON_SECRET` is configured.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized.", { status: 401 });
  }

  try {
    const result = await sendCaptureReminders();
    return Response.json({ ok: true, ...result });
  } catch (error) {
    console.error("[cron] capture-reminders failed:", error);
    Sentry.captureException(error);
    return new Response("Reminder job failed.", { status: 500 });
  }
}
