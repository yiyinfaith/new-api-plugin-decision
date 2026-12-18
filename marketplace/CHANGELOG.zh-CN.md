---
changelogVersion: 1
plugin: "decision"
version: "1.1.1"
locale: "zh-CN"
---
# Changelog

## [1.1.1]

### Added

- 支持 Google Gemini Decision 2：已声明 `gemini-decision-2` 和 `google/gemini-decision-2`，渠道里可直接勾选。是非题概率覆盖完整的 0–1；Gemini 客户端接 Gemini 上游时，评分题返回模型自己的 `confidence`。
- 大幅补充决策模型：Jev 1.16、Liquid d1.2 / d1.3、Perplexity Guardian、Microsoft Decision 1.1、Clef 2、Baseten Bison / Groundhog、Drex Max v2、SubQ Snap 1.3，以及阿里云百炼、HeyGen、Levanto、Modaic、Decision Models、eu/jev、EmpirioLabs、NVIDIA Nemotron、OpenCode Zen、Requesty 的模型。已有 ID 都保留。
- 支持 HeyGen 官方接口包在 `data` 里的回复。

### Fixed

- System One 请求的图片引用写在 JSON 对象或评分等级里时，发往 Databricks、Vercel 或图片写法不是 `assets` 的渠道会明确报错，不再丢掉图片。
- OpenAI 格式里没起名的问题，上游答案带名字时不再报错。
- 预扣计入厂商自有题型的全部内容，以及 JSON 里引用的图片。

### Migration

- 启用前给 `gemini-decision-2` 配模型级任务表达式；单价与 Gemini Decision 1 相同，可以用同一个表达式。
- 从 Gemini Decision 1 换过来时，请重新校准概率和评分置信度的阈值。
