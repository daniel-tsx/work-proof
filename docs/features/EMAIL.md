# Cookd — Transactional Email

Status: **current** · Last verified: **2026-07-17**

How Cookd builds and sends email. **Code is the source of truth** —
[`src/lib/email.ts`](../../src/lib/email.ts) holds both the send layer and every
template; this doc summarizes it.

## The three emails

| Email | Trigger | File / symbol |
| --- | --- | --- |
| Email verification | BetterAuth `sendOnSignUp` + the in-app resend banner | `verificationEmail()` via `src/lib/auth.ts` |
| Password reset | BetterAuth `sendResetPassword` (`/forgot-password`) | `resetPasswordEmail()` via `src/lib/auth.ts` |
| Capture reminder | Daily Vercel Cron (`/api/cron/capture-reminders`) — **built but dormant/unreleased** pre-launch | `captureReminderEmail()` via `src/lib/reminders.ts` |

Both auth links expire after **one hour** (BetterAuth defaults) and the copy
says so. The reminder is a product notification, not marketing: it explains why
it arrived (the user's cadence) and links to Settings to change or stop it.

## Sending (`sendEmail`)

- Raw Resend REST call (no SDK). `RESEND_API_KEY` unset → **production throws**
  (fail closed, so tokens can't leak into logs); dev logs only the subject.
- `from`: `EMAIL_FROM` env (default: Resend sandbox `Cookd <onboarding@resend.dev>`).
  Switching to a verified sender (e.g. `Cookd <hello@eastbase.studio>`) is a
  **human-only** step — Resend domain verification, see `AGENTS.md` §5.
- `reply_to`: always `support@eastbase.studio`.
- 10s abort timeout; non-2xx responses throw with the status only (never the body).

## Template system ("Editorial Archive", email-safe)

One shared `renderEmail()` layout — table-based, fully inline styles, fluid to a
**560px** column, MSO ghost table for Outlook, light `color-scheme` pinned:

- **Signature:** a 3px **brass kept-rule** across the card top (the seal's
  ledger header rule), mono uppercase **eyebrow** per category ("Getting
  started" / "Account security" / "Capture reminder"), Georgia serif headline,
  **evergreen** bgcolor button (bulletproof, image-free), hairline-ruled fine
  print, and the italic "*A year of your work, kept.*" footer with the
  Eastbase + support identity.
- **Colors** are email-safe sRGB approximations of the `globals.css` tokens
  (same rationale as `BRAND` in `src/lib/seo.ts`); fonts are safe stand-ins
  for Fraunces/Geist (Georgia / system sans / Courier).
- **Safety:** every dynamic value goes through `escapeHtml()` — user-authored
  names must never reach the HTML raw. URLs are attribute-escaped in HTML and
  left raw in the plain-text body. Every email has a text version and a hidden
  preheader.

## Preview & tests

```bash
pnpm email:preview   # renders all templates + edge fixtures to .email-previews/ (gitignored; nothing is sent)
pnpm test:email      # escaping, links, text fallbacks, expiry copy, cadence copy
```

Fixtures cover: normal, long name, HTML-injection attempt in the name, and a
blank name. There is intentionally **no preview route** — previews are a local
script only, so nothing can be exposed in production.

## Known limitations / future work

- Sender is the Resend sandbox until a real domain is verified (human-only).
- No `List-Unsubscribe` header on the (dormant) reminder — worth adding with a
  tokenized one-click endpoint before the reminder feature is ever released.
- Dark mode: the light scheme is pinned via meta; clients that force-invert
  (Gmail dark) keep readable contrast but exact colors aren't controllable.
