import test from "node:test";
import assert from "node:assert/strict";
import { stripSections, formatTimestamp, sourceTypeLabel } from "./format.js";

const ANSWER = `Payment failures followed a pool change [DEP-PAY-015].

Timeline
- 12:01 UTC deploy [DEP-PAY-015]
- 12:20 UTC timeouts [LOG-77]

Sources
- INC-0001: Pool exhaustion
- DEP-PAY-015: pool change`;

test("removes Timeline and Sources when structured data exists", () => {
  const out = stripSections(ANSWER, { hasTimeline: true, hasSources: true });
  assert.equal(out, "Payment failures followed a pool change [DEP-PAY-015].");
});

test("keeps Timeline text when no structured timeline was extracted", () => {
  const out = stripSections(ANSWER, { hasTimeline: false, hasSources: true });
  assert.ok(out.includes("Timeline"));
  assert.ok(out.includes("12:20 UTC"));
  assert.ok(!out.includes("INC-0001: Pool exhaustion"));
});

test("keeps everything when nothing structured exists", () => {
  assert.equal(stripSections(ANSWER), ANSWER.trim());
});

test("handles markdown and bold headings", () => {
  const text = "Answer.\n\n## Timeline\n- a\n\n**Sources**\n- b";
  assert.equal(stripSections(text, { hasTimeline: true, hasSources: true }), "Answer.");
});

test("stops skipping at an unrelated heading", () => {
  const text = "Answer.\n\nTimeline\n- a\n\n## Next steps\nDo X.";
  const out = stripSections(text, { hasTimeline: true });
  assert.ok(out.includes("Next steps") && out.includes("Do X.") && !out.includes("- a"));
});

test("handles empty and null input", () => {
  assert.equal(stripSections(""), "");
  assert.equal(stripSections(null), "");
});

test("formatTimestamp", () => {
  assert.equal(formatTimestamp("2026-07-18T12:01:12.816247+00:00"), "2026-07-18 12:01 UTC");
  assert.equal(formatTimestamp(""), "");
  assert.equal(formatTimestamp("not a date"), "not a date");
});

test("sourceTypeLabel", () => {
  assert.equal(sourceTypeLabel("incident"), "Incident");
  assert.equal(sourceTypeLabel("zzz"), "Source");
});
