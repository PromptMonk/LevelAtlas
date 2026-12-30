<div align="center">

# 🌍 LevelAtlas · 百关无界

## **100 Levels. 100 Visions. One World.**

**Imagine a game where every door opens into a world imagined by someone different.**

[**🎮 PLAY NOW / 立即闯关**](https://promptmonk.github.io/LevelAtlas/) · [**💡 CREATE A LEVEL / 创作你的关卡**](https://github.com/PromptMonk/LevelAtlas/issues/new/choose)

**3 / 100 worlds playable** · 97 waiting to be imagined · MIT open source

[![Play LevelAtlas](docs/showcase-title.png)](https://promptmonk.github.io/LevelAtlas/)

English · [简体中文](#中文--一起创造百关无界)

</div>

## Let's build a game no single imagination could create.

What if developers, artists, puzzle makers and dreamers from all over the world built one game together, one level at a time?

That's **LevelAtlas**. Every door leads to a new surprise. One level might be a joyful pixel-art adventure, the next a mind-bending puzzle, the next a world with a style we haven't imagined yet. Each creator brings their own personality, culture and ideas. We share one rule: **make it fun.**

We want to make a game worth remembering, and we want to build it with you. Whether this is your first game or your hundredth, your level could become someone's favorite.

## 🎮 The first three worlds

Each game is designed for a short, satisfying 1–3 minute adventure. Play on your phone or computer. Clear a world to open the next door.

| 001 · Sugar Express | 002 · Aurora Rink | 003 · Pulse Harbor |
| :---: | :---: | :---: |
| <img src="docs/showcase-001.png" alt="Sugar Express gameplay: jumping over spikes and collecting gems" width="245"> | <img src="docs/showcase-002.png" alt="Aurora Rink gameplay: sliding a penguin through an ice maze" width="245"> | <img src="docs/showcase-003.png" alt="Pulse Harbor gameplay: collecting stars and evading the boss" width="245"> |
| **Sky runner** · Double-jump across six stretches of islands. Collect gems and reach the door. | **Slide puzzle** · Navigate six icy boards, collect blossoms and discover clever routes. | **Survival** · Dodge waves, choose upgrades and challenge the final star core. |

*Actual game screenshots. The other 97 worlds are not built yet. That's where you come in.*

[**Start your adventure →**](https://promptmonk.github.io/LevelAtlas/)

## ✨ The next world is yours

You don't need to be a professional game developer. You don't need to build an entire game. **Just bring one great idea to life.**

- 🎨 **Artists:** invent a visual style, character, world or atmosphere.
- 🧩 **Game designers:** dream up an unexpected mechanic or puzzle.
- 💻 **Developers:** create a polished little game that feels great to play on a phone.
- 🌐 **Players and translators:** test, share feedback and help make the experience accessible to more people.

### How to join the adventure

1. [**Propose a level**](https://github.com/PromptMonk/LevelAtlas/issues/new/choose). Tell us your idea, genre, proposed slot and how the player wins.
2. Once a maintainer confirms the slot and integration approach, design an original playable world. Aim for one memorable mechanic, intuitive mobile controls, and 1–3 minutes of discovery or challenge.
3. Test it on mobile and desktop. Include credits, compatible asset licenses, a short gameplay capture and test notes.
4. Open a pull request. We'll review the experience and code together.

Your name belongs in your world's credits. Every contribution matters, from a playful sketch to a complete game.

**Creator API v1:** [Level Plugin API / 关卡插件接口](docs/LEVEL-PLUGIN-API.md) defines how every new world gets its own folder, communicates completion to the Pocket host, and passes review. The host loader and reference harness are the next implementation milestone; the three live worlds still use the current runtime. Reserve a slot first. See [contributing guide](CONTRIBUTING.md) and [current Pocket design and tests](docs/POCKET-THREE.md).

## 中文 · 一起创造百关无界

**如果每一扇门背后，都是来自另一个创作者的奇妙世界，会怎么样？**

百关无界是一款全球共创的开源游戏。我们希望 100 个关卡拥有 100 种创意：跑酷、解谜、冒险、甚至完全不同的画风和玩法。来自不同国家、拥有不同经历的创作者，可以共同完成一段真正有趣的旅程。

现在已有三个原创世界可以试玩，还有 97 个等待创造。无论你是程序员、设计师、像素艺术家、学生，还是纯粹热爱游戏的人，都欢迎加入。你不必独自做一整款游戏，只需要带来一个精彩的关卡。

- 每关目标约 1–3 分钟，手机操作优先。
- 通关自动开启下一扇门，不能跳过未解锁关卡。
- 先在 GitHub 提交关卡构想，确认后在独立目录开发、测试及提交 PR；作者署名保留。参阅[关卡插件接口 V1](docs/LEVEL-PLUGIN-API.md)（加载器待实现）。

[**立即试玩**](https://promptmonk.github.io/LevelAtlas/) · [**提交你的关卡创意**](https://github.com/PromptMonk/LevelAtlas/issues/new/choose)

**让我们一起做出一款全世界都会想玩的游戏！**

## 🛠 Local development / 本地运行

```sh
python3 -m http.server 8080
```

Open [http://localhost:8080](http://localhost:8080). No build step, no login and no external runtime dependencies. Progress is saved locally in your browser.

Regression tests:

```sh
node pocket-unlock.test.cjs
python3 tests/validate.py
node tests/logic.cjs
```

For the full mobile Chromium test and game design details, see [Pocket design and validation](docs/POCKET-THREE.md).

## 🚀 Road to 100 / 通往百关

- [x] Mobile-first title screen, original pixel art and three playable worlds.
- [x] Sequential unlocks, automatic door transitions, bilingual controls and local progress.
- [x] Level plugin API v1 and modular contribution workflow defined.
- [ ] Implement the v1 isolated loader, manifest checks, and reference harness.
- [ ] Community-built worlds, more languages and accessibility improvements.
- [ ] Creator showcases and community events.

[Product goals](docs/PRODUCT.md) · [Contributing](CONTRIBUTING.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [MIT license](LICENSE)

Code is MIT-licensed. Contributions must use original or compatibly licensed assets with clear attribution. No copied game code, unlicensed music, remote tracking or proprietary work assets.

<div align="center">

### 🚪 One hundred doors. Infinite imagination.

**Open the next one with us.**

</div>
