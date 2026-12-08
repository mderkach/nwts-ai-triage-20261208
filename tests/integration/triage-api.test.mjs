import { once } from "node:events";
import { performance } from "node:perf_hooks";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { server } from "../../server.mjs";

let endpoint;

beforeAll(async () => {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  endpoint = `http://127.0.0.1:${server.address().port}/api/triage`;
});

afterAll(() => new Promise((resolve, reject) => {
  server.close((error) => error ? reject(error) : resolve());
}));

async function triage(body) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });

  return { status: response.status, body: await response.json() };
}

const manualReview = {
  status: 200,
  body: { status: "manual_review", topic: null, draft: null },
};

test.each([
  "",
  '{"text":""}',
  '{"text":"   "}',
  "{}",
  '{"text":null}',
  '{"text":42}',
  '{"text":[]}',
  '{"text":{}}',
  "null",
  "[]",
  "{",
])("returns 400 for an invalid JSON request body (%j)", async (body) => {
  expect(await triage(body)).toEqual({
    status: 400,
    body: { status: "invalid_input" },
  });
});

test.each([
  ["Когда будет доставка?", "delivery"],
  ["Какова стоимость заказа?", "pricing"],
  ["Есть вопрос по заказу", "other"],
])("returns a ready response for %j", async (text, topic) => {
  expect(await triage(JSON.stringify({ text }))).toEqual({
    status: 200,
    body: { status: "ready", topic, draft: "Спасибо за обращение. Уточним детали заявки." },
  });
});

test.each(["[error]", "[bad-json]", "[bad-topic]", "[empty-draft]"])(
  "returns manual review for %s",
  async (marker) => {
    expect(await triage(JSON.stringify({ text: marker }))).toEqual(manualReview);
  },
);

test("returns manual review before the slow model finishes", async () => {
  const timeout = vi.spyOn(AbortSignal, "timeout");
  try {
    const started = performance.now();
    expect(await triage('{"text":"[timeout]"}')).toEqual(manualReview);
    expect(timeout).toHaveBeenCalledWith(300);
    // Allow for HTTP and scheduling overhead without waiting for the mock's 1200 ms delay.
    expect(performance.now() - started).toBeLessThan(900);
  } finally {
    timeout.mockRestore();
  }
});
