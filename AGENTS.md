## Architecture

- The game is built on three.js with the `3d-game` skill. Before any change to the game, its rendering or its performance, small fixes included, read that skill when it is in your skill list. Why: flicker, freezes and lag in a three.js scene have causes that the obvious fix misses.
- One game-state system: `src/game/engine` (pure TypeScript: nav graph, sim, missions, zustand store, save/restore, `tick`). Scene, HUD, 2D fallback and the command deck only read it or call its actions. Why: competing state systems caused broken progression.
- Per-frame values live in `runtime` and `controls/camera.ts`, never in React state. Why: no re-render per frame.
- three.js is imported only under `src/game/world`, `controls/Controls.tsx` and `xr`; `/operation` is `ssr: false` and lazy. Why: the home page must not load 3D.
- All profile content comes from `src/data/profile.ts` and `src/data/profile-image.ts`. Why: one place to keep facts accurate.
- Game UI sits under `.game-root`, which re-maps the semantic colour tokens to the tactical palette. Why: the game keeps its own colours in both site themes.
- `/studio` (photo preview tool) renders only on preview hosts via `src/lib/preview-host.ts`; it stores a local preview, not a published upload. Why: no upload controls for public visitors without sign-in.
