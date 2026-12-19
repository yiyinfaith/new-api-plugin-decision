---
changelogVersion: 1
plugin: "decision"
version: "1.1.2"
locale: "en"
translations:
  zh-CN: CHANGELOG.zh-CN.md
---
# Changelog

## [1.1.2]

### Added

- `celeris-1.1-decision`.

### Changed

- Each model is declared only under the ID its own developer publishes, 91 in all. `d1`, `solar-decide-flash`, `raven-1` and `antdigital-ai/LingDT-Decision-Fast-1.0` replace the gateway names of those models.
- The `gpt-6-luna` billing fields apply to `gpt-6-luna` and names mapped to or from it.

### Removed

- Names that gateways and hosts give a model: those of OpenRouter (including `~` and `:free`), Vercel, LiteLLM, Requesty, DeepInfra, OpenCode, Ollama and Databricks, the `s1-*` aliases of Decision Models, and the undocumented `jev` and `gpt-6-luna-decisions`.

### Migration

- A channel that lists a removed name refuses its requests. List the official name and map it to the gateway's name, for example `{"jev-latest": "~typesafe/jev-latest"}`, or keep the name and map it to `decision-custom`. Upstream names on the right of a mapping are not affected.
