# LevelAtlas product brief / 产品需求

## Vision / 愿景
One browser, one adventure, one hundred worlds created by the community. Each level feels surprising yet fair. Players can finish a short session, return later, discover creators, and eventually experience a complete journey.

## V0.1 scope
- 100 slots, distinguish available from future levels; do not require completion of earlier prototypes to explore.
- Three playable and distinct levels, credits and instructions per level, restart, return to map.
- Desktop and touchscreen usability; local save; English and Chinese interface.
- No authentication, personal data collection, online leaderboard, ads or payments.
- Static deployment once GitHub Pages is enabled: use relative paths, no server runtime.
- All contributors' levels are reviewed and isolated; untrusted submissions do not run with access to the host origin or publishing credentials.

## Non-goals
Do not build all 100 levels in Sprint 0. No commercial marketplace, backend, public ranking or multiplayer yet. A browser-local win event is not anti-cheat proof.

## Definition of done
The prototype opens over HTTP without external dependencies. Three levels have meaningful gameplay and can be cleared and restarted. Map shows 3/100 built, counts completed and preserves valid saved progress across reloads. Source is original; docs explain adding a level and its license.
