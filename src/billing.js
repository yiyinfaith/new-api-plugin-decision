// Usage facts for New API task billing. The plugin reports quantities only;
// the administrator's expressions set every price, and no model has a price
// or a pricing rule here.
//
// Default schema (every model): input_tokens excludes cached reads and cache
// writes, so the four token fields never count a token twice; requests is 1
// for each successful request.
// An upstream that reports no tokens (Databricks ai-decide) reports requests
// only: token fields are never made up, so an expression that reads them
// fails and the request is refused instead of billed as free.
// upstream_cost is the USD amount a relay reported for the request, and is
// present only when it reported one; it lets one expression bill cost-plus.
// Special profiles (meta.usageProfiles) exist only where a model is billed
// differently for chat and for decisions: gpt-6-luna. Adding one is a new
// entry in SPECIAL_BILLING.

import { QUESTION_TYPES } from "./ir.js";
import { base64Bytes, isObject, utf8Length } from "./util.js";

function tokenField(en, zh) {
  return { type: "number", unit: "token", description: { en: en, zh: zh } };
}

const COST_FIELD = {
  type: "number",
  unit: "credit",
  description: { en: "USD the upstream reported for the request (OpenRouter, ScaleDown, Eden AI, OpenCode); absent when it reports none", zh: "上游回复里报告的本次费用（美元，OpenRouter、ScaleDown、Eden AI、OpenCode 等）；上游不报告时没有这一项" },
};

export const DEFAULT_SCHEMA = {
  input_tokens: tokenField("Input token unit price", "输入 token 单价"),
  cache_read_tokens: tokenField("Cached input token unit price", "缓存读取 token 单价"),
  cache_write_tokens: tokenField("Cache write token unit price", "缓存写入 token 单价"),
  output_tokens: tokenField("Output token unit price", "输出 token 单价"),
  requests: { type: "number", unit: "count", description: { en: "Successful requests (always 1); the only fact of upstreams without token usage", zh: "成功请求数（恒为 1）；无 token 用量的上游只报告这一项" } },
  upstream_cost: COST_FIELD,
};

export const DEFAULT_EXAMPLES = [
  { label: "1k input", facts: { input_tokens: 1000, cache_read_tokens: 0, cache_write_tokens: 0, output_tokens: 0, requests: 1, upstream_cost: 0.00004 } },
  { label: "8k input · 2k cached", facts: { input_tokens: 6000, cache_read_tokens: 2000, cache_write_tokens: 0, output_tokens: 0, requests: 1, upstream_cost: 0.00026 } },
];

// The facts of an upstream that reports no token usage.
export function requestFacts() {
  return { requests: 1 };
}

// OpenAI bills gpt-6-luna decisions for input, cached input and cache writes,
// never for output, and doubles the rates above 272K input tokens.
const LUNA_SCHEMA = {
  input_tokens: tokenField("Input token unit price", "输入 token 单价"),
  cache_read_tokens: tokenField("Cached input token unit price", "缓存读取 token 单价"),
  cache_write_tokens: tokenField("Cache write token unit price", "缓存写入 token 单价"),
  long_context: { type: "boolean", description: { en: "Input longer than 272K tokens", zh: "输入超过 272K token" } },
  upstream_cost: COST_FIELD,
};

export const SPECIAL_BILLING = [
  {
    models: ["gpt-6-luna", "openai/gpt-6-luna", "openai/gpt-6-luna-decisions", "gpt-6-luna-decisions", "gpt-6-luna-decision"],
    schema: LUNA_SCHEMA,
    examples: [
      { label: "1k input", facts: { input_tokens: 1000, cache_read_tokens: 0, cache_write_tokens: 0, long_context: false, upstream_cost: 0.0001 } },
      { label: "8k input · 6k cached", facts: { input_tokens: 2000, cache_read_tokens: 6000, cache_write_tokens: 0, long_context: false, upstream_cost: 0.00026 } },
      { label: "300k input", facts: { input_tokens: 300000, cache_read_tokens: 0, cache_write_tokens: 0, long_context: true, upstream_cost: 0.06 } },
    ],
    facts: function (usage) {
      return {
        input_tokens: usage.billedInput,
        cache_read_tokens: usage.cacheRead,
        cache_write_tokens: usage.cacheWrite,
        long_context: usage.input > 272000,
      };
    },
  },
];

function fold(name) {
  return String(name || "").toLowerCase();
}

// The host selects the profile of the first of (upstream model, client model)
// that a profile lists, else the default schema; this mirrors it.
export function billingProfile(upstreamModel, model) {
  for (const name of [upstreamModel, model]) {
    for (const profile of SPECIAL_BILLING) {
      if (profile.models.some((declared) => fold(declared) === fold(name))) return profile;
    }
  }
  return null;
}

