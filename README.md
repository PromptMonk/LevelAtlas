# LevelAtlas · 百关无界

**100 Levels. 100 Visions. One World.**  
100 个关卡，100 种创意，一个世界。

LevelAtlas is an open-source browser game built as a relay of independent mini-games. Each level can have its own genre, artwork and mechanics, while sharing one level map and progress system. Everyone is welcome to contribute; no payment or account is required to play.

百关无界是一款全球共创的开源网页游戏。每一关都可以由不同的创作者设计，使用不同主题、风格和玩法，共享关卡地图与通关进度。欢迎所有玩家和开发者参与。

## Play online / 在线试玩

- [Pocket Edition · 手机新版](https://promptmonk.github.io/LevelAtlas/pocket.html) — three new mobile-first worlds, automatic pixel-door transitions and sequential unlocking (swipe only to unlocked worlds).
- [Classic Edition · 经典版](https://promptmonk.github.io/LevelAtlas/classic.html) — original V0.1 map and three original prototypes. Progress is stored separately.

Pocket v0.2 is a self-contained UX prototype with three new original games (platformer, crate puzzle, rescue action). The Classic edition retains the modular sandboxed level API. The next iteration should move Pocket worlds onto the same per-level isolation contract before accepting external Pocket contributions. 97 Pocket slots are still open.

## Try the prototype / 本地试玩

Python 3 or any static HTTP server is sufficient. From this directory:

```sh
python3 -m http.server 8080
```

Open http://localhost:8080. No build step or external dependencies. Progress is local to the browser. The first three levels are working prototype levels; the remaining 97 are unbuilt placeholders, not promised releases.

## Contribution / 参与共创

1. Open an issue with your level idea and proposed slot. A maintainer confirms the slot before development.
2. Copy `levels/template/` to the assigned folder, write your own mechanics and include credits and asset licensing.
3. Add metadata to `levels.json` and test your level in the game shell on desktop and mobile.
4. Submit a pull request with a short gameplay capture and test notes. See [CONTRIBUTING](CONTRIBUTING.md) and [level contract](docs/LEVEL_API.md).

## Roadmap / 路线图

- V0.1: static shell, 100-position map, 3 working levels, local progress, contributor credits.
- V0.2 Pocket preview: portrait touch controls, three new games, automatic progression, sequential unlocking, local progress.
- Next: modular Pocket level contract, accessibility and quality improvements.
- Future: community level events, vetted translations, verified scoring if needed.

[Design and product goals](docs/PRODUCT.md) · [Sprint 0](docs/SPRINT_0.md)

Code is MIT-licensed. External assets must have compatible rights and explicit attribution. No proprietary work assets, unlicensed music, remote tracking or copied game code.
