/**
 * Transactional email — sending + the shared template system.
 *
 * Sends via Resend when `RESEND_API_KEY` is set. Non-production environments
 * may run without a key, but never print recipients or action links. Production
 * fails closed so reset/verification tokens cannot leak into platform logs.
 *
 * Templates share one email-safe "Editorial Archive" layout (table-based,
 * inline styles, ~560px, light-scheme): a brass kept-rule over a paper card,
 * mono ledger eyebrow, serif headline, evergreen action button. All dynamic
 * values pass through `escapeHtml` — user-authored content (names) must never
 * reach the HTML raw. Every email ships an equivalent plain-text body.
 */

import { EASTBASE_NAME, EASTBASE_URL, SITE_URL } from "@/lib/seo";

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const DEFAULT_FROM = "Cookd <onboarding@resend.dev>";
const SUPPORT_EMAIL = "support@eastbase.studio";
const SEND_TIMEOUT_MS = 10_000;

type SendEmailParams = {
  to: string;
  subject: string;
  html: string;
  /** Plain-text fallback; also what the dev console fallback prints. */
  text: string;
};

export async function sendEmail({ to, subject, html, text }: SendEmailParams) {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Transactional email is not configured.");
    }
    console.info(`[email] no RESEND_API_KEY; message not sent (${subject})`);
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
      reply_to: SUPPORT_EMAIL,
      subject,
      html,
      text,
    }),
    signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
  });

  if (!res.ok) {
    throw new Error(`Resend send failed with status ${res.status}.`);
  }
}

/* -------------------------------------------------------------------------
 * Template system
 * ---------------------------------------------------------------------- */

/**
 * Email-safe sRGB approximations of the design tokens in `globals.css`
 * (email clients read neither CSS variables nor OKLCH — same reason as
 * `BRAND` in `seo.ts`).
 */
const COLOR = {
  paper: "#faf9f5",
  card: "#ffffff",
  ink: "#2a2622",
  body: "#46413a",
  faint: "#6b665a",
  hairline: "#e6e1d6",
  evergreen: "#37685b",
  brass: "#b0894c",
} as const;

/** Email-safe stand-ins for Fraunces / Geist Sans / Geist Mono. */
const FONT = {
  serif: "Georgia, 'Times New Roman', serif",
  sans: "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif",
  mono: "'Courier New', Courier, monospace",
} as const;

/** Escapes a dynamic value for interpolation into email HTML (text or attribute). */
export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

type EmailTemplate = {
  /** Hidden inbox preview line shown after the subject. */
  preheader: string;
  /** Mono ledger label above the headline, e.g. "Account security". */
  eyebrow: string;
  heading: string;
  /** Paragraph inner-HTML — dynamic values must already be escaped. */
  paragraphsHtml: string[];
  cta: { label: string; url: string };
  /** Small print under the hairline (ignore-this notices, preferences). Escaped by caller. */
  finePrintHtml: string;
};

/**
 * The shared "Editorial Archive" layout: table-based with inline styles for
 * Gmail/Apple Mail/Outlook, fluid to a 560px column, light color-scheme
 * pinned, hidden preheader, and a bgcolor-based button that renders without
 * images or unsupported CSS.
 */
