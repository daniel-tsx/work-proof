/**
 * Central registry of PostHog event names. Client and server both import these
 * so an event is spelled identically everywhere and the taxonomy lives in one
 * place. Event properties are passed as a free-form bag at the call site (e.g.
 * `{ source: "ai" }`) — kept untyped on purpose to avoid speculative shapes.
 *
 * Pageviews/pageleaves and autocapture are handled automatically client-side;
 * these are the domain conversions we record explicitly (mostly server-side, so
 * ad-blockers can't drop them). Add a new event by extending this object.
 */
export const ANALYTICS_EVENTS = {
  winCreated: "win_created",
  winUpdated: "win_updated",
  winDeleted: "win_deleted",
  quickCaptureUsed: "quick_capture_used",
  backfillDrafted: "backfill_drafted",
  backfillSaved: "backfill_saved",
  captureDrafted: "capture_drafted",
  captureSaved: "capture_saved",
  winCoached: "win_coached",
  bragDocGenerated: "brag_doc_generated",
  reviewCycleCreated: "review_cycle_created",
  projectCreated: "project_created",
  goalCreated: "goal_created",
  learningLogged: "learning_logged",
  goalEvidenceAnalyzed: "goal_evidence_analyzed",
  goalSummaryGenerated: "goal_summary_generated",
  goalEvidenceMapped: "goal_evidence_mapped",
  learningSynthesized: "learning_synthesized",
  prepReadinessRun: "prep_readiness_run",
  reflectionGenerated: "reflection_generated",
  checkoutStarted: "checkout_started",
  subscriptionUpdated: "subscription_updated",
  aiQuotaBlocked: "ai_quota_blocked",
} as const;

export type AnalyticsEvent =
  (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS];
