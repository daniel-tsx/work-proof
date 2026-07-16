/**
 * Renders every transactional email template to static HTML files so they can
 * be reviewed in a browser without sending anything. Local-only tooling — no
 * provider call, no network, no route (so nothing can be exposed in prod).
 *
 * Usage: `pnpm email:preview` → writes `.email-previews/*.html` + an index,
 * including edge-case fixtures (long name, HTML-injection attempt, blank name).
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import {
  captureReminderEmail,
  resetPasswordEmail,
  verificationEmail,
} from "@/lib/email";

const OUT_DIR = join(process.cwd(), ".email-previews");

const ACTION_URL =
  "https://www.cookd.work/api/auth/verify-email?token=preview-token-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa&callbackURL=%2Fdashboard";
const RESET_URL =
  "https://www.cookd.work/reset-password?token=preview-token-bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";

const previews: Array<{
  slug: string;
  label: string;
  email: { subject: string; html: string; text: string };
}> = [
  {
    slug: "verification",
    label: "Email verification",
    email: verificationEmail(ACTION_URL),
  },
  {
    slug: "reset-password",
    label: "Password reset",
    email: resetPasswordEmail(RESET_URL),
  },
  {
    slug: "capture-reminder-weekly",
    label: "Capture reminder — weekly",
    email: captureReminderEmail({
      name: "Daniel Nguyen",
      cadence: "weekly",
      url: "https://www.cookd.work/wins/quick",
      settingsUrl: "https://www.cookd.work/settings",
    }),
  },
  {
    slug: "capture-reminder-biweekly-long-name",
    label: "Capture reminder — biweekly, long name",
    email: captureReminderEmail({
      name: "Maximiliana-Wilhelmina Konstantinopolous van der Recklinghausen",
      cadence: "biweekly",
      url: "https://www.cookd.work/wins/quick",
      settingsUrl: "https://www.cookd.work/settings",
    }),
  },
  {
    slug: "capture-reminder-injection",
    label: "Capture reminder — HTML-injection attempt in name (must render escaped)",
    email: captureReminderEmail({
      name: '<img src=x onerror=alert(1)>"><script>alert(2)</script>',
      cadence: "weekly",
      url: "https://www.cookd.work/wins/quick",
      settingsUrl: "https://www.cookd.work/settings",
    }),
  },
  {
    slug: "capture-reminder-blank-name",
    label: "Capture reminder — blank name (falls back to “there”)",
    email: captureReminderEmail({
      name: "  ",
      cadence: "weekly",
      url: "https://www.cookd.work/wins/quick",
      settingsUrl: "https://www.cookd.work/settings",
    }),
  },
];

mkdirSync(OUT_DIR, { recursive: true });

for (const { slug, email } of previews) {
  writeFileSync(join(OUT_DIR, `${slug}.html`), email.html);
  writeFileSync(join(OUT_DIR, `${slug}.txt`), email.text);
}

const index = `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8" /><title>Cookd email previews</title></head>
  <body style="margin:0;padding:32px;background:#faf9f5;font-family:Georgia,serif;color:#2a2622;">
    <h1 style="font-size:22px;">Cookd email previews</h1>
    <p style="font-family:Helvetica,Arial,sans-serif;font-size:14px;color:#6b665a;">
      Rendered from <code>src/lib/email.ts</code>. Nothing here was sent.
    </p>
    <ul style="font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:2.2;">
${previews
  .map(
    ({ slug, label, email }) =>
      `      <li><a href="./${slug}.html">${label}</a> — <em>${email.subject}</em> (<a href="./${slug}.txt">text</a>)</li>`,
  )
  .join("\n")}
    </ul>
  </body>
</html>`;

writeFileSync(join(OUT_DIR, "index.html"), index);
console.log(`[email:preview] wrote ${previews.length} templates to .email-previews/`);