const MAX_FACT = 2147483647;

function clampTokens(value) {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.min(Math.floor(value), MAX_FACT);
}

export function usageFacts(usage, upstreamModel, model) {
  const input = clampTokens(usage.input);
  const cacheRead = Math.min(clampTokens(usage.cacheRead), input);
  const cacheWrite = Math.min(clampTokens(usage.cacheWrite), input - cacheRead);
  const normalized = { input: input, cacheRead: cacheRead, cacheWrite: cacheWrite, billedInput: input - cacheRead - cacheWrite, output: clampTokens(usage.output) };
  const profile = billingProfile(upstreamModel, model);
  const facts = profile
    ? profile.facts(normalized)
    : { input_tokens: normalized.billedInput, cache_read_tokens: cacheRead, cache_write_tokens: cacheWrite, output_tokens: normalized.output, requests: 1 };
  if (typeof usage.cost === "number" && Number.isFinite(usage.cost) && usage.cost >= 0) facts.upstream_cost = usage.cost;
  return facts;
}

// ---- reservation ------------------------------------------------------------
// A safe upper bound on input tokens without the vendors' tokenizers: a
// byte-level tokenizer never emits more tokens than the text has UTF-8 bytes,
// media never costs more tokens than its encoded bytes, plus a prompt
// template allowance; capped by the upstream's context limit, past which the
// upstream refuses the request anyway. Settlement replaces it with the usage
// the upstream reports.
const TEMPLATE_TOKENS = 256;
const QUESTION_TOKENS = 64;
const URL_IMAGE_TOKENS = 8192;

function contentBytes(content, files) {
  if (!content) return 0;
  let bytes = 0;
  for (const segment of content) {
    if (segment.t === "text") bytes += utf8Length(segment.text);
    else if (segment.t === "json") bytes += utf8Length(JSON.stringify(segment.value));
    else if (segment.data) bytes += base64Bytes(segment.data);
    else if (segment.fileRef) {
      const file = (files || []).find((item) => item.ref === segment.fileRef);
      bytes += file && Number.isFinite(file.size) ? file.size : Infinity;
    } else bytes += segment.kind === "image" ? URL_IMAGE_TOKENS : Infinity;
  }
  return bytes;
}

function hasReference(content) {
  return !!content && content.some((segment) => segment.t === "json" && segment.refs);
}

export function estimateInputTokens(ir, files) {
  let total = TEMPLATE_TOKENS + contentBytes(ir.input, files);
  // Extraction field definitions are read as part of the input.
  if (ir.fields) total += utf8Length(JSON.stringify(ir.fields)) + QUESTION_TOKENS * Object.keys(ir.fields).length;
  let hidden = hasReference(ir.input);
  for (const question of ir.questions) {
    total += QUESTION_TOKENS + utf8Length(question.name);
    // A vendor's own question type goes upstream with every member it has.
    if (QUESTION_TYPES.indexOf(question.type) < 0) total += utf8Length(JSON.stringify(question.raw));
    hidden = hidden || [question.instructions, question.trueText, question.falseText].concat((question.options || []).concat(question.levels || []).map((item) => item.description)).some(hasReference);
    total += contentBytes(question.instructions, files) + contentBytes(question.trueText, files) + contentBytes(question.falseText, files);
    for (const option of question.options || []) total += utf8Length(option.key) + contentBytes(option.description, files);
    for (const level of question.levels || []) total += utf8Length(level.label || "") + contentBytes(level.description, files);
  }
  // Images referenced from inside JSON are not segments of their own.
  if (hidden && ir.assets) total += contentBytes(Object.keys(ir.assets).map((key) => ir.assets[key]), files);
  return total;
}

// Decision outputs are a few tokens per question; reserve a bound for models
// whose administrator prices output.
const OUTPUT_TOKENS_PER_QUESTION = 32;

export function reservationFacts(ir, files, route, longContext, upstreamModel, model) {
  if (route.upstream.noUsage) return requestFacts();
  const cap = route.reserveTokens || (longContext && route.upstream.longContextTokens) || route.upstream.contextTokens;
  const tokens = Math.min(estimateInputTokens(ir, files), cap);
  const answers = ir.questions.length || Object.keys(ir.fields || {}).length;
  return usageFacts({ input: tokens, cacheRead: 0, cacheWrite: 0, output: OUTPUT_TOKENS_PER_QUESTION * answers }, upstreamModel, model);
}

export function usageFromTaskData(data) {
  if (!isObject(data) || !isObject(data.usage)) return null;
  const usage = data.usage;
  if (!Number.isInteger(usage.input) || usage.input < 0) return null;
  return usage;
}
