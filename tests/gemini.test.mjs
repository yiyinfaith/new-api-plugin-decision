// Gemini Decision 2: declared names, the full [0, 1] noul range and the
// spread-aware score confidence, which is not the highest probability.
import assert from "node:assert/strict";
import { test } from "node:test";
import { decode, plugin, run } from "./harness.mjs";
import { CLIENT_BODIES, LEVELS } from "./fixtures.mjs";

const GM = CLIENT_BODIES.gemini;
const OA = CLIENT_BODIES.openai;
const S1 = CLIENT_BODIES.systemone;
const NAMES = ["gemini-decision-2", "google/gemini-decision-2"];
const SPREAD = 0.12;
const gemini2 = (client) => Object.assign({}, client.body, { model: "gemini-decision-2" });

// Severity splits between the extremes: the highest level is 0.5 while the
// spread-aware confidence is low.
function reply(noul) {
  return {
    answers: {
      wants_refund: { type: "noul", noul, confidence: Math.max(noul, 1 - noul) },
      request: { type: "choice", choice: "refund", probabilities: { refund: 1, replacement: 0, other: 0 }, confidence: 1 },
      severity: { type: "score", score: 1, legend: Object.assign({}, LEVELS), probabilities: { 0: 0.5, 1: 0, 2: 0.5 }, confidence: SPREAD },
    },
    usage: { total_input_tokens: 120, total_cached_tokens: 0, total_output_tokens: 0, total_thought_tokens: 0, total_tokens: 120 },
  };
}

function ask(client, noul) {
  return run(client.path, gemini2(client), { config: { protocol: "gemini" }, upstream: () => ({ status: 200, body: reply(noul) }) });
}

test("gemini-decision-2 is declared and goes to Gemini Decisions under its own name", () => {
  for (const model of NAMES) {
    assert.ok(plugin.meta.models.includes(model), model);
    const result = run(GM.path, Object.assign({}, GM.body, { model }), { config: { modelProtocols: { [model]: "gemini" } } });
    assert.match(result.request.url, /\/v1beta\/decisions$/);
    assert.equal(result.request.headers["x-goog-api-key"], "sk-upstream-secret");
    assert.equal(result.request.body.model, model);
  }
  assert.equal(decode(GM.path, Object.assign({}, GM.body, { model: "models/gemini-decision-2" })).model, "gemini-decision-2");
});

test("gemini-decision-2 settles on the default token facts, without output", () => {
  const { settled } = ask(GM, 0.5);
  assert.deepEqual(settled, { input_tokens: 120, cache_read_tokens: 0, cache_write_tokens: 0, output_tokens: 0, requests: 1 });
});

test("noul probabilities cover the full [0, 1] range in every client format", () => {
  const read = {
    systemone: (body) => body.answers.wants_refund.noul,
    openrouter: (body) => body.answers.wants_refund.noul,
    scaledown: (body) => body.answers.wants_refund.noul,
    s1compat: (body) => body.answers.wants_refund.noul,
    openai: (body) => body.answers[0].probability,
    gemini: (body) => body.answers.wants_refund.noul,
    vercel: (body) => body.answers.wants_refund.probability,
    databricks: (body) => body.response.answers.wants_refund.probability,
  };
  assert.deepEqual(Object.keys(read).sort(), Object.keys(CLIENT_BODIES).sort());
  for (const client of Object.keys(read)) for (const noul of [0, 0.004, 0.997, 1]) assert.equal(read[client](ask(CLIENT_BODIES[client], noul).reply), noul, client + " " + noul);
});

test("a Gemini upstream's spread-aware score confidence is kept", () => {
  const same = ask(GM, 0.004).reply;
  assert.deepEqual(same.answers, reply(0.004).answers);
  assert.equal(ask(OA, 0.004).reply.answers[2].confidence, SPREAD);
  assert.equal(ask(S1, 0.004).reply.answers.severity.confidence, SPREAD);
});

test("a Gemini client on another vendor's upstream gets confidence computed from the probabilities", () => {
  const answers = {
    wants_refund: { type: "noul", noul: 0.004 },
    request: { type: "choice", choice: "refund", probabilities: { refund: 0.7, replacement: 0.3, other: 0 }, confidence: 0.2 },
    severity: { type: "score", score: 1, probabilities: { 0: 0.5, 1: 0, 2: 0.5 }, confidence: SPREAD },
  };
  const result = run(GM.path, GM.body, { config: { protocol: "systemone" }, upstream: () => ({ status: 200, body: { model: "jev-1.14.0", answers, usage: { input_tokens: 10, output_tokens: 0 } } }) });
  assert.equal(result.reply.answers.wants_refund.confidence, 0.996);
  assert.equal(result.reply.answers.request.confidence, 0.7);
  assert.equal(result.reply.answers.severity.confidence, 0.5);
});
