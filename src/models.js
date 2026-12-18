// Declared models. New API serves a task plugin only the models it declares
// (or names mapped to them), so common decision model IDs are listed here and
// can be picked on a channel directly. Any other name still works by mapping
// it to decision-custom. Every ID below appears in the vendor's official
// documentation or live model catalog (checked 2026-11-13,
// additions 2026-12-18); none is guessed.
// Declared IDs are never removed: channels and prices may name them.

import { CUSTOM_SLOT } from "./channel.js";

export const MODEL_GROUPS = [
  // https://docs.typesafe.ai/models; bare jev is kept from 1.0.0 for existing channels
  { vendor: "TypeSafe Jev", models: ["jev-1.16.0", "jev-1.14.0", "jev-1.13.0", "jev-latest", "jev-preview", "jev"] },
  // opencode.ai/docs/zen
  { vendor: "OpenCode Zen", models: ["jev-1.14", "jev-1.13", "jev-1.13-free", "gpt-6-luna-decision"] },
  // OpenRouter, Vercel AI Gateway, LiteLLM / Eden AI / Requesty / LangSmith
  { vendor: "TypeSafe Jev (gateways)", models: ["typesafe/jev-1.14", "typesafe/jev-1.13", "~typesafe/jev-latest", "typesafe/jev-latest", "typesafe-ai/jev", "typesafe-ai/jev-1.14.0", "typesafe-ai/jev-1.13.0", "typesafe/jev-1.16", "typesafe-ai/jev-1.16.0", "typesafe/jev-1.16.0", "typesafe/jev-1.14.0", "typesafe/jev-1.13.0", "typesafe/jev-preview"] },
  // Databricks System One route, Unity Catalog names and serving endpoint names
  { vendor: "Databricks", models: ["system.ai.typesafeai-jev-1-16-0", "system.ai.typesafeai-jev-1-14-0", "system.ai.openjev-qwen35-4b", "databricks-typesafeai-jev-1-16-0", "databricks-typesafeai-jev-1-14-0", "databricks-openjev-qwen35-4b"] },
  // OpenAI Decisions (gpt-6-luna); LLM Gateway, OpenRouter, Vercel, LiteLLM
  { vendor: "OpenAI", models: ["gpt-6-luna", "gpt-6-luna-decisions", "openai/gpt-6-luna", "openai/gpt-6-luna-decisions"] },
  // Gemini Decisions; OpenRouter and Vercel (gemini-decision-2 checked 2026-12-18)
  { vendor: "Google Gemini", models: ["gemini-decision-1", "gemini-decision-2", "google/gemini-decision-1", "google/gemini-decision-2", "~google/gemini-decision-latest"] },
  // docs.liquid.ai (d1.1 and d1-ultra are deprecated there); OpenRouter and Vercel
  { vendor: "Liquid AI", models: ["d1.3", "d1.3-ultra", "d1.2", "d1.2-ultra", "d1.1", "d1-ultra", "liquid/d1.3", "liquid/d1.3-ultra", "liquid/d1.2", "liquid/d1.2-ultra", "liquid/d1", "liquid/d1.1", "liquid/d1-ultra", "~liquid/d1-latest", "~liquid/d1-ultra-latest"] },
  // Convai Innovations, on Vercel AI Gateway
  { vendor: "Laya", models: ["convaiinnovations/laya"] },
  // docs.perplexity.ai (incl. accepted legacy IDs); OpenRouter and Vercel
  {
    vendor: "Perplexity",
    models: [
      "pplx-decider-v1.3",
      "pplx-decider-flash-v1.3",
      "pplx-decider-v1.2",
      "pplx-decider-flash-v1.2",
      "pplx-decider-latest",
      "pplx-decider-flash-latest",
      "pplx-decider-v1.1-27b",
      "pplx-decider-v1-27b",
      "perplexity/pplx-decider-v1.3",
      "perplexity/pplx-decider-flash-v1.3",
      "perplexity/pplx-decider-v1.2",
      "perplexity/pplx-decider-flash-v1.2",
      "perplexity/pplx-decider-latest",
      "perplexity/pplx-decider-flash-latest",
      "perplexity/pplx-decider-v1.3:free",
      "perplexity/pplx-decider-flash-v1.3:free",
      "~perplexity/pplx-decider-latest",
      "~perplexity/pplx-decider-flash-latest",
      "~perplexity/pplx-decider-latest:free",
      "~perplexity/pplx-decider-flash-latest:free",
      "perplexity/pplx-decider-v1.1-27b",
      "perplexity/pplx-decider-v1-27b",
      "guardian-1-decider",
      "guardian-decider-latest",
      "perplexity/guardian-1-decider",
      "perplexity/guardian-decider-latest",
      "~perplexity/guardian-decider-latest",
    ],
  },
  // Azure / Microsoft Foundry (requests name the deployment); OpenRouter and Vercel
  { vendor: "Microsoft", models: ["microsoft-decision-1.1", "microsoft-decision-1", "microsoft/microsoft-decision-1.1", "microsoft/microsoft-decision-1", "microsoft/decision-1.1"] },
  // help.aliyun.com/zh/model-studio/decision-model-api
  { vendor: "Alibaba Cloud Model Studio", models: ["decision-model"] },
  { vendor: "Upstage", models: ["solar-decide", "upstage/solar-decide", "upstage/solar-decide-flash"] },
  { vendor: "Bespoke Labs Nimble", models: ["nimble-latest", "nimble-v4.1-max", "nimble-v4-max", "nimble-v4", "nimble-v3"] },
  // api.subq.ai/v1/models (Savant is its text model); Vercel
  { vendor: "SubQ", models: ["subq-snap-1.3", "subquadratic/subq-snap-1.3", "subq-snap-1.2", "subq-snap-1.1", "subq-snap-latest", "subq-snap-preview"] },
  { vendor: "Inception", models: ["mercury-decide", "inception/mercury-decide:free"] },
  { vendor: "Telnyx", models: ["telnyx/decision-flash", "telnyx/decision-pro"] },
  // Workers AI request model values; OpenRouter
  { vendor: "Cloudflare Clef", models: ["clef-2", "clef", "clef-flash", "clef-omni", "cloudflare/clef-2", "cloudflare/clef", "cloudflare/clef-flash", "cloudflare/clef-omni"] },
  // Ollama System One models
  { vendor: "Ollama", models: ["nimble", "clef:cloud", "clef:27b-cloud"] },
  { vendor: "ScaleDown", models: ["classify", "classify-1", "scaledown/classify-1", "scaledown/scaledown-classify-1"] },
  // Baseten Model APIs slugs; OpenRouter and Vercel
  {
    vendor: "Baseten",
    models: [
      "decision-models/baseten-joey-2b-latest",
      "decision-models/baseten-elephant-9b-latest",
      "decision-models/baseten-mammoth-27b-latest",
      "baseten/joey-1",
      "baseten/elephant-1",
      "baseten/mammoth-1",
      "decision-models/baseten-bison-latest",
      "decision-models/baseten-groundhog-latest",
      "baseten/bison-1",
      "baseten/groundhog-1",
    ],
  },
  { vendor: "Fireworks", models: ["accounts/fireworks/models/rune"] },
  // console.nace.ai (incl. retired IDs it still answers); OpenRouter and Vercel
  { vendor: "Nace.AI Drex", models: ["drex-latest", "drex-max-v2", "drex-max-v1.2", "drex-max-v1.1", "drex-max-finance", "drex-v1.1", "drex-v1.0", "nace-ai/drex-max-v2", "drex-max", "drex-v2.0", "drex-v1.5", "nace-ai/drex-max", "nace-ai/drex-max-finance", "nace-ai/drex-v2.0", "nace-ai/drex-v1.5", "nace-ai/drex-max-v1.1"] },
  { vendor: "Morph", models: ["reflex", "morph/reflex", "prism-text", "morph/prism"] },
  // gateway.respan.ai (span-02); OpenRouter
  { vendor: "Respan", models: ["span-02", "respan/span-02", "respan/span-01", "respan/span-01-lite", "respan/span-01-lite:free"] },
  // Together API and OpenRouter (matches the Hugging Face repo case-insensitively)
  { vendor: "Together AI", models: ["together/Tev1-4B-experimental", "togethercomputer/tev1-4b-experimental"] },
  // developers.heygen.com; OpenRouter and Vercel
  { vendor: "HeyGen", models: ["heygen-decision-1", "heygen-decision-1-turbo", "heygen/heygen-decision-1", "heygen/heygen-decision-1-turbo"] },
  // docs.levanto.ai; OpenRouter
  { vendor: "Levanto Sage", models: ["levanto-sage-2", "levanto/sage2"] },
  // docs.modaic.dev; Vercel
  { vendor: "Modaic Mo", models: ["mo-latest", "mo-2.1", "modaic/mo"] },
  // api.decisionmodels.io/v1/models
  { vendor: "Decision Models", models: ["s1-fast", "s1-fast-2", "s1-pro", "s1-pro-3", "s1-pro-5", "s1-vision", "s1-vision-2", "reax-1.5", "torchcast-ai/torchcast-decision-4b"] },
  // eu-jev.com/docs
  { vendor: "eu/jev", models: ["eu-jeff-latest", "eu-jeff-1.0.0", "jeff-latest", "jeff-1.0.0"] },
  // docs.empiriolabs.ai
  { vendor: "EmpirioLabs", models: ["aplomb-1"] },
  // OpenRouter; DeepInfra
  { vendor: "NVIDIA Nemotron", models: ["nvidia/nemotron-3.5-decision-8b", "nvidia/nemotron-3.5-decision-8b:free", "nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4"] },
  // router.requesty.ai/v1/models: models under the host's name
  { vendor: "Requesty", models: ["azure/decision-1", "sference/clef", "sference/mammoth-1", "melious/clef", "melious/clef-flash"] },
  // OpenRouter
  { vendor: "OpenRouter-only", models: ["jaredpalmer/kev-4b", "parallel/decisions-fast", "parallel/decisions-fast:free", "langchain/raven-1:free", "antdigital/lingdt-decision-fast-1.0:free"] },
  // Vercel AI Gateway
  { vendor: "Parallel", models: ["parallel/parallel-decisions-fast"] },
  // Extractions: OpenRouter's /api/alpha/extractions model list and Workers AI
  { vendor: "Extraction models", models: ["cloudflare/clairic", "clairic", "clairic-flash", "scaledown/extract", "inference-net/schematron-v2-small", "inference-net/schematron-v2-turbo", "inception/mercury-decide", "levanto/sage-2"] },
];

export const MODELS = MODEL_GROUPS.reduce((all, group) => all.concat(group.models), []).concat([CUSTOM_SLOT]);
