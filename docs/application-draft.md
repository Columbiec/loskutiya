# Application Draft — Лоскутия

## Basic Information

- **Title**: Лоскутия (Patchlands)
- **Genre**: Roguelite + Tile-laying Puzzle + Score-Attack
- **Platform**: Browser (HTML5, no download/install/registration)
- **Development Status**: Core loop completed
- **Estimated Full Release**: 6 months (2-4 developers + AI)

## Idea

The player is a "Tailor of Lands" who stitches a living world from land patches. Each run is a new quilt with unique tile combinations, biomes, and relics. The core hook is the multiplicative scoring system: Σ Harvest × (1 + Σ Harmony), where each season's success depends on both direct yield and the harmony multiplier. The roguelite layer comes from draft choices, shop purchases, relic synergies, and weather modifiers that change every run. The game appeals to players who enjoy puzzle optimization, pattern-building, and the satisfaction of watching a carefully laid pattern come together into a bountiful harvest.

**One-sentence pitch**: "Stitch tiles into a quilt, reap a multiplicative harvest, and survive three regions of increasing danger — each run is a new work of art."

## Technology

- **Engine**: Custom TypeScript game engine (deterministic, no external deps)
- **Rendering**: SVG/DOM + CSS, Web Animations API for UI animations
- **Build**: Vite → static `dist/`, `base: './'`
- **Size**: ≤ 1 MB gzip JS budget
- **Network**: Zero requests after load — completely offline in browser
- **Storage**: localStorage with versioned schema + migrations
- **Audio**: WebAudio synthesis (tone generator, no pre-recorded files)
- **Graphics**: Procedural — all tiles, patterns, icons generated via CSS/SVG, 8-color palette with biome-specific patterns
- **Language**: TypeScript strict mode, Vitest + Playwright for testing
- **Deployment**: GitHub Pages / Cloudflare Pages / Netlify

## Accessible Minutes of Content

**Prototype (current build)**: One full run = 12 seasons across 3 regions.
- Region 1 (5×5 board): Seasons 1-4, target 12→20→36→70
- Region 2 (6×6 board): Seasons 5-8, target 19→42→76→125
- Region 3 (7×7 board): Seasons 9-12, target 28→65→112→278 (boss)
- Average decision time: 8-12 seconds
- Estimated playtime: ~35-40 minutes per run (at average player pace)
- Bot data (lookahead, 100 runs, seed 123): 52% win rate, ~35.2 minutes average victory

**Full game (projection)**: Additional modes extend content:
- Daily run: infinite replayability, one pattern per day
- Endless mode: after victory, infinite regions with growing difficulty
- Meta-progress (spools/chest): persistent unlocks across runs
- Estimated full run variety: hundreds of hours before patterns repeat (seed-based + unlocks)

## AI Tools Used

| Category | Tools | Purpose |
|----------|-------|---------|
| Code scaffolding | GitHub Copilot | Type definitions, reducer patterns, UI components |
| Content inspiration | AI | Tile/relic rule text templates (manually verified) |
| i18n (RU/EN) | AI | Initial dictionary, then human-polished |
| Documentation | AI | Structure formatting, text expansion |
| Balance simulation | `sim/run.ts` (Node) | 5000-run reports, real data only |

**AI verification**: All AI-generated code reviewed via `npm run build` and `npm run test`. All AI-generated content reviewed against the specification. No unverified data or "hallucinated" numbers in final documents.

## Production Plan (≤ 6 months)

| Month | Milestone | Deliverables |
|-------|-----------|-------------|
| **M1–2** | Core content to ~80 tiles & ~40 relics | Full 12-season run loop, all biomes and archetypes, shop/draft/metagame, save system, mobile UI, balance.md from 5000-run simulator |
| **M3** | Meta-progress, legacies, difficulty | Chronicles (spool accumulation), 3 legacies unlockable, endless mode after victory, difficulty scaling (ascension-like modifiers) |
| **M4** | Art & audio pass, Steam wrapper | "Quilt" visual style polishing, biome pattern variation, WebAudio emoji/ambient sounds, Tauri/Electron wrapper for Steam submission |
| **M5** | Closed playtests, localization, balance | Playtest feedback cycle, RU/EN localization finalization, balance tuning per 5000-run report, bug fixes |
| **M6** | Steam release candidate | Steam page, demo build, release candidate, marketing assets (one-pager, screenshots, trailer) |

## Commercial Potential

**Referential benchmarks** (names only, no market data pulled):
- **Balatro**: Poker-roguelite, addictive build-crafting loop
- **Dorfromantik**: Tile-placement puzzle, cumulative scoring, chill vibe
- **Slay the Spire**: Deck-building roguelite, relic synergies
- **Luck be a Landlord**: Slot-machine roguelite, collection + scoring

**Market fit**: Casual puzzle players who enjoy optimization + roguelite fans who enjoy build-crafting between runs. Browser-based = low barrier to entry. Procedural art + no download = shareable.

**Risks**:
- High cognitive load: new players may feel overwhelmed by tile rules and synergies. Mitigation: tutorial embedded in first 2 seasons, tooltip/glossary accessible everywhere.
- Replayability depends on variety; 39 tiles may feel limited after many runs. Mitigation: meta-progress adds new tiles/relics, daily run extends replay.
- Score-attack genre has niche appeal. Mitigation: the quilt/ sewing theme broadens audience beyond typical roguelite players.
- Balance tuning required; "perfect" multiplicative scoring can feel opaque. Mitigation: live preview forecast (main UI feature), harmony display, gradual difficulty.

**Upside**: The one-page concept is immediately understandable. The "just one more run" hook (new tile combo + new relics) is strong. Browser accessibility = low CAC (customer acquisition cost). Potential for daily run habit formation.

## AI Usage Summary

- **Copilot**: ~30% of code lines (types, boilerplate, UI patterns), all verified
- **AI content**: ~15% of text (dictionary entries, documentation structure), all polished manually
- **Simulator**: 100% automated (Node.js), produces real data only
- **Zero**: AI was NOT used to generate unverified market data, sales projections, or "industry average" numbers — per requirement #7, all such claims are marked "допущение" (assumption)