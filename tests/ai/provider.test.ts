import assert from "node:assert/strict";
import test from "node:test";

import {
  aiEventProperties,
  fallbackMetadata,
  getFeaturePolicy,
} from "@/lib/ai/provider";

test("every routine feature has an explicit bounded call policy", () => {
  const features = [
    "quick-capture",
    "backfill",
    "universal-capture",
    "strengthen-win",
    "brag-doc",
    "promotion-readiness",
    "goal-evidence",
    "goal-summary",
    "learning-synthesis",
  ] as const;

  for (const feature of features) {
    const policy = getFeaturePolicy(feature);
    assert.ok(policy.timeoutMs > 0);
    assert.ok(policy.maxOutputTokens > 0);
    assert.equal(policy.openaiTier, "luna");
  }
});

test("fallback analytics contain operational metadata but no content", () => {
  const properties = aiEventProperties(
    fallbackMetadata("quick-capture", new Error("provider failed")),
  );

  assert.equal(properties.ai_feature, "quick-capture");
  assert.equal(properties.ai_status, "fallback");
  assert.ok(!("prompt" in properties));
  assert.ok(!("output" in properties));
  assert.ok(!("error" in properties));
});
