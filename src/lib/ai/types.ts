import type { DocFormat, WritingTone } from "@/lib/constants";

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
