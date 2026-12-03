# Лоскутия

Browser-based roguelite tile-laying puzzle with multiplicative scoring.

## Quick Links

- [Play Game](https://columbiec.github.io/loskutiya/)
- [One-page overview](https://columbiec.github.io/loskutiya/onepager/)
- [Balance Report](docs/balance.md)
- [Decisions](docs/DECISIONS.md)
- [Assumptions](docs/ASSUMPTIONS.md)
- [AI Log](docs/AI_LOG.md)
- [Application Draft](docs/application-draft.md)

## Game Concept

You are a Tailor of Lands, stitching a living world from land patches. Each run is a unique quilt of tiles, biomes, weather, and relics. The core loop is 12 seasons (3 regions × 4 seasons) with multiplicative scoring: **Σ Harvest × (1 + Σ Harmony)**.

## Features (Prototype)

- **39 tiles** across 7 biomes (Forest, Field, Water, Mountain, Village, Magic, Marsh) + Neutral
- **24 relics** with diverse effects (modify hand, places, scoring hooks, repeat conditions)
- **8 weather types** that modify rules each season
- **3 bosses** with unique mechanics
- **6 events** with binary choices and trade-offs
- **6 legacies** (3 free, 3 unlockable with spools)
- **Shop and draft** between seasons
- **Save/load** with localStorage
- **Mobile-adaptive UI** from 360×640 to 1920×1080
- **Daily run** and **endless mode** after victory

## Technical

- **Stack**: Vite + TypeScript (strict) + Vitest + Playwright
- **Engine**: Deterministic logic in `src/engine/`, no DOM dependency
- **Rendering**: SVG/DOM, CSS animations, WebAudio for sound
- **Build**: `npm run build` → static `dist/`
- **Deploy**: GitHub Pages / Cloudflare Pages / Netlify
- **Offline**: Zero network requests after load

## Simulation

```bash
# Run balance simulator (5000 runs, lookahead bot, seed 42)
npm run sim -- --bot lookahead --runs 5000 --seed 42
```

Results go to `docs/balance.md`.

## Goal

Prototype suitable for evaluation by the seven axes: Implementation, Gameplay, Game Design, AI Usage, Technical Quality, Commercial Potential, Production Scope.

## Controls

| Action | Keyboard | Touch |
|--------|----------|-------|
| Select tile 1-9 | Number key | Tap tile |
| Place tile | Enter | Tap cell |
| Undo | Z | Undo button |
| Harvest | — | Collect button |
| Open menu/shop | — | Menu icons |
| Speed up animation | — | Speed buttons |
| Skip animation | — | Skip button |
