---
changelogVersion: 1
plugin: "decision"
version: "1.1.1"
locale: "en"
translations:
  zh-CN: CHANGELOG.zh-CN.md
---
# Changelog

## [1.1.1]

### Added

- Google Gemini Decision 2: `gemini-decision-2` and `google/gemini-decision-2` are declared and can be picked on a channel. Yes/no probabilities cover the full 0 to 1 range, and a Gemini client on a Gemini upstream receives the model's own score `confidence`.
- Many more decision models: Jev 1.16, Liquid d1.2 and d1.3, Perplexity Guardian, Microsoft Decision 1.1, Clef 2, Baseten Bison and Groundhog, Drex Max v2 and SubQ Snap 1.3, and the models of Alibaba Cloud Model Studio, HeyGen, Levanto, Modaic, Decision Models, eu/jev, EmpirioLabs, NVIDIA Nemotron, OpenCode Zen and Requesty. No earlier ID is removed.
- Replies of HeyGen's own API, which wraps them in `data`, are read.

### Fixed

- A System One image referenced inside a JSON object or a score level is refused, instead of dropped, when the upstream is Databricks, Vercel or a channel with an image mode other than `assets`.
- An unnamed OpenAI question accepts an upstream answer that carries a name.
- The reservation counts vendor question types in full and images referenced inside JSON.

### Migration

- Price `gemini-decision-2` with a model-level task expression before enabling it; the Gemini Decision 1 expression fits, as the price is the same.
- When moving from Gemini Decision 1, recalibrate thresholds on probabilities and score confidence.
