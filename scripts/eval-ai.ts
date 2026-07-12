import {
  analyzeGoalEvidence,
  analyzeReadiness,
  coachWin,
  draftCaptureItems,
  draftWinFromText,
  draftWinsFromText,
  generateBragDoc,
  generateGoalSummary,
  synthesizeLearning,
} from "@/lib/ai";
import {
  backfillText,
  customReadinessInput,
  docInput,
  goalEvidenceInput,
  goalSummaryInput,
  injectionCaptureText,
  learningSynthesisInput,
  quickCaptureText,
  winForCoach,
} from "../tests/ai/fixtures";

if (process.env.RUN_AI_EVALS !== "true") {
  throw new Error(
    "Live AI evaluations are disabled. Set RUN_AI_EVALS=true explicitly to run the sanitized fixture set.",
  );
}

const startedAt = Date.now();

const results = {
  quickCapture: await draftWinFromText(quickCaptureText),
  backfill: await draftWinsFromText(backfillText),
  universalCapture: await draftCaptureItems(injectionCaptureText),
  coaching: await coachWin(winForCoach),
  bragDoc: await generateBragDoc(docInput),
  readiness: await analyzeReadiness(customReadinessInput),
  goalEvidence: await analyzeGoalEvidence(goalEvidenceInput),
  goalSummary: await generateGoalSummary(goalSummaryInput),
  learningSynthesis: await synthesizeLearning(learningSynthesisInput),
};

process.stdout.write(
  `${JSON.stringify({ elapsedMs: Date.now() - startedAt, results }, null, 2)}\n`,
);
