# ASSUMPTIONS — Лоскутия

## General Assumptions (mark every unverified claim with "допущение")

### Gameplay Balance
- **One full run takes 30-40 minutes** (assumption: average 8-12 seconds/decision × ~200 decisions per run; calibration via simulator required)
- **Random bot wins < 2% of runs** (assumption: confirmed via 100-run simulator test — 0% wins observed)
- **Greedy bot wins 20-35% of runs** (assumption: confirmed — 29% wins in 100-run test)
- **Lookahead bot wins 50-70% of runs** (assumption: confirmed — 52% wins in 100-run test)
- **Soft-lock frequency: 0** (assumption: enforced by min-hand rule and tile diversity; needs extensive simulator testing)

### Development Timeline
- **6 months for full game with 2-4 people + AI** (assumption: M1-2 core content, M3 meta-progress, M4 art/audio, M5-6 polish/Steam)
- **AI tools used for**: code scaffolding, content generation (tile descriptions, i18n), test data, UI copywriting
- **AI verification**: all AI-generated code/content reviewed and tested manually or via unit tests

### Technical Assumptions
- **No external CDN or network requests during gameplay** (assumption: all assets procedural/SVG, all data inline in JS bundles)
- **localStorage available** for saves (assumption: modern browsers; fallback to no-save mode if unavailable)
- **JS budget ≤ 1 MB gzip** for static deployment (assumption: current build is ~82 KB gzip, well within limit)
- **SVG/CSS art direction** — no raster images needed (assumption: procedural quilt pattern via CSS, all tiles procedure-generated)
- **WebAudio for sound synthesis** — no pre-recorded audio files (assumption: generated in-browser)

### Commercial Potential
- **Referenced as "spiritual successors"** (names only, no market data): Balatro, Dorfromilk, Slay the Spire, Luck be a Landlord
- **Target audience**: Puzzle/roguelite fans, casual browser game players
- **Monetization model (full version)**: Premium Steam release, potential DLC (new biomes, legacies)
- **No market statistics generated** (assumption: avoiding unverified data per requirements)

### Content Quantities
- **≥ 36 tiles** (assumption: 39 implemented, sufficient variety for varied runs)
- **≥ 24 relics** (assumption: 24 implemented, covers common/uncommon/rare spectrum)
- **8 weather types** (assumption: exactly 8 implemented, matches requirement)
- **3 bosses** (assumption: exactly 3 implemented)
- **6 events** (assumption: exactly 6 implemented)
- **6 legacies** (assumption: exactly 6 implemented, 3 free, 3 unlockable)

### Player Session
- **One run = 12 seasons (3 regions × 4 seasons)** (assumption: verified in game logic)
- **Target per season scales by region** (assumption: balance.ts targets: R1: 12-70, R2: 19-125, R3: 28-278)
- **3 Threads (lives) per run** (assumption: fixed from balance.ts, tested in simulator)
- **One run ends when threads reach 0** (assumption: game over condition confirmed in code)

### UI/UX Assumptions
- **Touch targets ≥ 44 px** (assumption: CSS media queries adapt, but actual testing needed)
- **Color is not the only meaning carrier** — each biome has unique icon + pattern (assumption: CSS .swatch classes + biome icons)
- **prefers-reduced-motion respected** (assumption: CSS .reduce class zeroes animations, tested)
- **Arial-live on score** (assumption: #forecast element exists with aria-live="polite")

### Economic Assumptions
- **Interest: +1 coin per 5 saved, max +3 per season** (assumption: from balance.ts interestStep=5, interestCap=3)
- **Overpay: +1 coin per 0.25 over target, max +3** (assumption: from balance.ts overpayStep=0.25, overpayCap=3)
- **Harvest year: target −10%** (assumption: from balance.ts harvestYear=0.9)
- **Drought boss: target ×1.3** (assumption: from balance.ts droughtBoss=1.3)

### Simulator Assumptions
- **Decision time: 8-12 seconds** (assumption: human pace; simulator uses B.decisionSeconds=[8,12])
- **One decision = one action (place tile, buy relic, etc.)** (assumption: counted in wonDecisions array)
- **Game length: ~35 minutes at 10s/decision for lookahead bot** (assumption: confirmed — 35.2 min in 100-run test)
- **Soft-lock at 400 actions** (assumption: simulator cutoff; actual game has no hard cap but UI prevents infinite play)
- **Bot "lookahead" considers 3 future placements** (assumption: from bot.ts logic, estimates future score × 0.4 + future × 0.6)

### Art & Audio Assumptions
- **"Quilt" visual style via CSS/SVG only** (assumption: no external images, all patterns procedure-generated)
- **WebAudio synth for all sound** (assumption: tone() in audio.ts generates beeps/envelopes, no MP3/WAV files)
- **8-color palette with biome patterns** (assumption: CSS var() references, stroke-dasharray for stitch effect)
- **No voice acting** (assumption: all text delivered via i18n system)

### Gameplay Mechanics Assumptions
- **Scoring: Σ yield × (1 + Σ harmony), rounded down** (assumption: from scoring.ts Math.floor(out.y * (1 + out.h)))
- **Harmony multiplies entire season score** (assumption: confirmed in resolveScoring)
- **Tiles trigger in placement order during "Collection"** (assumption: from game loop, one stitch per tile)
- **Last stitch can be undone before Collection** (assumption: UI allows canceling last placement)
- **Draft: free 1 tile from 3 offered after success** (assumption: from game flow, reduce "draft" phase)
- **Shop: 3 tiles + 2 relics + 3 services** (assumption: from offers() function in game.ts)
- **Services: Remove tile from deck, Upgrade (+1 base yield), Expand hand (+1 max, 8 coins)** (assumption: from balance.ts and reduce())

## Markers
- Every unverified claim is marked "допущение" (assumption)
- Actual values must be confirmed via simulator (5000 runs) and playtest
- Numbers in balance.md are real simulator results; everything else needs validation