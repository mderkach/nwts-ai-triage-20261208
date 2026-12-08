import { expect, test } from "vitest";
import { parseSuggestion } from "../../model-response.mjs";

test.each(["delivery", "pricing", "other"])("keeps only the validated fields for %s", (topic) => {
  const output = JSON.stringify({ topic, draft: "Черновик", status: "manual_review", extra: true });
  expect(parseSuggestion(output)).toEqual({ topic, draft: "Черновик" });
});

test.each([
  "not JSON",
  "null",
  "[]",
  "{}",
  '{"topic":"refund","draft":"Черновик"}',
  '{"topic":"delivery","draft":"  "}',
  '{"topic":"delivery","draft":null}',
  '{"topic":"delivery","draft":42}',
  '{"topic":"delivery"}',
])("rejects an unusable suggestion (%j)", (output) => {
  expect(parseSuggestion(output)).toBeNull();
});
