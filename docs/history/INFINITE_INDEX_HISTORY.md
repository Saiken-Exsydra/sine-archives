# The Infinite Index — Historical Phase Log (Phases I–X)

This archive preserves the Phase I–X audit measurements, visual study rounds, and approval ledger moved out of [INFINITE_INDEX.md](../../INFINITE_INDEX.md).

## Phase I baseline measurements

Phase I measurements from the pre-Nacre index on an AMD Ryzen 5 3600 workstation, Node 22.23.2 and bundled Chromium 148.0.7778.96. Values are medians of three runs. The long-gap count sums all three samples.

| Viewport | Local load (range) | 95th-percentile frame interval | Main-thread work per 3 s | Gaps over 33.4 ms |
| --- | ---: | ---: | ---: | ---: |
| Desktop 1440 × 900, density 1 | 371 ms (368–412) | 16.7 ms | 48.2 ms | 0 |
| Phone 390 × 844, density 2 | 396 ms (393–580) | 16.7 ms | 44.8 ms | 0 |

With the existing local preview running and the regression suite idle, run `node tools/measure-systems.mjs <label>` to capture desktop and phone observations under `test-results/infinite-index/<label>/`.

## Approval ledger

| Phase | Deliverable for the creative director | Status |
| --- | --- | --- |
| I · Workspace and audit | Current route, source boundaries, reproducible baseline and proposed technique | Approved by author |
| II · Composition | Two rounds of original interface studies with desktop and phone captures | Approved by author. Nacre selected |
| III · Procedural core | Nacre sphere, manuscript current, matched still, recordings and performance comparison | Approved by author |
| IV · Resting Index | Integrate bilingual, responsive, accessible destinations at the existing route | Approved by author |
| V · Redactory | Apocachynthion emblem and crescent reveal | Retained for the Academy handoff |
| VI · Divination | Fusion, manifestation and transitions among attention states | Deferred until the author supplies the Divination SVG |
| VII · Bloom | Inheritance, succession and all three interactions together | Deferred until the author supplies the Bloom SVG |
| VIII · Threshold | Crossings to existing destinations and immediate return, including the institutional handoff foundation | Deferred. Direct Redactory entry for now |
| IX · Performance | Built Index timing, repeated navigation and memory | Complete |
| X · Acceptance | Technical acceptance and Academy page handoff | Approved by author for the revised scope |

### Phase V — Apocachynthion emblem

The author selected the Academy emblem for the Redactory access point. Both entrances use the original silver master. The writing instrument and book remain visible. Hover, keyboard focus or touch press reveals the inverted crescent. The record link continues to open Redactory.

### Phase IV — Resting Index

The Grand Index Systems room, standalone entrance and local Nacre study share the same artwork, responsive layout and motion controller in `src/infinite-index/`. Built-route review at 1440 × 900 (EN) and 390 × 844 (PT-BR) recorded 95th-percentile animation callback intervals of 16.7 ms and 16.8 ms respectively.

### Phase III refinement — singularity and access paths

The author requested a single bright centre, intertwining orbital lines, moving access paths to all three Systems and a more developed cosmos. Approved before Phase IV. Draws two open filament ribbons, three measured access paths and a layered stellar field procedurally; 16.7 ms p95 callback interval at both 1440 × 900 and 390 × 844.

### Phase III · Nacre in motion

| Three-run medians | Phase I index | Matched Nacre still | Moving Nacre |
| --- | ---: | ---: | ---: |
| Desktop main-thread work per 3 s | 48.2 ms | 43.8 ms | 108.9 ms |
| Phone main-thread work per 3 s | 44.8 ms | 50.0 ms | 114.1 ms |
| Desktop p95 callback interval | 16.7 ms | 16.8 ms | 16.8 ms |
| Phone p95 callback interval | 16.7 ms | 16.7 ms | 16.7 ms |
| Desktop local load event | 371 ms | 196 ms | 173 ms |
| Phone local load event | 396 ms | 204 ms | 203 ms |

All twelve Phase III samples had zero callback gaps above 33.4 ms, and Chromium's LayerTree reported zero layer paint events in a settled three-second observation. Reproduce with `node tools/measure-systems.mjs phase-iii-live nacre` and `node tools/measure-systems.mjs phase-iii-still nacre-still`.

### Phase II · Composition studies

Two rounds of local procedural studies live under `studies/infinite-index/` (decoupled from the production `src/infinite-index/` bundle):
- Round 1: `fold` (The Pearl Fold), `leaves` (Suspended Folios), `tide` (The Woven Tide).
- Round 2: `engraving` (The Living Engraving), `nacre` (Nacre — selected), `section` (The Open Section).

The earlier cancelled Pearl Spectrum Phase V is unrelated to Infinite Index Phase V.
