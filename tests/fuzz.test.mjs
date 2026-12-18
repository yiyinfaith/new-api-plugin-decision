// Seeded random requests through every client format and upstream protocol:
// each is answered or refused by the plugin's own error, never by an internal
// one, and no image is dropped on the way.
import assert from "node:assert/strict";
import { test } from "node:test";
import { decode, driverContext, plugin, send } from "./harness.mjs";
import { CLIENT_BODIES } from "./fixtures.mjs";

const UPSTREAMS = ["systemone", "openrouter", "openai", "gemini", "vercel", "vercel_sdk", "databricks", "parallel", "cloudflare_openai"];
const IMAGE_MODES = ["assets", "images-base64", "images-subq", "images-cloudflare", "state-image-url"];
const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";
const INTERNAL = /Cannot read|is not a function|is not iterable|undefined \(|Cannot convert|not defined|Maximum call stack|reading '/;

function random(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const VALUES = [null, true, 0, -1, 0.5, "", " ", "x", "constructor", "img1", [], {}, ["a"], [null], [[]], { a: 1 }, { type: "text" }, "é😀\ud800"];

function mutate(value, next) {
  const copy = JSON.parse(JSON.stringify(value));
  const spots = [];
  const walk = (node) => {
    if (node === null || typeof node !== "object") return;
    for (const key of Object.keys(node)) {
      spots.push([node, key]);
      walk(node[key]);
    }
  };
  walk(copy);
  for (let count = 1 + Math.floor(next() * 2); count > 0; count--) {
    const [node, key] = spots[Math.floor(next() * spots.length)];
    if (next() < 0.25 && !Array.isArray(node)) delete node[key];
    else node[key] = VALUES[Math.floor(next() * VALUES.length)];
  }
  return copy;
}

function attempt(fn, where) {
  try {
    return fn();
  } catch (error) {
    assert.match(error.message, /^\[decision:\d{3}:[a-z_]+\] /, where);
    assert.doesNotMatch(error.message, INTERNAL, where);
    return null;
  }
}

test("fuzz: changed requests and replies are answered or refused, never crash", () => {
  const next = random(20261218);
  for (const client of Object.keys(CLIENT_BODIES)) {
    const { path, body } = CLIENT_BODIES[client];
    for (const protocol of UPSTREAMS) {
      for (let round = 0; round < 60; round++) {
        const request = round % 3 === 0 ? body : mutate(body, next);
        const where = client + " -> " + protocol + " " + JSON.stringify(request);
        const intent = attempt(() => decode(path, request), where);
        if (!intent) continue;
        const ctx = driverContext(intent, { config: { protocol, imageMode: IMAGE_MODES[round % 5] } });
        const reserved = attempt(() => plugin.extractUsage(ctx), where);
        if (reserved) for (const value of Object.values(reserved)) assert.ok(typeof value === "boolean" || (Number.isFinite(value) && value >= 0), where);
        const sent = attempt(() => plugin.buildSubmitRequest(ctx), where);
        if (!sent) continue;
        const upstream = send(sent);
        if (upstream.status !== 200) continue;
        const reply = round % 3 === 1 ? upstream.body : mutate(upstream.body, next);
        const at = where + " <- " + JSON.stringify(reply);
        const parsed = attempt(() => plugin.parseSubmitResponse(ctx, { statusCode: 200, headers: {}, body: reply }), at);
        if (!parsed) continue;
        JSON.stringify(parsed);
        const facts = attempt(() => plugin.extractUsageOnComplete(ctx, parsed.immediate, parsed.taskData), at);
        for (const value of Object.values(facts)) assert.ok(typeof value === "boolean" || (Number.isFinite(value) && value >= 0), at);
      }
    }
  }
});

test("an image anywhere in a System One request is sent or refused, never dropped", () => {
  const assets = { img1: { type: "image", format: "png", data_base64: PNG } };
  const base = { model: "jev-latest", state: "Look.", assets, questions: { q: { type: "noul", instructions: "Broken?" } } };
  const ask = (question) => Object.assign({}, base, { questions: { q: question } });
  const requests = {
    state: Object.assign({}, base, { state: ["See", "img1"] }),
    stateJson: Object.assign({}, base, { state: { photo: "img1" } }),
    stateArrayJson: Object.assign({}, base, { state: ["See", { photo: "img1" }] }),
    instructions: ask({ type: "noul", instructions: "Is img1 broken?" }),
    instructionsJson: ask({ type: "noul", instructions: { photo: "img1" } }),
    outcome: ask({ type: "noul", instructions: "Broken?", criteria: { true: "Like img1", false: "No" } }),
    option: ask({ type: "choice", instructions: "Which?", criteria: { a: "Like img1", b: null } }),
    optionJson: ask({ type: "choice", instructions: "Which?", criteria: { a: { photo: "img1" }, b: null } }),
    level: ask({ type: "score", instructions: "How bad?", criteria: ["Like img1", "Worse"] }),
    levelJson: ask({ type: "score", instructions: "How bad?", criteria: [{ photo: "img1" }, "Worse"] }),
  };
  for (const [name, body] of Object.entries(requests)) {
    for (const protocol of UPSTREAMS) {
      for (const imageMode of IMAGE_MODES) {
        const ctx = driverContext(decode("/v1/systemone", body), { config: { protocol, imageMode } });
        const sent = attempt(() => plugin.buildSubmitRequest(ctx), name);
        if (sent) assert.ok(JSON.stringify(sent.body).includes(PNG), name + " -> " + protocol + " " + imageMode);
      }
    }
  }
});
