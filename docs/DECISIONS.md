# DECISIONS — Лоскутия

## Game Concept & Design

- **Genre**: Roguelite + tile-based puzzle + score-attack with multiplicative scoring
- **Premise**: You are a Tailor of Lands, stitching the living world from land patches
- **Core loop**: 12 seasons (3 regions × 4 seasons) per run, ~30-40 minutes
- **Scoring**: Σ Harvest × (1 + Σ Harmony) — multiplicative score combining yield and harmony
- **Lives**: 3 Threads per run; lose one on failure, game over at 0

## Content Decisions

### Tiles (39 total, ≥ 36 required)
- Archetype distribution: Forest (6), Field (6), Water (5), Mountain (5), Village (5), Magic (5), Marsh (4), Neutral (3)
- Each biome has 3-6 tiles including "payoff" tiles that reward specific patterns
- Neutral tiles: Meadow (base yield), Bridge (connects water/field), Patch (replace existing tile)
- All tile effects are deterministic, read from `src/content/tiles.ts`

### Relics (24 total, ≥ 24 required)
- Common (6), Uncommon (8), Rare (10) by rarity
- Effects range from simple modifiers (`modifyHand`, `modifyPlaces`) to on-score hooks
- Key relics: Thimble (+1 hand), Calendar (+1 placement), Lens (villages repeat), Purse (+3 season end), Compass (move tile), Golden Needle (mystic harmony)

### Weather (8 types)
- Drought, Downpour, Fog, Frost, Bounty, Wind, Eclipse, Blight
- Each modifies scoring or hand size in meaningful ways
- Stored in `src/content/weather.ts`

### Bosses (3 types)
- Great Drought: Water = 0 yield, Mountains +1, Target ×1.3
- Locust Swarm: After each stitch, random forest/field returns to deck
- Dark Tide: Each season, edge cells flood in circle

### Events (≥ 6)
- 6 events with binary choices and trade-offs
- Stored in `src/content/events.ts`

### Legacies (6 starting kits)
- Farmer (free), Ranger (forest focus), Miner (mountain focus)
- Mystic, Trader, Marshkeeper unlockable with spools
- Each provides 16 starting tiles + description

### Economy (from `src/content/balance.ts`)
- Start: 16-tile deck, 5-hand, 4 placements/season, 3 threads, 4 coins
- Season targets: Region 1: 12→20→36→70, Region 2: 19→42→76→125, Region 3: 28→65→112→278
- Income: 3 base + up to 3 overpay + up to 3 interest + harvest bonus
- Shop prices: Tile 3, Relic 6/8/11, Cut 3, Upgrade 4, Hand expand 8

## Technical Decisions

### Stack
- Vite + TypeScript (strict) + Vitest + Playwright
- Engine: pure deterministic logic in `src/engine/`, no DOM dependency
- UI: SVG/DOM render, Web Animations API / CSS animations
- Minimal dependencies — Preact not used (native DOM suffices)

### Determinism
- mulberry32 PRNG in `src/engine/random.ts`
- `seed` + `list of actions` → deterministic outcome
- Used for bot AI, daily seed generation, tile/relief draws

### Saving
- localStorage-based with versioned schema and migrations
- `src/engine/storage.ts` handles save/load/claim/spools
- try/catch fallback: game runs without saving if storage unavailable
- Auto-save after every action

### Deployment
- Static `dist/` build with `base: './'`
- Target: GitHub Pages / Cloudflare Pages / Netlify
- No network requests after load — completely offline
- JS budget ≤ 1 MB gzip

### Debug modes
- `?seed=...` URL param for specific runs
- `?debug=1` enables: season jump, give items, autoplay bot, timer

## Balance & AI

### Bot performance (from simulator, 100 runs, seed 123)
- Random bot: 0% wins (target: < 2%) — acceptable, random play is poor
- Greedy bot: 29% wins (target: 20-35%) — within range
- Lookahead bot: 52% wins (target: 50-70%) — within range

### Target balance landmarks (assumption, calibrated via simulator)
- random-bot win rate: < 2%
- greedy-bot win rate: 20-35%
- lookahead-bot win rate: 50-70%

### Soft-lock prevention
- Minimum hand size of 3 tiles
- `B.minHand` enforced in draw function
- No tile is truly useless — even bog (-1 yield) gives +1 harmony
- Bridge and Patch provide placement flexibility

## Production Scope

### Minimum Viable Prototype (P0)
- Core 12-season run loop
- 39 tiles, 24 relics, 8 weather types, 3 bosses, 6 events
- 6 legacies (Farmer free, others unlockable)
- Shop, draft, market services
- Save/load system
- Mobile-adaptive UI
- Static deployment

### Post-MVP (P1-P2)
- Daily run mode with shared seed
- Endless mode after victory
- Full localization (RU/EN)
- Enhanced audio (WebAudio synth)
- Accessibility improvements
- Balance refinement via 5000-run simulations

### Full Game (6-month, 2-4 AI-assisted developers)
- M1-2: Core + 80+ tiles + 40+ relics
- M3: Meta-progress (Chronicles, spools, unlocks)
- M4: Art/audio pass, Steam wrapper (Tauri/Electron)
- M5: Closed playtests, localization, balance
- M6: Steam page, demo, release candidate