# Legacy level contract / 历史关卡接口

> **Archived, not the current contribution standard.** For new Pocket worlds 004–100, read the [Level Plugin API v1 / 关卡插件接口 V1](LEVEL-PLUGIN-API.md). This document describes the pre-Pocket prototype only; do not use its paths or messages for new worlds. The Pocket v1 loader is not yet implemented.

Each level is a separate directory with index.html and assets, loaded inside an iframe with sandbox="allow-scripts". Do not add allow-same-origin, popups, forms or downloads. All code and media must be reviewed. Sandbox is a defense-in-depth boundary, not proof that arbitrary PRs are safe.

Manifest entry:
```json
{"id":"004","title":{"en":"New World","zh":"新世界"},"description":{"en":"Solve a puzzle","zh":"解开谜题"},"genre":"Puzzle","author":"GitHub username","country":"","path":"levels/004/index.html"}
```

The host appends `id` and a fresh per-launch `nonce` query parameter. On genuine success, call the shared script's `window.Atlas.complete()`. Include `<script src="../level-api.js"></script>` before your game script. It uses `parent.postMessage` with type `atlas.complete`, version 1, the level ID and launch nonce. The host accepts messages only from the active iframe, with opaque origin "null", the active manifest ID and nonce. Complete is idempotent.

These signals are browser-local progress events, not independently trusted proof of gameplay or anti-cheat. The host never grants remote privileges or transmits them to a server.

The shell owns global progress. Do not depend on localStorage in the sandbox or directly access parent DOM. Provide a restart or let the shell reload your level. Use locally bundled assets only, no network access. Include a restrictive Content-Security-Policy (see template), keyboard and touch controls, legible instructions and no external links inside the sandbox. Asset provenance goes in your level's credits.md.
