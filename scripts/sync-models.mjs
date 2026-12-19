// Compares the live decision model catalogs with the declared models and
// reports models that are not declared yet. It never edits src/models.js: the
// official ID is looked up in the developer's documentation and added by hand.
//
//   node scripts/sync-models.mjs           report only
//   node scripts/sync-models.mjs --strict  exit 1 when a catalog has an undeclared model
//
// Only official names are declared, and a gateway names models its own way, so
// a catalog's ID counts as declared when its last part (without ~ and :free)
// is that of a declared model, or when OFFICIAL names its official ID.
//
// Catalogs (public, no key):
//   OpenRouter  GET /api/v1/models?output_modalities=decisions, and the models
//               on /api/alpha/extractions (decisions are listed under /api/v1/decisions)
//   Vercel AI Gateway  GET https://ai-gateway.vercel.sh/v1/models, type "evaluation"
//   SubQ        GET https://api.subq.ai/v1/models
//   DeepInfra   GET https://api.deepinfra.com/models/list, type "decision"
//   Decision Models  GET https://api.decisionmodels.io/v1/models
import { appendFileSync } from "node:fs";

globalThis.utils = globalThis.utils || { uuid: () => "" };
const { meta } = await import(new URL("../plugin.js", import.meta.url));

const bare = (id) => id.toLowerCase().replace(/^~/, "").replace(/:[a-z]+$/, "").split("/").pop();

// Gateway names that differ from the official ID by more than a prefix.
const OFFICIAL = {
  jev: "jev-latest", "jev-1.16": "jev-1.16.0", "jev-1.14": "jev-1.14.0", "jev-1.13": "jev-1.13.0",
  "gpt-6-luna-decisions": "gpt-6-luna",
  "gemini-decision-latest": "gemini-decision-2",
  "d1-latest": "d1.3", "d1-ultra-latest": "d1.3-ultra",
  "decision-1.1": "microsoft-decision-1.1",
  "joey-1": "decision-models/baseten-joey-2b-latest",
  "elephant-1": "decision-models/baseten-elephant-9b-latest",
  "mammoth-1": "decision-models/baseten-mammoth-27b-latest",
  "bison-1": "decision-models/baseten-bison-latest",
  "groundhog-1": "decision-models/baseten-groundhog-latest",
  sage2: "levanto-sage-2",
  prism: "prism-text",
  mo: "mo-latest",
  "scaledown-classify-1": "classify-1",
  "nvidia-nemotron-3.5-decision-8b-nvfp4": "nvidia/nemotron-3.5-decision-8b",
};

// Catalog entries left out on purpose.
const IGNORED = [
  { test: /savant/, reason: "SubQ's text generation model" },
  { test: /^s1-/, reason: "Decision Models' aliases of other developers' models" },
  { test: /decisions-fast$/, reason: "Parallel's own API has no model name" },
  { test: /^span-01/, reason: "not in Respan's documentation any more" },
  { test: /^extract$/, reason: "ScaleDown serves it on chat completions; map a name to decision-custom for OpenRouter" },
];

async function json(url) {
  const response = await fetch(url, { headers: { Accept: "application/json", "User-Agent": "decision-model-sync" }, signal: AbortSignal.timeout(60000) });
  if (!response.ok) throw new Error(url + " answered HTTP " + response.status);
  return response.json();
}

const CATALOGS = [
  {
    name: "OpenRouter",
    load: async () => {
      const all = (await json("https://openrouter.ai/api/v1/models?output_modalities=all")).data || [];
      return all.filter((model) => (model.endpoints || []).some((endpoint) => ["/api/v1/decisions", "/api/alpha/decisions", "/api/alpha/extractions"].includes(endpoint))).map((model) => model.id);
    },
  },
  {
    name: "Vercel AI Gateway",
    load: async () => ((await json("https://ai-gateway.vercel.sh/v1/models")).data || []).filter((model) => model.type === "evaluation").map((model) => model.id),
  },
  { name: "SubQ", load: async () => ((await json("https://api.subq.ai/v1/models")).data || []).map((model) => model.id) },
  { name: "DeepInfra", load: async () => (await json("https://api.deepinfra.com/models/list")).filter((model) => model.type === "decision").map((model) => model.model_name) },
  { name: "Decision Models", load: async () => ((await json("https://api.decisionmodels.io/v1/models")).data || []).map((model) => model.id) },
];

const declared = new Set(meta.models.map(bare));
const full = new Set(meta.models);
const wrong = Object.values(OFFICIAL).filter((id) => !full.has(id));
if (wrong.length) throw new Error("OFFICIAL names undeclared models: " + wrong.join(", "));
const known = (id) => declared.has(bare(id)) || OFFICIAL[bare(id)] || IGNORED.some((entry) => entry.test.test(bare(id)));

const strict = process.argv.includes("--strict");
const lines = ["## Decision model catalogs", ""];
let undeclared = 0;
let failures = 0;
for (const catalog of CATALOGS) {
  let ids;
  try {
    ids = await catalog.load();
  } catch (error) {
    failures++;
    lines.push("- " + catalog.name + ": could not be read (" + error.message + ")");
    continue;
  }
  const missing = ids.filter((id) => !known(id)).sort();
  undeclared += missing.length;
  lines.push("- " + catalog.name + ": " + ids.length + " models, " + (missing.length ? missing.length + " not declared under an official name: " + missing.map((id) => "`" + id + "`").join(", ") : "all known"));
}

const report = lines.join("\n") + "\n";
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report);
if (strict && (undeclared > 0 || failures === CATALOGS.length)) process.exit(1);
