# LevelAtlas Level Plugin API v1 / 关卡插件接口 V1

**Status: approved design contract for new worlds (004–100).** The three live Pocket worlds remain unchanged. The host integration and reference harness are the next implementation milestone; a v1 plugin is not yet automatically playable in the published game. The older `levels/` directory and `levels.json` belong to legacy development history, not this contract.

**状态：新关卡正式设计规范，尚未接入线上加载器。** 第一至第三关继续使用现有 Pocket 运行时；先实现加载器及开发测试工具，再接受首个 v1 关卡合并上线。只有一个正式游戏入口。

## 1. One folder, one world / 一关一个目录

Reserve a slot in a [level proposal](https://github.com/PromptMonk/LevelAtlas/issues/new/choose) before developing.

```text
pocket/levels/004/
  manifest.json        # metadata / 关卡信息
  index.html           # isolated game document / 独立游戏页面
  game.js              # locally loaded classic script
  style.css            # styles scoped to the game document
  assets/              # optional local assets only
  credits.md           # author and asset licenses
  TEST.md              # win/retry steps, mobile test notes, capture
```

A contributor's PR changes only their assigned folder. Fork, branch, submit one PR, and resolve any conflicts in that branch. The maintainer alone updates the host, loader, shared tests and the published registry (`pocket/registry.json`, planned). The registry lists reviewed worlds by stable three-digit ID, not by submission order. Only the contiguous, reviewed sequence starting at 001 is playable; proposals and placeholders do not unlock or count as completed worlds. Never renumber or reuse published IDs. A later world can be reviewed before an earlier one is ready, without being exposed as a playable gap.

贡献者只修改自己认领的目录；维护者负责公共运行时、注册表和上线。比如 004 和 005 的开发者不会同时修改同一个文件。若 005 先准备好，可先审核，等 004 上线后按顺序开放。

### Manifest (required)

```json
{
  "apiVersion": 1,
  "id": "004",
  "title": { "en": "Paper Garden", "zh": "纸上花园" },
  "genre": { "en": "Puzzle", "zh": "解谜" },
  "instructions": { "en": "Tap to guide the seed to the gate.", "zh": "点击引导种子抵达花园门。" },
  "author": "your GitHub handle",
  "country": "",
  "estimatedSeconds": 90,
  "entry": "index.html",
  "license": "MIT"
}
```

- Strict JSON; `apiVersion` is integer 1; `id` equals its folder's 3-digit slot (004–100).
- Both localized fields must be nonempty strings; author required; country optional and may be empty. No HTML in text fields. Title ≤ 80, genre ≤ 40, instructions ≤ 240 and author ≤ 80 Unicode characters per value.
- `estimatedSeconds`: integer 60–180, a design target, not a timer that automatically clears gameplay. Entry must be the literal `index.html`. Code is MIT; record per-asset licenses, attribution and changes in `credits.md`.
- No URLs, absolute paths or parent-directory paths for entry/assets. All files required to play are within this folder. Avoid dependencies; if necessary vendor and license them, and obtain maintainer approval. Keep the complete level under 2 MiB by default; larger original assets need prior approval.

## 2. Host vs. level / 职责边界

| Pocket host (maintainer) | Level plugin (creator) |
| --- | --- |
| Title, map, language selection, creator credits | Original mechanics, art, instructions and controls |
| Approved registry, unlock order, saved progress, restart/navigation | Level-local state, scoring, win predicate and retry |
| Mount/unmount isolated iframe; pause when hidden/map/home | Pause simulation/input; clean up on disposal |
| Validate active-session messages; commit progress once; play door transition | Send one valid completion only after the objective is reached |

Plugins run inside a dedicated iframe in the Pocket play area, **not as scripts injected into the parent shell**. Use `sandbox="allow-scripts"` only (no `allow-same-origin`, top navigation, pop-ups, forms, or downloads). Developers may use DOM/CSS, Canvas 2D or WebGL within the level. Do not manipulate the outer page or browser history. The iframe is recreated on restart/replay/level changes.

This boundary reduces accidental interference and supports very different styles; it is not a substitute for code/security review. Do not run unknown submissions in an authenticated or privileged environment. No network, accounts, trackers, ads, prize mechanics, external scripts, remote fonts, copied music/assets or persistent personal data. Use local assets only. The maintainer must review dependencies and enforce an audited restrictive content policy; the iframe alone does not prohibit every network request.

核心负责进度、转场、语言、存档和加载；关卡只管自己的游戏。不同创作者可以自由设计画风与玩法，不可读取或控制主程序的进度，也不允许添加广告、外链或联网追踪。

## 3. Level API v1 message protocol / 消息接口

Window `postMessage` is the only communication interface. All messages are structured-clone plain objects, with these common fields:

```js
{ channel: "levelatlas", version: 1, type: "init",
  levelId: "004", sessionId: "opaque-session-nonce" }
```

Every mount receives a fresh unpredictable session ID; it is correlation only, not authentication or anti-cheat. No tokens, personal data or credentials may be sent. Compare `channel`, `version`, `levelId`, `sessionId`, allowed `type`, field types and sizes. Ignore malformed, duplicate, stale or unknown messages. Host additionally checks `event.source === activeIframe.contentWindow`; the sandboxed sender's origin is normally opaque (`"null"`) and is **not** an identity check. Child accepts the first `init` only from `window.parent` and expected embedding origin (served over HTTP(S)), binds that origin/session, and sends replies to that exact origin. The parent must use target `"*"` for its opaque-origin iframe, but messages contain only public configuration. Never use unrestricted `message` handlers to execute commands, inject HTML or navigate.

The embedding origin is supplied in the iframe URL fragment as `hostOrigin` (percent-encoded); this is not a secret. The host sets it, validates the manifest and controls the entire iframe URL. Child must compare it against `event.origin` on every message, and only accept a valid HTTP(S) origin. No direct launch from `file://`.

| Direction | Type | Fields in addition to envelope | Behavior |
| --- | --- | --- | --- |
| Host → level | `init` | `locale: "en"\|"zh"`, `reducedMotion: boolean` | Once after iframe initial load; child initializes and replies ready. |
| Level → host | `ready` | none | Once after initial assets/instructions and controls are ready; host starts. |
| Host → level | `start` | none | Start a fresh attempt; only after ready; repeated start ignored. |
| Host → level | `pause` | none | Stop gameplay clock, animation/physics, input and sound; clear held inputs. |
| Host → level | `resume` | none | Resume only after a start; no catch-up from background elapsed time. |
| Host → level | `locale` | `locale: "en"\|"zh"` | Update text without resetting progress. |
| Level → host | `complete` | optional `score: integer 0..1000000` | Once per attempt, only after the actual win condition; score is cosmetic. |
| Level → host | `error` | `code: "ASSET_LOAD"\|"INIT_FAILED"\|"GAME_ERROR"` | Fail safely with a host retry option; no raw exception, path or data. |
| Host → level | `dispose` | none | Best-effort notification; release resources. Host immediately invalidates session and removes iframe regardless of acknowledgement. |

No arbitrary method names, additional commands, raw progress, external URLs or markup are allowed. No “unlock” or “next” message. A failed attempt stays in the same world; the creator presents retry affordances. Host also provides Restart, which destroys and recreates the frame with a new session.

**State machine:** loading → ready → running ↔ paused → cleared (once) or error; disposal is terminal from any state. Frame load/navigation after the initial approved load invalidates the session and produces a retry error. The host rejects a completion before start, while paused, after disposal/error/cleared, or from a different frame/session/slot. On accepted completion it first persists the ID (if storage permits), updates the legal unlock boundary once, then displays the existing pixel-character door animation and auto-advances if the next reviewed level is available. If there is no next published world, show the existing journey-complete view with a contribute link. Replaying an already-cleared world does not duplicate the clear count. Local browser saves are not tamper-resistant. Migration from the existing Pocket zero-based sequence must retain wins for slots 001–003.

**通关是唯一推进信号**。关卡自己判断真正达成目标后发送 `complete`；主程序核对当前实例、保存进度、控制开门转场，拒绝重复、过期或非法关卡消息。

### Minimal child example (illustrative, not a complete game)

```js
const CHANNEL = "levelatlas", VERSION = 1, ID = "004";
const embedding = new URLSearchParams(location.hash.slice(1)).get("hostOrigin");
let hostOrigin;
try {
  const u = new URL(embedding);
  if (["http:", "https:"].includes(u.protocol) && u.origin === embedding)
    hostOrigin = u.origin;
} catch {}
let session = null, phase = "loading", locale = "en";
const send = (type, fields = {}) => {
  if (session && hostOrigin) window.parent.postMessage({
    channel: CHANNEL, version: VERSION, type, levelId: ID,
    sessionId: session, ...fields
  }, hostOrigin);
};
window.addEventListener("message", e => {
  if (!hostOrigin || e.source !== window.parent || e.origin !== hostOrigin) return;
  const m = e.data;
  if (!m || m.channel !== CHANNEL || m.version !== VERSION || m.levelId !== ID
      || typeof m.sessionId !== "string" || m.sessionId.length > 128) return;
  if (m.type === "init" && session === null && phase === "loading"
      && ["en", "zh"].includes(m.locale) && typeof m.reducedMotion === "boolean") {
    session = m.sessionId; locale = m.locale;
    // Initialize original game and local assets before acknowledging.
    phase = "ready"; send("ready"); return;
  }
  if (m.sessionId !== session) return;
  if (m.type === "start" && phase === "ready") phase = "running";
  else if (m.type === "pause" && phase === "running") phase = "paused";
  else if (m.type === "resume" && phase === "paused") phase = "running";
  else if (m.type === "locale" && ["en", "zh"].includes(m.locale)) {
    locale = m.locale; // Translate visible text without resetting.
  } else if (m.type === "dispose") {
    phase = "disposed"; // Cancel timers, input handlers and audio.
  }
});
function onObjectiveReached() {
  if (phase !== "running") return;
  phase = "cleared";
  send("complete");
}
```

The example intentionally has no instant-win button. The creator connects `onObjectiveReached()` to a genuine game rule, gates input and the game loop by `phase === "running"`, and implements retry/reset and clean-up. Host and reference test harness are separate future implementation tasks, not additional public play entrances.

## 4. Playability and accessibility / 体验规范

- One original, memorable mechanic; teach it in about 10 seconds; a typical clear targets 1–3 minutes, with forgiving retry/checkpoints if appropriate. No auto-clear solely for waiting, tapping Finish, or reaching a timer.
- Portrait mobile first; host remains responsive; game fits the allocated play area at 320, 375 and 430 CSS px viewport widths and desktop. Use responsive sizing within iframe; no horizontal page scrolling, hidden controls or gesture dependence on outer-page scroll. Touch controls target at least 44 CSS px. Keyboard alternatives where applicable; never require hover or precise tiny targets.
- Instructions, HUD and retry in EN/ZH; usable without sound; respect reduced-motion preference; avoid flashing and hard-to-read text. Any original/licensed audio starts only after player gesture, can mute, stops on pause/unmount. No new music is required.
- Pause when tab hidden, title/map open or host not active; don't accrue offline time. Handle lost pointer/focus, restart/multiple replays without duplicated events, stuck keys or timers.
- Use local assets and bounded memory/CPU; target smooth interaction on ordinary mobile devices. Show recoverable errors instead of leaving a blank stage.

## 5. Review and integration gates / 合并验收

1. Author opens a level proposal, maintainer reserves numbered slot, then author forks and opens one PR from an independent branch. Author never needs main-branch write access.
2. Review verifies directory scope, manifest, credits and rights; check no outbound requests, navigation, private data, executable binary or unexpected dependencies. Inspect source without privileged secrets. Never use an unreviewed PR with `pull_request_target` + secret access or deploy preview as production.
3. Play and actually clear the world: verify easy onboarding, meaningful challenge, retry/failure, touch/keyboard paths, sizes and language switching. Include a short capture and reproducible test steps in `TEST.md`; report real-device and browser limits honestly.
4. CI verifies manifest schema, ID uniqueness and reserved/approved registry, path containment, local asset references, and protocol contract (invalid source, wrong nonce/version/ID, early/duplicate/stale clear, pause/restart, load error). Existing Pocket regression must still pass. Confirm 001–003 stay playable with original progress and no locked-level bypass; next approved slot opens only after its predecessor is cleared.
5. Maintainer approves and merges the folder, then makes a reviewed registry change to activate it in order. Deploy only approved main. For an open issue/PR with conflict, rebase on latest main locally and resolve in the contributor's folder. A common host change is a separate maintainer PR.

CI and lifecycle gates in this spec are **requirements for the v1 loader implementation**, not a claim that the current tests already enforce them. Until that milestone, reserve ideas and build independent prototypes; don't present new worlds as integrated. Before first community release, migrate/preserve existing 001–003 and test the single public entry, saved progress, all transitions, failure handling and a representative v1 plugin. Do not restore Classic Edition. Minor backward-compatible extensions may use optional fields with documented compatibility; a breaking change requires new API version, migration/adapter and review.

**Build a world only you could imagine. Let the Atlas connect the doors.**
