import assert from "node:assert/strict";
import test from "node:test";

import { heuristicSplit } from "@/lib/ai/backfill";
import { heuristicCapture } from "@/lib/ai/capture";
import { heuristicExtract, normalize } from "@/lib/ai/extract";
import { rulesGoalEvidence } from "@/lib/ai/goal-evidence";
import { templateGoalSummary } from "@/lib/ai/goal-summary";
import { rulesLearningSynthesis } from "@/lib/ai/learning-synthesis";
import { rulesReadiness } from "@/lib/ai/readiness";
import { rulesCoach } from "@/lib/ai/strengthen";
import { renderTemplate } from "@/lib/ai/templates";
import {
  backfillText,
  docInput,
  goalEvidenceInput,
  goalSummaryInput,
  learningSynthesisInput,
  mixedCaptureText,
  noMetricCaptureText,
  readinessInput,
  winForCoach,
} from "./fixtures";

test("Quick Capture fallback keeps unknown outcomes and metrics empty", () => {
  const draft = heuristicExtract(noMetricCaptureText);

  assert.equal(draft.situation, noMetricCaptureText);
  assert.equal(draft.result, "");
  assert.equal(draft.impactMetric, "");
});

test("Quick Capture normalization rejects unknown categories and trims arrays", () => {
  const draft = normalize(
    {
      title: "  A useful title  ",
      situation: " Situation ",
      action: " Action ",
      result: " Result ",
      impactSummary: " Summary ",
      impactCategory: "invented-category",
      impactMetric: " ",
      skills: [" TypeScript ", ""],
      peopleInvolved: [" Support "],
    },
    "fallback",
  );

  assert.equal(draft.title, "A useful title");
  assert.equal(draft.impactCategory, "other");
  assert.deepEqual(draft.skills, ["TypeScript"]);
  assert.deepEqual(draft.peopleInvolved, ["Support"]);
});

test("Backfill fallback splits the representative recap without adding drafts", () => {
  const drafts = heuristicSplit(backfillText);

  assert.equal(drafts.length, 3);
  assert.ok(drafts.every((draft) => draft.impactMetric === ""));
});

test("Universal Capture fallback classifies win, goal, and learning notes", () => {
  const drafts = heuristicCapture(mixedCaptureText);

  assert.deepEqual(
    drafts.map((draft) => draft.kind),
    ["win", "goal", "learning"],
  );
});

test("rules coaching asks for missing outcome evidence", () => {
  const result = rulesCoach(winForCoach);

  assert.ok(result.missing.some((item) => item.includes("measurable outcome")));
  assert.ok(result.questions.length > 0);
});

test("readiness fallback only returns supplied win ids", () => {
  const result = rulesReadiness(readinessInput);
  const validIds = new Set(readinessInput.wins.map((win) => win.id));

  for (const competency of result.competencies) {
    assert.ok(competency.evidenceWinIds.every((id) => validIds.has(id)));
  }
});

test("goal evidence fallback only returns linked win ids", () => {
  const result = rulesGoalEvidence(goalEvidenceInput);

  assert.deepEqual(
    result.supportingWinIds,
    goalEvidenceInput.linkedWins.map((win) => win.id),
  );
});

test("goal and learning fallbacks produce grounded non-empty output", () => {
  const summary = templateGoalSummary(goalSummaryInput);
  const synthesis = rulesLearningSynthesis(learningSynthesisInput);

  assert.match(summary, /Removed manual release steps/);
  assert.match(synthesis.skillStatement, /Postgres/);
  assert.deepEqual(
    synthesis.evidenceWinIds,
    learningSynthesisInput.linkedWins.map((win) => win.id),
  );
});

test("document template includes source evidence and no unsupported percentage", () => {
  const content = renderTemplate(docInput);

  assert.match(content, /11 fewer manual steps/);
  assert.doesNotMatch(content, /\d+%/);
});
