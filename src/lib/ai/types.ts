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
