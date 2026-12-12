# The Infinite Index

The Infinite Index serves the Grand Index Systems room and the direct Systems entrance. Redactory opens the Apocachynthion Threshold. Bloom opens its own entrance. The Archive and Divination retain their work-in-progress pages.

Quick links: [Acceptance and performance record](#final-acceptance-and-academy-entrance) · [Motion and replay instructions](MOTION_ARCHITECTURE.md#nacre--resting-systems-entrance) · [Website development and review](README.md#run-locally) · [Historical Phase I–X ledger](docs/history/INFINITE_INDEX_HISTORY.md).

Use the Imperial Obsidian design philosophy, the Pearl Spectrum precedents, and the governing Archive sources when extending the Index; preserve keyboard focus, bilingual labels, reduced motion, and rendering cleanup.

## Final acceptance and Academy entrance

An engraved scale surrounds the fixed singularity. Light travels along the three curves in both directions across the composition. The Academy and Bloom emblems retain their shared transitions. Divination uses the Church’s Tenfold Firmament master through the publication pipeline.

Hover or focus Redactory to reveal the Academy crescent in a soft silver glow. Divination brings two rings together. Bloom unfolds one repeated petal around the inherited form. The sky and the central plane move independently of the pointer.

### Motion check for the inclined ring

Run `node tools/measure-systems.mjs firmament nacre` against the live local study. Three samples of three seconds each in headless Chromium gave these results. The hidden clock check measures 600 ms of simulated tab inactivity.

| Profile | Median p95 frame interval | Gaps above 33.4 ms | Hidden clock advance |
| --- | ---: | ---: | ---: |
| Desktop, 1440 × 900 | 16.8 ms | 4 of 528 | 0 ms |
| Emulated phone, 390 × 844, DPR 2 | 16.7 ms | 0 of 543 | 0 ms |

### Performance review of the previous ribbon composition

Tested the production build in headless Chromium with locally fulfilled requests. Each profile ran three five-second samples in the moving Systems room, followed by ten visits to Redactory and returns via browser Back after a warm-up trip. DOM counts below are for the returned page. Heap was sampled after forced garbage collection.

| Profile | Local load event | Median p95 frame interval | Gaps above 33.4 ms | DOM elements before / after | JS heap before / after |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop, 1440 × 900 | 107 ms | 16.7 ms | 0 of 903 | 720 / 720 | 5.36 / 6.32 MiB |
| Emulated phone, 390 × 844, DPR 2 | 89 ms | 16.7 ms | 0 of 903 | 721 / 721 | 5.26 / 6.11 MiB |

A separate forty-round-trip desktop run kept 720 live DOM elements. Collected JS heap rose from 5.45 to 6.75 MiB, with 0.07 MiB of growth over the last eight trips. The crescent returned to zero opacity after repeated pointer input. Development studies remain isolated under `studies/infinite-index/`.

## Working environment

Develop and commit in the website checkout on `main`. Review Systems at `http://localhost:5174/?lang=en#/systems`. Use `lang=pt-br` for Portuguese and reserve `/__review/` for staged character editions.

Run `npm run verify` for the build and unit checks, and `npm test` for headless Chromium regressions. Run `node tools/measure-systems.mjs <label>` against a live preview when benchmarking Systems changes. Follow the [publishing workflow](AGENTS.md#publishing) before pushing to `origin/main`.

## Navigation and reading records

The Grand Index exhibition in `src/grand-index/SystemsShowcase.tsx` offers the Systems entrance and three destinations. `src/infinite-index/atlas.tsx` presents the Nacre Infinite Index. The lazy-loaded `src/Systems.tsx` presents the Divination, Bloom, and Anchor reading records.

Preserve `#/systems/archive`, `#/systems/redactory`, `#/systems/divination/threshold`, `#/systems/divination`, `#/systems/bloom`, and `#/systems/redactory/anchor`, including direct visits, Back, breadcrumb returns, the unavailable-path message and focus on arrival. `src/navigation.ts` parses these routes. `src/content.ts` reads six checked-in Markdown editions, including the Anchor extract. `src/site.tsx` owns shared locale and header controls.

The reading pages keep their illustrated links across layout changes. GSAP Flip measures those elements. Keep reading routes and focus behavior independent of the Index artwork.

## Sources and public interpretation

Use the configured private Archive for governing material: **Codices / Cosmology & Foundational Systems**, **Codices / Magic & Applied Systems** (Architecture Map, Interface Doctrine, Redactory, Divination, Bloom, Resonance, Shores), **Codices / Institutions & Organizations** (Apocachynthion Codex), and `CANON_AUTHORING_STANDARD.md`.

| Governing idea | Visual interpretation |
| --- | --- |
| Archive as informational possibility | An open field continues beyond the central figure; the visible geometry is a finite study, never a gravitational hub supplying three streams of power. |
| Redactory selects and stabilizes a permissible configuration | One path among alternatives becomes precise and holds its alignment; institutional marks belong to the crossing. |
| Divination expresses a domain through fragment–vessel fusion | Two independently legible forms come into register and yield a third visible pattern in their overlap. |
| Bloom expresses Elemental inheritance through a Flower and preserves succession | A recognizable form carries through successive expressions with a fine local relation revealing continuity. |

Keep private origins and endpoint relationships out of public copy, accessible descriptions, and client assets. Existing corporate marks live in `src/art/`; follow [ASSET_PIPELINE.md](ASSET_PIPELINE.md) for new publication symbols or illustrations.

## Rendering guidelines

- React owns route, locale, and the currently attended destination; keep frame time, interpolation, and pointer position outside React state updates.
- Reuse the global `MotionProvider` and 180 / 300 / 650 ms tokens for feedback, selection, and settling.
- Pause ambient clocks offscreen and in hidden tabs, settle immediately for reduced motion, and release frames, observers, and listeners on exit.
- Keep a static drawing and all navigable links functional if optional rendering fails.
