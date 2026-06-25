/**
 * Transactional email.
 *
 * Sends via Resend when `RESEND_API_KEY` is set. Without a key (local dev),
 * the message — including any action link — is logged to the server console so
 * password-reset and email-verification flows stay fully exercisable with no
 * external setup. Mirrors how the AI layer falls back when
 * `GOOGLE_GENERATIVE_AI_API_KEY` is unset (see `src/lib/ai`).
 */

import { EASTBASE_NAME, EASTBASE_URL } from "@/lib/seo";

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const DEFAULT_FROM = "Cookd <onboarding@resend.dev>";

type SendEmailParams = {
  to: string;
  subject: string;
  html: string;
  /** Plain-text fallback; also what the dev console fallback prints. */
  text: string;
};

export async function sendEmail({ to, subject, html, text }: SendEmailParams) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.info(
      `[email] no RESEND_API_KEY — dev fallback. Not sent.\n` +
        `  to:      ${to}\n` +
        `  subject: ${subject}\n` +
        `  ${text}`,
    );
    return;
  }

  const res = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? DEFAULT_FROM,
      to,
      subject,
      html,
      text,
    }),
  });

  if (!res.ok) {
    throw new Error(`Resend send failed (${res.status}): ${await res.text()}`);
  }
}

/** Minimal, on-brand HTML wrapper for a single call-to-action email. */
function layout({
  heading,
  body,
  cta,
  url,
}: {
  heading: string;
  body: string;
  cta: string;
  url: string;
}) {
  return `<!doctype html>
<html>
  <body style="margin:0;background:#f5f3ee;font-family:Georgia,'Times New Roman',serif;color:#1c1a17;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border:1px solid #e6e1d6;border-radius:12px;padding:32px;">
          <tr><td style="font-size:18px;font-weight:600;letter-spacing:-0.01em;">Cookd</td></tr>
          <tr><td style="padding-top:20px;font-size:22px;font-weight:600;">${heading}</td></tr>
          <tr><td style="padding-top:12px;font-size:15px;line-height:1.6;color:#46413a;">${body}</td></tr>
          <tr><td style="padding-top:24px;">
            <a href="${url}" style="display:inline-block;background:#1c1a17;color:#ffffff;text-decoration:none;font-size:15px;padding:12px 20px;border-radius:8px;">${cta}</a>
          </td></tr>
          <tr><td style="padding-top:24px;font-size:13px;line-height:1.6;color:#8a8378;">
            If the button doesn't work, copy and paste this link:<br />
            <a href="${url}" style="color:#8a8378;">${url}</a>
          </td></tr>
        </table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;">
          <tr><td align="center" style="padding-top:16px;font-size:12px;line-height:1.5;color:#8a8378;">
            Cookd is a product from <a href="${EASTBASE_URL}" style="color:#8a8378;text-decoration:underline;">${EASTBASE_NAME}</a>.
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

export function resetPasswordEmail(url: string): Omit<SendEmailParams, "to"> {
  return {
    subject: "Reset your Cookd password",
    text: `Reset your Cookd password using this link (valid for 1 hour): ${url}`,
    html: layout({
      heading: "Reset your password",
      body: "We received a request to reset your Cookd password. This link is valid for one hour. If you didn't request this, you can safely ignore this email.",
      cta: "Reset password",
      url,
    }),
  };
}

export function captureReminderEmail({
  name,
  cadence,
  url,
  settingsUrl,
}: {
  name: string;
  cadence: string;
  url: string;
  settingsUrl: string;
}): Omit<SendEmailParams, "to"> {
  const firstName = name.split(" ")[0] || "there";
  const since = cadence === "biweekly" ? "a couple of weeks" : "a week";
  return {
    subject: "Add your recent wins to Cookd",
    text:
      `Hi ${firstName}, it's been over ${since} since you last added a win to Cookd. ` +
      `Capture something recent — a problem you solved, someone you helped, a decision ` +
      `you drove. It only takes a minute: ${url}\n\n` +
      `Change how often we remind you (or turn it off) in Settings: ${settingsUrl}`,
    html: layout({
      heading: "Keep your record current",
      body:
        `Hi ${firstName}, it's been over ${since} since you last added a win to Cookd. ` +
        `A quick note now — a problem you solved, someone you helped, a decision you drove — ` +
        `is future evidence for your next review, and it only takes a minute.` +
        `<br /><br />` +
        `Not the right time? Change how often we remind you (or turn it off) in ` +
        `<a href="${settingsUrl}" style="color:#8a8378;">Settings</a>.`,
      cta: "Add a win",
      url,
    }),
  };
}

export function verificationEmail(url: string): Omit<SendEmailParams, "to"> {
  return {
    subject: "Verify your Cookd email",
    text: `Confirm your email to finish setting up Cookd: ${url}`,
    html: layout({
      heading: "Verify your email",
      body: "Confirm this is your email address to secure your Cookd account and keep your wins safe.",
      cta: "Verify email",
      url,
    }),
  };
}
