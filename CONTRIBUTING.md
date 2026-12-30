# Contributing / 贡献指南

**Your world could become someone's favorite.** All levels should be welcoming, playable, independently testable and safe.

Read the [Level Plugin API v1 / 关卡插件接口 V1](docs/LEVEL-PLUGIN-API.md) for the approved contributor contract. The v1 Pocket loader and reference harness are not yet implemented; the three original Pocket levels remain live. Discuss the first integration with a maintainer before submitting a new level for release.

## Claim one door / 认领一扇门

1. Open a [level proposal](https://github.com/PromptMonk/LevelAtlas/issues/new/choose). Tell us your mechanic, style, controls, win condition and estimated playtime. A maintainer reserves the slot.
2. Fork the repo and create a branch such as `level/004-paper-garden`. Work only in `pocket/levels/<assigned-id>/` with the v1 manifest, game, local assets, credits and test notes. You don't need write access to the main repository. No edits to `levels.json`, `pocket.html` or other creators' levels for ordinary submissions; the maintainer owns the registry and integration.
3. Aim for 1–3 minutes, mobile-first responsive layout, a real win condition, clear instructions, restart and keyboard/touch alternatives where appropriate. Use original or compatible assets with explicit credits; country disclosure is optional.
4. Open **one PR for one level**. Link the proposal, provide actual playthrough/test notes and a short gameplay capture, document license/dependency details, and list limitations. Rebase on current main if needed. Reviewer checks functionality, compatibility, privacy, security, accessibility and attribution.
5. Maintainers alone approve/merge reviewed contributions and activate the contiguous sequence in the host registry. Only approved main is deployed. Reserving a slot or merging an inactive folder does not unlock it.

禁止上传真实个人或公司资料、恶意代码、追踪、外部脚本、未经许可的素材，或在关卡中植入广告、联网调用和意外导航。维护者会检查独立环境的真实通关、重试、移动端操作、输入隔离和消息协议。不要用带机密权限的环境执行未审查的 PR 代码。参阅 [Code of Conduct](CODE_OF_CONDUCT.md)。

**One folder, one world, one shared journey.**
