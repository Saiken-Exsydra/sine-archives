# The Infinite Index

The Infinite Index serves the Grand Index Systems room and the direct Systems entrance. Redactory opens the Apocachynthion Threshold. Divination opens the Tenfold Firmament emblem and the guide to divine fusion. Bloom opens its own entrance. The Archive opens a point of light that unfolds into a map of the cosmology. The Shores opens an interactive coastline and a bilingual guide to the margin, the crossing and the three paths.

[Eroding Folio](#eroding-folio) · [Motion and replay](MOTION_ARCHITECTURE.md#eroding-folio) · [Website development and review](../README.md#run-locally) · [Historical Phase I–X ledger](history/INFINITE_INDEX_HISTORY.md)

Use the Imperial Obsidian design philosophy, the Pearl Spectrum precedents, and the governing Archive sources when extending the Index. Preserve keyboard focus, bilingual labels, reduced motion, and rendering cleanup.

## Historical Nacre acceptance and Academy entrance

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

Develop and commit in the website checkout on `main`. Review Systems at `http://localhost:5174/?lang=en#/systems`. Use `lang=pt-br` for Portuguese.

Run `npm run verify` for the build and unit checks, and `npm test` for headless Chromium regressions. Run `node tools/measure-systems.mjs <label>` against a live preview when benchmarking Systems changes. Follow the [publishing workflow](../AGENTS.md#publishing) before pushing to `origin/main`.

## Eroding Folio

The [Infinite Index](http://localhost:5174/?lang=en#/systems) and the Systems room of the Grand Index share [ErodingFolioIndex](../src/eroding-folio/ErodingFolioIndex.tsx). The Archive occupies the spine beside the sheet, or above it on narrow screens. Three illustrated links lead to the disciplines. The text at the torn edge opens [The Shores](http://localhost:5174/?lang=en#/systems/shores).

The standalone Index owns its masthead, breadcrumb and heading. The embedded version uses the Grand Index controls and a level-two heading. Both support keyboard navigation and reduced motion. The original Nacre entrance remains available as a [development study](http://localhost:5174/studies/infinite-index/?study=nacre).

Selecting any of the five links sets the Systems room of the Grand Index (`#archive-index`) as the return destination from either entrance. Browser Back also restores focus to the selected link and remembers whether motion was paused. The standalone `#/systems` route remains available for direct visits.

The table records the links and artwork used by the live Index. Resolve the approved IDs through `src/images/publication.tsx`. The filenames in `public/media/` come from `src/images/manifest.json` and may change when artwork is updated.

| Destination | Index link | Current artwork |
| --- | --- | --- |
| The Archive | `#/systems/archive` | Inline spine mark and layered CSS planes lead to the singularity, its engraved dial and six illustrated entries. |
| Redactory | `#/systems/redactory` | `apocachynthion-emblem` · `public/media/apocachynthion-emblem-1024-3bc0d8b65149fa5e.svg` |
| Divination | `#/systems/divination/threshold` | `church-emblem` · `public/media/church-emblem-1254-3e073542e248f8cf.svg` |
| Bloom | `#/systems/bloom` | `bloom-emblem` · `public/media/bloom-emblem-1024-9e74dfabe658755b.svg` |
| The Shores | `#/systems/shores` | Inline SVG tide, sand and diagrams in [the guide](../src/shores/Shores.tsx). |

Keep the Shores logo private. Adding artwork requires separate [approval](ASSET_PIPELINE.md). The [Shores lesson](http://localhost:5174/?lang=en#/systems/redactory?section=dive&lesson=shores) remains part of the Academy. The guide has its own links at `#/systems/shores/margin`, `#/systems/shores/crossing` and `#/systems/shores/paths`. Both the header and footer return to the Systems room of the Grand Index.

When the guide is preloaded, [Saltfall](../src/shores/shoresPassage.ts) dissolves the three emblems into grains that fall onto the foam. The Grand Index links gather them back into the plates. Browser Back reverses the same motion, even halfway through the fall. [Coast](../src/shores/Coast.tsx) draws the beach from [seeded paths](../src/shores/tide.ts) and moves the finished layers. Pause tide, a hidden tab or scrolling past the scene suspends the motion. Reduced motion shows the settled coast immediately. [Shores browser checks](../tests/shores.spec.ts)

## The Archive

The point at [the entrance](http://localhost:5174/?lang=en#/systems/archive) unfolds into [a map](http://localhost:5174/?lang=en#/systems/archive/map). The point is a reading control. The Archive has no physical centre or edge. **Back** returns to the Grand Index. **Search** at the lower left of the expanded map searches all six readings. Each reading at `#/systems/archive/read/<topic>` links to two others. Escape returns to the corresponding map link and a second Escape folds the map. Both locales read their corresponding edition from [cosmology.ts](../src/infinite-index/cosmology.ts).

The [star field](../src/infinite-index/starField.ts) draws the filaments once per size and moves dust on a separate canvas. Opening a dialog, pausing, hiding the tab or leaving the viewport stops the dust. Reduced motion keeps a still field. The point, map, search and readings work without either canvas.

## Navigation and reading records

The [Systems showcase](../src/grand-index/SystemsShowcase.tsx) embeds the same five links as the standalone Index. Each discipline loads its own reading room. [Divination](../src/divination/Divination.tsx) keeps the vessel, constellations and Covenant on one scroll surface. The lazy-loaded `src/systems/SystemsFallback.tsx` presents the Anchor record and unavailable routes.

Preserve `#/systems/shores`, `#/systems/archive`, `#/systems/redactory`, `#/systems/divination/threshold`, `#/systems/divination`, `#/systems/bloom`, and `#/systems/redactory/anchor`, including direct visits, Back, breadcrumb returns, the unavailable-path message and focus on arrival. `src/navigation.ts` parses these routes. `src/content.ts` reads six checked-in Markdown editions, including the Anchor extract. `src/site.tsx` owns shared locale and header controls.

The reading pages keep their illustrated links across layout changes. GSAP Flip measures those elements. Keep reading routes and focus behavior independent of the Index artwork.

## Sources and public interpretation

Use the configured private Archive for governing material: **Codices / Cosmology & Foundational Systems**, **Codices / Magic & Applied Systems** (Architecture Map, Interface Doctrine, Redactory, Divination, Bloom, Resonance, Shores), **Codices / Institutions & Organizations** (Apocachynthion Codex), and `CANON_AUTHORING_STANDARD.md`.

| Governing idea | Visual interpretation |
| --- | --- |
| Archive as informational possibility | The layered planes continue behind the sheet. The spine reveals their depth. |
| Redactory selects and stabilizes a permissible configuration | An engraved depth scale frames the Academy emblem. |
| Divination expresses a domain through fragment–vessel fusion | Two sets of refractive arcs frame the Church emblem. |
| Bloom expresses Elemental inheritance through a Flower and preserves succession | Paired leafy stems frame the emblem. A curved filament runs from Flower · Rootline to the shore on hover or keyboard focus. |

Keep private origins and endpoint relationships out of public copy, accessible descriptions, and client assets. Existing corporate marks live in `src/art/`; follow [ASSET_PIPELINE.md](ASSET_PIPELINE.md) for new publication symbols or illustrations.

## Rendering guidelines

- React owns route, locale, and the currently attended destination; keep frame time, interpolation, and pointer position outside React state updates.
- Reuse the global `MotionProvider` and 180 / 300 / 650 ms tokens for feedback, selection, and settling.
- Pause ambient clocks offscreen and in hidden tabs, settle immediately for reduced motion, and release frames, observers, and listeners on exit.
- Keep a static drawing and all navigable links functional if optional rendering fails.
