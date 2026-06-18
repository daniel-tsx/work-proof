/**
 * Transactional email.
 *
 * Sends via Resend when `RESEND_API_KEY` is set. Without a key (local dev),
 * the message — including any action link — is logged to the server console so
 * password-reset and email-verification flows stay fully exercisable with no
 * external setup. Mirrors how the AI layer falls back when `ANTHROPIC_API_KEY`
 * is unset (see `src/lib/ai`).
 */

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const DEFAULT_FROM = "WorkProof <onboarding@resend.dev>";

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
          <tr><td style="font-size:18px;font-weight:600;letter-spacing:-0.01em;">WorkProof</td></tr>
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
      </td></tr>
    </table>
  </body>
</html>`;
}

export function resetPasswordEmail(url: string): Omit<SendEmailParams, "to"> {
  return {
    subject: "Reset your WorkProof password",
    text: `Reset your WorkProof password using this link (valid for 1 hour): ${url}`,
    html: layout({
      heading: "Reset your password",
      body: "We received a request to reset your WorkProof password. This link is valid for one hour. If you didn't request this, you can safely ignore this email.",
      cta: "Reset password",
      url,
    }),
  };
}

export function verificationEmail(url: string): Omit<SendEmailParams, "to"> {
  return {
    subject: "Verify your WorkProof email",
    text: `Confirm your email to finish setting up WorkProof: ${url}`,
    html: layout({
      heading: "Verify your email",
      body: "Confirm this is your email address to secure your WorkProof account and keep your wins safe.",
      cta: "Verify email",
      url,
    }),
  };
}
