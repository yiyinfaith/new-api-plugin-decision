---
changelogVersion: 1
plugin: "decision"
version: "1.1.2"
locale: "zh-CN"
---
# Changelog

## [1.1.2]

### Added

- 声明 `celeris-1.1-decision`。

### Changed

- 每个模型只按开发方的官方 ID 声明，共 91 个。`d1`、`solar-decide-flash`、`raven-1`、`antdigital-ai/LingDT-Decision-Fast-1.0` 取代了这些模型的网关写法。
- `gpt-6-luna` 的专属计费字段只用于 `gpt-6-luna` 和与它互相重定向的名字。

### Removed

- 网关和托管平台另起的名字：OpenRouter（含 `~`、`:free`）、Vercel、LiteLLM、Requesty、DeepInfra、OpenCode、Ollama、Databricks 的写法，Decision Models 的 `s1-*`，以及官方文档里没有的 `jev` 和 `gpt-6-luna-decisions`。

### Migration

- 渠道「模型」里填了被删的名字时，请求会被拒绝。改成官方名并重定向到网关的写法，例如 `{"jev-latest": "~typesafe/jev-latest"}`；或者保留原名，重定向到 `decision-custom`。重定向右边的上游名不受影响。
