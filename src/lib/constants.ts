/**
 * Shared domain vocabulary for WorkProof. Stored values are kebab-case strings;
 * labels are what users see. Keep DB defaults in sync with these (see
 * db/schema/*).
 */

export const IMPACT_CATEGORIES = [
  { value: "delivery", label: "Delivery" },
  { value: "leadership", label: "Leadership" },
  { value: "collaboration", label: "Collaboration" },
  { value: "technical-impact", label: "Technical impact" },
  { value: "customer-impact", label: "Customer impact" },
  { value: "revenue-impact", label: "Revenue impact" },
  { value: "cost-saving", label: "Cost saving" },
  { value: "process-improvement", label: "Process improvement" },
  { value: "quality-improvement", label: "Quality improvement" },
  { value: "mentorship", label: "Mentorship" },
  { value: "crisis-handling", label: "Crisis handling" },
  { value: "learning-growth", label: "Learning / growth" },
  { value: "other", label: "Other" },
] as const;

export type ImpactCategory = (typeof IMPACT_CATEGORIES)[number]["value"];

export const IMPACT_CATEGORY_VALUES = IMPACT_CATEGORIES.map(
  (c) => c.value,
) as [ImpactCategory, ...ImpactCategory[]];

export const IMPACT_CATEGORY_LABELS: Record<string, string> =
  Object.fromEntries(IMPACT_CATEGORIES.map((c) => [c.value, c.label]));

export function impactCategoryLabel(value: string): string {
  return IMPACT_CATEGORY_LABELS[value] ?? "Other";
}

export const PROJECT_STATUSES = [
  { value: "active", label: "Active" },
  { value: "paused", label: "Paused" },
  { value: "completed", label: "Completed" },
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number]["value"];

export const PROJECT_STATUS_VALUES = PROJECT_STATUSES.map(
  (s) => s.value,
) as [ProjectStatus, ...ProjectStatus[]];

export function projectStatusLabel(value: string): string {
  return PROJECT_STATUSES.find((s) => s.value === value)?.label ?? value;
}

export const DOC_FORMATS = [
  {
    value: "performance-review",
    label: "Performance review",
    description: "A structured self-review draft you can adapt.",
  },
  {
    value: "promotion-packet",
    label: "Promotion packet",
    description: "Evidence organized to support a level change.",
  },
  {
    value: "raise-notes",
    label: "Raise discussion notes",
    description: "Talking points for a compensation conversation.",
  },
  {
    value: "resume-bullets",
    label: "Resume bullets",
    description: "Concise, outcome-first bullet points.",
  },
  {
    value: "linkedin-highlights",
    label: "LinkedIn work highlights",
    description: "Short highlights for a public profile.",
  },
  {
    value: "status-update",
    label: "Weekly / monthly update",
    description: "A recap of recent work for your manager or team.",
  },
  {
    value: "manager-1-1",
    label: "Manager 1:1 prep",
    description: "Notes to bring to your next 1:1.",
  },
] as const;

export type DocFormat = (typeof DOC_FORMATS)[number]["value"];

export const DOC_FORMAT_VALUES = DOC_FORMATS.map(
  (f) => f.value,
) as [DocFormat, ...DocFormat[]];

export function docFormatLabel(value: string): string {
  return DOC_FORMATS.find((f) => f.value === value)?.label ?? value;
}

export const WRITING_TONES = [
  { value: "professional", label: "Professional" },
  { value: "concise", label: "Concise" },
  { value: "confident", label: "Confident" },
  { value: "warm", label: "Warm" },
  { value: "executive", label: "Executive" },
  { value: "technical", label: "Technical" },
  { value: "humble-clear", label: "Humble but clear" },
] as const;

export type WritingTone = (typeof WRITING_TONES)[number]["value"];

export const WRITING_TONE_VALUES = WRITING_TONES.map(
  (t) => t.value,
) as [WritingTone, ...WritingTone[]];

export function writingToneLabel(value: string): string {
  return WRITING_TONES.find((t) => t.value === value)?.label ?? value;
}
