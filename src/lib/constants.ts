/**
 * Shared domain vocabulary for Cookd. Stored values are kebab-case strings;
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

/** Display-only doc formats not offered in the brag-doc generator. */
const EXTRA_DOC_LABELS: Record<string, string> = {
  "promotion-readiness": "Promotion readiness",
};

export function docFormatLabel(value: string): string {
  return (
    DOC_FORMATS.find((f) => f.value === value)?.label ??
    EXTRA_DOC_LABELS[value] ??
    value
  );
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

// --- Promotion readiness / competency framework ---------------------------

export const CAREER_TRACKS = [
  { value: "ic", label: "Individual contributor" },
  { value: "management", label: "Management" },
] as const;

export type CareerTrack = (typeof CAREER_TRACKS)[number]["value"];

export const CAREER_TRACK_VALUES = CAREER_TRACKS.map(
  (t) => t.value,
) as [CareerTrack, ...CareerTrack[]];

export function careerTrackLabel(value: string): string {
  return CAREER_TRACKS.find((t) => t.value === value)?.label ?? value;
}

export const CAREER_LEVELS = [
  { value: "junior", label: "Junior" },
  { value: "mid", label: "Mid-level" },
  { value: "senior", label: "Senior" },
  { value: "staff", label: "Staff / Lead" },
  { value: "principal", label: "Principal / Manager" },
] as const;

export type CareerLevel = (typeof CAREER_LEVELS)[number]["value"];

export const CAREER_LEVEL_VALUES = CAREER_LEVELS.map(
  (l) => l.value,
) as [CareerLevel, ...CareerLevel[]];

export function careerLevelLabel(value: string): string {
  return CAREER_LEVELS.find((l) => l.value === value)?.label ?? value;
}

/**
 * Generic, role-agnostic competencies most promotion rubrics share. Used to map
 * a user's wins onto the dimensions a promotion case must cover.
 */
export const COMPETENCIES = [
  { value: "scope", label: "Scope & complexity", description: "The size, ambiguity, and reach of the problems you take on." },
  { value: "craft", label: "Craft & technical excellence", description: "Depth and quality of the work itself." },
  { value: "delivery", label: "Delivery & execution", description: "Shipping reliably and driving things to done." },
  { value: "collaboration", label: "Collaboration & influence", description: "Working across people and teams to move work forward." },
  { value: "leadership", label: "Leadership & direction", description: "Setting direction and owning outcomes beyond yourself." },
  { value: "mentorship", label: "Mentorship & growing others", description: "Making the people around you better." },
  { value: "communication", label: "Communication", description: "Clear written and verbal communication, up and across." },
  { value: "impact", label: "Business & customer impact", description: "Tangible value to customers or the business." },
] as const;

export type Competency = (typeof COMPETENCIES)[number]["value"];

export const COMPETENCY_VALUES = COMPETENCIES.map(
  (c) => c.value,
) as [Competency, ...Competency[]];

export function competencyLabel(value: string): string {
  return COMPETENCIES.find((c) => c.value === value)?.label ?? value;
}

/** Display name for Cookd's built-in competency framework (vs a saved rubric). */
export const DEFAULT_RUBRIC_NAME = "Default Cookd rubric";

// --- Goals ----------------------------------------------------------------

export const GOAL_STATUSES = [
  { value: "active", label: "Active" },
  { value: "paused", label: "Paused" },
  { value: "completed", label: "Completed" },
] as const;

export type GoalStatus = (typeof GOAL_STATUSES)[number]["value"];

export const GOAL_STATUS_VALUES = GOAL_STATUSES.map(
  (s) => s.value,
) as [GoalStatus, ...GoalStatus[]];

export function goalStatusLabel(value: string): string {
  return GOAL_STATUSES.find((s) => s.value === value)?.label ?? value;
}

export const GOAL_CONFIDENCE_LEVELS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
] as const;

export type GoalConfidence = (typeof GOAL_CONFIDENCE_LEVELS)[number]["value"];

export const GOAL_CONFIDENCE_VALUES = GOAL_CONFIDENCE_LEVELS.map(
  (c) => c.value,
) as [GoalConfidence, ...GoalConfidence[]];

export function goalConfidenceLabel(value: string): string {
  return GOAL_CONFIDENCE_LEVELS.find((c) => c.value === value)?.label ?? value;
}

// --- Learning & skill growth ----------------------------------------------

export const LEARNING_SOURCE_TYPES = [
  { value: "course", label: "Course" },
  { value: "book", label: "Book" },
  { value: "project", label: "Project" },
  { value: "mentorship", label: "Mentorship" },
  { value: "experiment", label: "Experiment" },
  { value: "article", label: "Article" },
  { value: "other", label: "Other" },
] as const;

export type LearningSourceType = (typeof LEARNING_SOURCE_TYPES)[number]["value"];

export const LEARNING_SOURCE_TYPE_VALUES = LEARNING_SOURCE_TYPES.map(
  (s) => s.value,
) as [LearningSourceType, ...LearningSourceType[]];

export function learningSourceTypeLabel(value: string): string {
  return LEARNING_SOURCE_TYPES.find((s) => s.value === value)?.label ?? value;
}

// --- Capture cadence ------------------------------------------------------

export const REMINDER_CADENCES = [
  { value: "off", label: "Off" },
  { value: "weekly", label: "Weekly" },
  { value: "biweekly", label: "Every 2 weeks" },
] as const;

export type ReminderCadence = (typeof REMINDER_CADENCES)[number]["value"];

export const REMINDER_CADENCE_VALUES = REMINDER_CADENCES.map(
  (c) => c.value,
) as [ReminderCadence, ...ReminderCadence[]];
