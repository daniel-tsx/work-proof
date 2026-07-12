import type { DocFormat, WritingTone } from "@/lib/constants";
import type { AICallMetadata } from "@/lib/ai/provider";

/** A win flattened to just what a generated document needs. */
export type WinForDoc = {
  id: string;
  title: string;
  winDate: string;
  impactCategory: string;
  impactSummary: string | null;
  situation: string | null;
  action: string | null;
  result: string | null;
  impactMetric: string | null;
  skills: string[];
  peopleInvolved: string[];
  evidenceLinks: string[];
  projectName: string | null;
};

export type GenerateDocInput = {
  format: DocFormat;
  tone: WritingTone;
  title: string;
  author: { name: string; role: string | null; company: string | null };
  dateRange?: { from?: string | null; to?: string | null };
  wins: WinForDoc[];
};

export type GenerateDocResult = {
  content: string;
  source: "ai" | "template";
  metadata: AICallMetadata;
};

/** A win flattened to just what the AI coach needs to critique it. */
export type WinForCoach = {
  title: string;
  situation: string | null;
  action: string | null;
  result: string | null;
  impactSummary: string | null;
  impactCategory: string;
  impactMetric: string | null;
  skills: string[];
  peopleInvolved: string[];
};

/** AI/heuristic coaching suggestions for a single win. */
export type CoachResult = {
  /** A sharper first-person one-line summary, or "" when there's nothing to sharpen. */
  suggestedSummary: string;
  /** Tightened STAR narrative; fields stay "" where the source was empty. */
  starRewrite: { situation: string; action: string; result: string };
  /** Concrete gaps that would make the evidence stronger. */
  missing: string[];
  /** Specific questions whose answers would strengthen the win. */
  questions: string[];
};

/** A win flattened to what the readiness analysis needs. */
export type WinForReadiness = {
  id: string;
  title: string;
  winDate: string;
  impactCategory: string;
  impactSummary: string | null;
  result: string | null;
  impactMetric: string | null;
  skills: string[];
};

export type CompetencyCoverage = "strong" | "some" | "thin" | "none";

export type ReadinessCompetency = {
  /** A `COMPETENCIES` value. */
  key: string;
  coverage: CompetencyCoverage;
  /** Ids of supporting wins (subset of the input). */
  evidenceWinIds: string[];
  gap: string;
  suggestion: string;
};

export type ReadinessResult = {
  summary: string;
  competencies: ReadinessCompetency[];
};

/** A competency definition the readiness analysis scores wins against. */
export type CompetencyDef = {
  key: string;
  label: string;
  description: string;
};

export type ReadinessInput = {
  track: string;
  level: string;
  wins: WinForReadiness[];
  /** Competency framework to assess against. Defaults to Cookd's generic set. */
  competencies?: CompetencyDef[];
  /** Optional pasted rubric text used only to interpret the competencies. */
  rubricText?: string;
};

/**
 * A win drafted from freeform text by Quick Capture. Shaped to map cleanly onto
 * the win form. Strings are "" when unknown; metrics are never fabricated.
 */
export type ExtractedWin = {
  title: string;
  situation: string;
  action: string;
  result: string;
  impactSummary: string;
  impactCategory: string;
  impactMetric: string;
  skills: string[];
  peopleInvolved: string[];
};

/**
 * Universal Capture drafts: messy notes sorted into typed items the user reviews
 * before anything is saved. Each is one of win / goal / learning, shaped to map
 * onto that entity's form. Unknown fields stay "" — nothing is fabricated.
 */
export type CaptureWinDraft = {
  kind: "win";
  title: string;
  impactSummary: string;
  impactCategory: string;
  impactMetric: string;
  situation: string;
  action: string;
  result: string;
  skills: string[];
  peopleInvolved: string[];
};

export type CaptureGoalDraft = {
  kind: "goal";
  title: string;
  description: string;
  successMetric: string;
  targetDate: string;
  skills: string[];
};

export type CaptureLearningDraft = {
  kind: "learning";
  title: string;
  skill: string;
  sourceType: string;
  summary: string;
  lesson: string;
  nextStep: string;
};

export type CaptureDraft =
  | CaptureWinDraft
  | CaptureGoalDraft
  | CaptureLearningDraft;

// --- Pro work-memory coach flows ------------------------------------------

/** A goal flattened to what the AI coach needs. */
export type GoalForAI = {
  title: string;
  description: string | null;
  successMetric: string | null;
  targetDate: string | null;
  status: string;
  skills: string[];
};

export type GoalEvidenceInput = {
  goal: GoalForAI;
  /** The wins currently linked to the goal (the evidence to assess). */
  linkedWins: WinForReadiness[];
};

/** AI/heuristic assessment of how well a goal's linked wins evidence it. */
export type GoalEvidenceResult = {
  assessment: string;
  /** How strong the current evidence is (reuses the coverage scale). */
  strength: CompetencyCoverage;
  /** Subset of linked win ids that genuinely support the goal. */
  supportingWinIds: string[];
  /** Concrete things missing to make the goal's evidence convincing. */
  gaps: string[];
  /** Concrete suggestions (wins to capture or strengthen). */
  nextSteps: string[];
};

/** A learning entry flattened to what the synthesis needs. */
export type LearningForAI = {
  title: string;
  skill: string | null;
  sourceType: string;
  summary: string | null;
  lesson: string | null;
  nextStep: string | null;
};

export type LearningSynthesisInput = {
  entry: LearningForAI;
  /** Other entries for the same skill, to synthesize growth across them. */
  relatedEntries: LearningForAI[];
  /** Wins the entry (or its skill) produced — concrete proof of the growth. */
  linkedWins: WinForReadiness[];
};

/** AI/heuristic synthesis of learning into a skill-growth statement. */
export type LearningSynthesisResult = {
  /** A polished, review/resume-ready statement of the skill growth. */
  skillStatement: string;
  /** The recurring themes across the learning. */
  themes: string[];
  /** Subset of provided win ids that prove the growth. */
  evidenceWinIds: string[];
  /** Concrete suggestions to keep growing the skill. */
  nextSteps: string[];
};

/** Goal/review summary generation (Markdown), grounded in the goal's evidence. */
export type GoalSummaryInput = {
  goal: GoalForAI;
  linkedWins: WinForReadiness[];
  linkedLearning: { title: string; lesson: string | null; skill: string | null }[];
};