function renderEmail({
  preheader,
  eyebrow,
  heading,
  paragraphsHtml,
  cta,
  finePrintHtml,
}: EmailTemplate): string {
  const url = escapeHtml(cta.url);
  const paragraphs = paragraphsHtml
    .map(
      (html, i) =>
        `<tr><td style="padding-top:${i === 0 ? 14 : 12}px;font-family:${FONT.sans};font-size:15px;line-height:1.65;color:${COLOR.body};">${html}</td></tr>`,
    )
    .join("\n            ");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <meta name="supported-color-schemes" content="light" />
    <title>${escapeHtml(heading)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:${COLOR.paper};">
    <div style="display:none;overflow:hidden;line-height:1px;opacity:0;max-height:0;max-width:0;mso-hide:all;">${escapeHtml(preheader)}${"&nbsp;&zwnj;".repeat(40)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLOR.paper}">
      <tr>
        <td align="center" style="padding:40px 16px 32px;">
          <!--[if mso]><table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td><![endif]-->
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
            <tr>
              <td style="padding:0 4px 14px;font-family:${FONT.serif};font-size:19px;font-weight:bold;letter-spacing:-0.01em;color:${COLOR.ink};">Cookd</td>
            </tr>
            <tr>
              <td style="background-color:${COLOR.card};border:1px solid ${COLOR.hairline};border-top:3px solid ${COLOR.brass};border-radius:12px;padding:30px 32px 28px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td style="font-family:${FONT.mono};font-size:11px;line-height:1;letter-spacing:2px;text-transform:uppercase;color:${COLOR.evergreen};">${escapeHtml(eyebrow)}</td>
                  </tr>
                  <tr>
                    <td style="padding-top:14px;font-family:${FONT.serif};font-size:24px;line-height:1.3;font-weight:bold;color:${COLOR.ink};">${escapeHtml(heading)}</td>
                  </tr>
            ${paragraphs}
                  <tr>
                    <td style="padding-top:26px;">
                      <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td bgcolor="${COLOR.evergreen}" style="border-radius:8px;">
                            <a href="${url}" target="_blank" style="display:inline-block;padding:12px 22px;font-family:${FONT.sans};font-size:15px;font-weight:bold;line-height:1.2;color:#ffffff;text-decoration:none;border-radius:8px;">${escapeHtml(cta.label)}</a>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding-top:24px;font-family:${FONT.sans};font-size:13px;line-height:1.6;color:${COLOR.faint};">
                      If the button doesn't work, copy and paste this link into your browser:<br />
                      <a href="${url}" style="color:${COLOR.faint};text-decoration:underline;word-break:break-all;">${url}</a>
                    </td>
                  </tr>
                  <tr><td style="padding-top:22px;"></td></tr>
                  <tr>
                    <td style="border-top:1px solid ${COLOR.hairline};padding-top:16px;font-family:${FONT.sans};font-size:13px;line-height:1.6;color:${COLOR.faint};">${finePrintHtml}</td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:20px 8px 0;font-family:${FONT.sans};font-size:12px;line-height:1.8;color:${COLOR.faint};">
                <span style="font-family:${FONT.serif};font-style:italic;">A year of your work, kept.</span><br />
                Cookd is a product from <a href="${EASTBASE_URL}" style="color:${COLOR.faint};text-decoration:underline;">${EASTBASE_NAME}</a>
                &nbsp;&middot;&nbsp; Questions? <a href="mailto:${SUPPORT_EMAIL}" style="color:${COLOR.faint};text-decoration:underline;">${SUPPORT_EMAIL}</a>
              </td>
            </tr>
          </table>
          <!--[if mso]></td></tr></table><![endif]-->
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

const TEXT_FOOTER = [
  "—",
  `A year of your work, kept. ${SITE_URL}`,
  `Cookd is a product from ${EASTBASE_NAME} · Questions? ${SUPPORT_EMAIL}`,
].join("\n");

/* -------------------------------------------------------------------------
 * Templates
 * ---------------------------------------------------------------------- */

export function verificationEmail(url: string): Omit<SendEmailParams, "to"> {
  return {
    subject: "Confirm your email to finish setting up Cookd",
    text: [
      "Confirm your email",
      "",
      "You're one step from a working Cookd account. Confirming your email keeps your wins, goals, and learning tied to an address only you control.",
      "",
      `Confirm email: ${url}`,
      "",
      "The link works for one hour. If it expires, sign in and request a fresh one from the banner inside the app.",
      "",
      "Didn't create a Cookd account? Someone may have typed your address by mistake — you can safely ignore this email and nothing will change.",
      "",
      TEXT_FOOTER,
    ].join("\n"),
    html: renderEmail({
      preheader: "One click to secure your account. The link works for one hour.",
      eyebrow: "Getting started",
      heading: "Confirm your email",
      paragraphsHtml: [
        "You're one step from a working Cookd account. Confirming your email keeps your wins, goals, and learning tied to an address only you control.",
        "The link works for one hour. If it expires, sign in and request a fresh one from the banner inside the app.",
      ],
      cta: { label: "Confirm email", url },
      finePrintHtml:
        "Didn't create a Cookd account? Someone may have typed your address by mistake &mdash; you can safely ignore this email and nothing will change.",
    }),
  };
}

export function resetPasswordEmail(url: string): Omit<SendEmailParams, "to"> {
  return {
    subject: "Reset your Cookd password",
    text: [
      "Reset your password",
      "",
      "We received a request to reset the password for your Cookd account. Use this link to choose a new one (works for one hour, single use):",
      "",
      url,
      "",
      "Didn't request this? You can safely ignore this email — your password stays as it is.",
      "",
      TEXT_FOOTER,
    ].join("\n"),
    html: renderEmail({
      preheader:
        "The link works for one hour. If you didn't ask for this, you can ignore it.",
      eyebrow: "Account security",
      heading: "Reset your password",
      paragraphsHtml: [
        "We received a request to reset the password for your Cookd account. Use the button below to choose a new one.",
        "The link works for one hour and can be used once.",
      ],
      cta: { label: "Choose a new password", url },
      finePrintHtml:
        `Didn't request this? You can safely ignore this email &mdash; your password stays as it is. If these keep arriving, write to <a href="mailto:${SUPPORT_EMAIL}" style="color:${COLOR.faint};text-decoration:underline;">${SUPPORT_EMAIL}</a>.`,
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
  const firstName = name.trim().split(/\s+/)[0] || "there";
  const since = cadence === "biweekly" ? "a couple of weeks" : "a week";
  const cadenceLabel = cadence === "biweekly" ? "every two weeks" : "weekly";
  return {
    subject: "Add your recent wins to Cookd",
    text: [
      `Hi ${firstName},`,
      "",
      `It's been over ${since} since your last win landed in Cookd. A quick note — a problem you solved, someone you helped, a decision you drove — is future evidence for your next review, and it takes about a minute.`,
      "",
      `Add a win: ${url}`,
      "",
      `You're getting this because reminders are set to ${cadenceLabel}. Change the cadence, or turn reminders off, in Settings: ${settingsUrl}`,
      "",
      TEXT_FOOTER,
    ].join("\n"),
    html: renderEmail({
      preheader:
        "A minute of capture now is evidence you'll be glad to have at review time.",
      eyebrow: "Capture reminder",
      heading: "Keep your record current",
      paragraphsHtml: [
        `Hi ${escapeHtml(firstName)}, it's been over ${since} since your last win landed in Cookd. A quick note &mdash; a problem you solved, someone you helped, a decision you drove &mdash; is future evidence for your next review, and it takes about a minute.`,
      ],
      cta: { label: "Add a win", url },
      finePrintHtml:
        `You're getting this because reminders are set to ${escapeHtml(cadenceLabel)}. Change the cadence &mdash; or turn reminders off &mdash; in <a href="${escapeHtml(settingsUrl)}" style="color:${COLOR.faint};text-decoration:underline;">Settings</a>.`,
    }),
  };
}
