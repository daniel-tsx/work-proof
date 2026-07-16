import assert from "node:assert/strict";
import test from "node:test";

import {
  captureReminderEmail,
  escapeHtml,
  resetPasswordEmail,
  verificationEmail,
} from "@/lib/email";

const ACTION_URL = "https://www.cookd.work/verify?token=abc123&callbackURL=%2Fdashboard";

const reminderParams = {
  name: "Daniel Nguyen",
  cadence: "weekly",
  url: "https://www.cookd.work/wins/quick",
  settingsUrl: "https://www.cookd.work/settings",
};

test("every template ships a subject, HTML body, and plain-text fallback", () => {
  const emails = [
    verificationEmail(ACTION_URL),
    resetPasswordEmail(ACTION_URL),
    captureReminderEmail(reminderParams),
  ];
  for (const email of emails) {
    assert.ok(email.subject.length > 0);
    assert.ok(email.html.includes("<!doctype html>"));
    assert.ok(email.text.length > 0);
    // Support identity is present everywhere.
    assert.ok(email.html.includes("support@eastbase.studio"));
    assert.ok(email.text.includes("support@eastbase.studio"));
  }
});

test("the action URL appears in both HTML (escaped) and text (raw)", () => {
  const email = verificationEmail(ACTION_URL);
  // Attribute-escaped in HTML: & becomes &amp;.
  assert.ok(email.html.includes(ACTION_URL.replaceAll("&", "&amp;")));
  assert.ok(!email.html.includes(ACTION_URL));
  // Intact in the text version so it can be copied.
  assert.ok(email.text.includes(ACTION_URL));
});

test("user-authored names cannot inject HTML", () => {
  const email = captureReminderEmail({
    ...reminderParams,
    name: '<img src=x onerror=alert(1)> "><script>alert(2)</script>',
  });
  assert.ok(!email.html.includes("<img"));
  assert.ok(!email.html.includes("<script"));
  assert.ok(email.html.includes("&lt;img"));
});

test("blank names fall back to a friendly greeting", () => {
  const email = captureReminderEmail({ ...reminderParams, name: "   " });
  assert.ok(email.html.includes("Hi there,") || email.html.includes("Hi there"));
  assert.ok(email.text.includes("Hi there,"));
});

test("reminder cadence changes the copy and links to settings", () => {
  const weekly = captureReminderEmail(reminderParams);
  const biweekly = captureReminderEmail({ ...reminderParams, cadence: "biweekly" });
  assert.ok(weekly.html.includes("weekly"));
  assert.ok(biweekly.html.includes("every two weeks"));
  for (const email of [weekly, biweekly]) {
    assert.ok(email.html.includes(reminderParams.settingsUrl));
    assert.ok(email.text.includes(reminderParams.settingsUrl));
  }
});

test("auth templates state the one-hour expiry and an ignore-this notice", () => {
  for (const email of [verificationEmail(ACTION_URL), resetPasswordEmail(ACTION_URL)]) {
    assert.ok(email.html.includes("one hour"));
    assert.ok(email.text.includes("one hour"));
    assert.ok(email.html.toLowerCase().includes("safely ignore"));
  }
});

test("escapeHtml covers the five HTML-significant characters", () => {
  assert.equal(escapeHtml(`&<>"'`), "&amp;&lt;&gt;&quot;&#39;");
});
