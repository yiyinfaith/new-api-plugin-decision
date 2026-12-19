// Declared models. New API serves a task plugin only the models it declares
// (or names mapped to them), so the common decision models are listed here and
// can be picked on a channel directly. Each model appears only under the ID
// its own developer publishes: the model value of the developer's API or, for
// open weights without one, the developer's repository. Names that gateways
// and other hosts give a model (OpenRouter, Vercel, Databricks, OpenCode...)
// are not declared: a channel maps the official name to them. Any other name
// works by mapping it to decision-custom. Checked 2026-12-19; none is guessed.

import { CUSTOM_SLOT } from "./channel.js";

export const MODEL_GROUPS = [
  // docs.typesafe.ai/models
  { vendor: "TypeSafe Jev", models: ["jev-1.16.0", "jev-1.14.0", "jev-1.13.0", "jev-latest", "jev-preview"] },
  // developers.openai.com/api/docs/guides/decisions
  { vendor: "OpenAI", models: ["gpt-6-luna"] },
  { vendor: "Google Gemini", models: ["gemini-decision-1", "gemini-decision-2"] },
  // docs.liquid.ai (d1, d1.1 and d1-ultra are deprecated there, still served)
  { vendor: "Liquid AI", models: ["d1.3", "d1.3-ultra", "d1.2", "d1.2-ultra", "d1.1", "d1-ultra", "d1"] },
  // huggingface.co/convaiinnovations/laya (open weights)
  { vendor: "Laya", models: ["convaiinnovations/laya"] },
  // docs.perplexity.ai (incl. accepted legacy IDs)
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
      "guardian-1-decider",
      "guardian-decider-latest",
    ],
  },
  // Microsoft Foundry (requests name the deployment)
  { vendor: "Microsoft", models: ["microsoft-decision-1.1", "microsoft-decision-1"] },
  // help.aliyun.com/zh/model-studio/decision-model-api
  { vendor: "Alibaba Cloud Model Studio", models: ["decision-model"] },
  { vendor: "Upstage", models: ["solar-decide", "solar-decide-flash"] },
  { vendor: "Bespoke Labs Nimble", models: ["nimble-latest", "nimble-v4.1-max", "nimble-v4-max", "nimble-v4", "nimble-v3"] },
  // api.subq.ai/v1/models (Savant is its text model)
  { vendor: "SubQ", models: ["subq-snap-1.3", "subq-snap-1.2", "subq-snap-1.1", "subq-snap-latest", "subq-snap-preview"] },
  { vendor: "Inception", models: ["mercury-decide"] },
  // the model values Telnyx's own API accepts
  { vendor: "Telnyx", models: ["telnyx/decision-flash", "telnyx/decision-pro"] },
  // Workers AI request model values; clairic extracts
  { vendor: "Cloudflare", models: ["clef-2", "clef", "clef-flash", "clef-omni", "clairic", "clairic-flash"] },
  { vendor: "ScaleDown", models: ["classify", "classify-1"] },
  // Baseten Model APIs slugs
  {
    vendor: "Baseten",
    models: [
      "decision-models/baseten-joey-2b-latest",
      "decision-models/baseten-elephant-9b-latest",
      "decision-models/baseten-mammoth-27b-latest",
      "decision-models/baseten-bison-latest",
      "decision-models/baseten-groundhog-latest",
    ],
  },
  { vendor: "Fireworks", models: ["accounts/fireworks/models/rune"] },
  // console.nace.ai (incl. retired IDs it still answers)
  { vendor: "Nace.AI Drex", models: ["drex-latest", "drex-max-v2", "drex-max-v1.2", "drex-max-v1.1", "drex-max-finance", "drex-max", "drex-v2.0", "drex-v1.5", "drex-v1.1", "drex-v1.0"] },
  { vendor: "Morph", models: ["reflex", "prism-text"] },
  { vendor: "Respan", models: ["span-02"] },
  // docs.together.ai
  { vendor: "Together AI", models: ["together/Tev1-4B-experimental"] },
  { vendor: "HeyGen", models: ["heygen-decision-1", "heygen-decision-1-turbo"] },
  { vendor: "Levanto Sage", models: ["levanto-sage-2"] },
  { vendor: "Modaic Mo", models: ["mo-latest", "mo-2.1"] },
  // api.decisionmodels.io; its s1-* names are aliases of other developers' models
  { vendor: "Decision Models", models: ["reax-1.5"] },
  // huggingface.co/torchcast-ai (open weights)
  { vendor: "Torchcast", models: ["torchcast-ai/torchcast-decision-4b"] },
  // eu-jev.com/docs (incl. accepted earlier names)
  { vendor: "eu/jev", models: ["eu-jeff-latest", "eu-jeff-1.0.0", "jeff-latest", "jeff-1.0.0"] },
  { vendor: "EmpirioLabs", models: ["aplomb-1"] },
  // docs.celeris.ai/decisions
  { vendor: "Celeris", models: ["celeris-1.1-decision"] },
  // integrate.api.nvidia.com/v1/models
  { vendor: "NVIDIA Nemotron", models: ["nvidia/nemotron-3.5-decision-8b"] },
  // huggingface.co/jaredpalmer/kev-4b (open weights)
  { vendor: "Kev", models: ["jaredpalmer/kev-4b"] },
  // docs.langchain.com, LangSmith gateway
  { vendor: "LangChain", models: ["raven-1"] },
  // huggingface.co/antdigital-ai (open weights)
  { vendor: "Ant Digital LingDT", models: ["antdigital-ai/LingDT-Decision-Fast-1.0"] },
  // api.inference.net/v1/models; extraction models
  { vendor: "Inference.net Schematron", models: ["inference-net/schematron-v2-small", "inference-net/schematron-v2-turbo"] },
];

export const MODELS = MODEL_GROUPS.reduce((all, group) => all.concat(group.models), []).concat([CUSTOM_SLOT]);
