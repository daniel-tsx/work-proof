# Playbook — Final Launch Polish

Status: **current** · For: the last quality pass before a public launch moment
(Product Hunt, HN, X announcement) or a major update.

This is a **sweep**, not a rebuild. Fix what's broken or off-brand; list what
needs a human. Claude Code sessions must run the `eastbase-launch-check` skill
as the readiness gate and fold its verdict into the report.

## 1. Read first

[`../../operations/DEPLOY.md`](../../operations/DEPLOY.md) (production gotchas),
[`../../operations/SEO_LAUNCH_CHECKLIST.md`](../../operations/SEO_LAUNCH_CHECKLIST.md)
(manual launch steps), [`../PROJECT_QUALITY_BAR.md`](../PROJECT_QUALITY_BAR.md),
[`../../strategy/LAUNCH_MARKETING_PLAN_2026.md`](../../strategy/LAUNCH_MARKETING_PLAN_2026.md)
§7–8 (required assets, launch sequence).

## 2. Sweep order

1. **Core flow, end to end (local):** signup → verify banner → capture a win
   (manual + `/wins/quick` + `/capture`) → strengthen → goal + learning link →
   `/prep` readiness → generate a brag doc → export. Any break here is a
   launch blocker.
2. **Landing + marketing pages:** copy honesty (no unsupported claims), broken
   links, pricing matches `plans.ts`, FAQ accuracy, OG preview, mobile layout.
3. **App/dashboard:** every route's **empty state** (new-account walkthrough),
   **loading state** (skeletons/`SealLoader`), and **error state**
   (`ArchiveState`); toasts; dark mode; responsive at 375px.
4. **Auth flows:** signup, sign-in, forgot/reset password, change password,
   Google button gating, verification nudge. Wrong-password and expired-link
   paths give designed, honest errors.
5. **Billing (test mode only):** `/pricing` ↔ `/billing` consistency, upgrade
   prompt correctness for Free, cancel/resume copy. Never touch the live store.
6. **Legal/support/footer:** `/terms`, `/privacy`, `/refund-policy` load and
   match reality; `support@eastbase.studio` everywhere; footer links work.
7. **SEO/OG/AI layer:** run the checklist doc's §6 items that are checkable
   from code; confirm `llms.txt` / `llms-full.txt` / `ai-discovery.json` still
   match the product (features, pricing, URLs).
8. **Observability:** Sentry/PostHog wiring intact (env-flagged), no console
   errors on key pages, no debug logging left behind.

## 3. Production checks (verify-only — change nothing)

Domain/TLS, apex→www redirect, robots/sitemap on the live site, Search Console
submission, real email delivery (Resend), webhook config, production env vars —
these are **human-only**. Verify what you can read-only and list the rest as
manual steps for Daniel, per the DEPLOY + SEO checklists.

## 4. Verify

`pnpm typecheck && pnpm lint && pnpm build`, plus a manual `pnpm dev` pass of
every surface you touched (there is no test suite).

## 5. Hand off

Report as a launch verdict: **blockers** (must fix before announcing) vs
**follow-ups** (fine to ship, fix after), each with severity and file refs;
what you fixed; what remains human-only. Update
[`../../strategy/ROADMAP.md`](../../strategy/ROADMAP.md) if the pass shipped
user-visible changes.
