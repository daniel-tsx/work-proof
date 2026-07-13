import assert from "node:assert/strict";
import test from "node:test";

import { saveCaptureSchema } from "@/lib/validators/capture";
import { updateDocSchema } from "@/lib/validators/generated-doc";
import { goalSchema } from "@/lib/validators/goal";
import { settingsSchema } from "@/lib/validators/settings";
import { winSchema } from "@/lib/validators/win";

test("crafted relationship ids and oversized persisted content are rejected", () => {
  const invalidWin = winSchema.safeParse({
    title: "Shipped the launch",
    winDate: "2026-07-13",
    projectId: "not-a-uuid",
    reviewCycleId: "none",
    impactCategory: "delivery",
    isPrivate: true,
    strengthScore: "none",
  });
  assert.equal(invalidWin.success, false);

  const invalidGoal = goalSchema.safeParse({
    title: "Launch",
    status: "active",
    confidence: "medium",
    reviewCycleId: "not-a-uuid",
    linkedWinIds: [],
  });
  assert.equal(invalidGoal.success, false);

  const invalidSettings = settingsSchema.safeParse({
    name: "Daniel",
    preferredTone: "professional",
    captureReminderCadence: "off",
    defaultReviewCycleId: "not-a-uuid",
  });
  assert.equal(invalidSettings.success, false);

  assert.equal(
    updateDocSchema.safeParse({ title: "Review", content: "x".repeat(100_001) })
      .success,
    false,
  );
});

test("universal capture rejects more than 15 persisted items", () => {
  const minimalWin = {
    title: "Win",
    winDate: "2026-07-13",
    projectId: "none",
    reviewCycleId: "none",
    impactCategory: "delivery",
    isPrivate: true,
    strengthScore: "none",
  };

  const result = saveCaptureSchema.safeParse({
    wins: Array.from({ length: 16 }, () => minimalWin),
    goals: [],
    learnings: [],
  });
  assert.equal(result.success, false);
});
