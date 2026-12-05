# The Infinite Index

**Current checkpoint.** The author approved Phase X on 2026-12-01 for the revised scope. The normal Grand Index Systems room and the direct Systems entrance both use the approved Infinite Index. The next development task is the Apocachynthion / Redactory page.

## Final acceptance and next page

The Academy master emblem is the Redactory access point in the Grand Index. Its activation opens the current Redactory record directly. Scope for the next development phase is the Apocachynthion / Redactory page, with an academic visual character, silver details and charcoal-black surfaces. The author is still developing the page concept. A dedicated entry animation is deferred. Divination and Bloom retain their current illustrations and links until the author supplies their SVG masters.

### Performance review

Tested the production build in headless Chromium with locally fulfilled requests. Each profile ran three five-second samples in the moving Systems room, followed by ten visits to Redactory and returns via browser Back after a warm-up trip. DOM counts below are for the returned page. Heap was sampled after forced garbage collection.

| Profile | Local load event | Median p95 frame interval | Gaps above 33.4 ms | DOM elements before / after | JS heap before / after |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop, 1440 × 900 | 107 ms | 16.7 ms | 0 of 903 | 720 / 720 | 5.36 / 6.32 MiB |
| Emulated phone, 390 × 844, DPR 2 | 89 ms | 16.7 ms | 0 of 903 | 721 / 721 | 5.26 / 6.11 MiB |

A separate forty-round-trip desktop run kept 720 live DOM elements. Collected JS heap rose from 5.45 to 6.75 MiB, with 0.07 MiB of growth over the last eight trips. This finite sample does not establish a long-run memory ceiling. The load event measures local document loading. Network delivery, physical-device GPU performance and battery consumption were outside this run. The crescent returned to zero opacity after repeated pointer input. The production distribution contains the application entry and its assets. Development studies and recordings remain local references.

## Working environment

**Creative direction clarified by the author.** The Infinite Index is an original work for React. Use the author's brief, governing Archive sources and the four React Pearl Spectrum precedents for composition and interaction. The Astro checkout supplies historical context for the technical audit only. Its panels, layouts, assets and animation sequences are outside the design brief.

Build in the React checkout on `experiment/react-systems` (audit revision `9acbd5f`). The existing Vite preview at `http://localhost:5174/?lang=en#/systems` identifies this checkout. Change the query to `lang=pt-br` for Portuguese. Use this server for isolated visual studies after approval. Reserve `/__review/` for staged character editions. The production reference is the Astro site on `main`. The README's Git command retrieved the committed Systems page from local main at `a6746af` while the sibling worktree was on another branch. That page includes localized system panels, examination links and addendums. Remote deployment parity was not tested.

Use the installed Node 22 environment, Vite, TypeScript, React 19, Motion and bundled headless Chromium. Test the local connection with `npm run test:live`. Run `npm run build` then `npm test` for the production bundle. Playwright intercepts requests to read the built files without a second server. Commits here require the branch prefix `[CF-Pages-Skip]`. Publication and canonical authoring are separate decisions.

## What the replacement must preserve

The Grand Index exhibition in `src/grand-index/SystemsShowcase.tsx` already offers a Systems entrance and three direct record links. The lazy-loaded `src/Systems.tsx` owns several views. Only its index at `#/systems` is the intended replacement surface. The current desktop index pairs a display headline with three tall illustrated links. On the phone the three narrow links stay side by side below the headline. All three names are visible at rest in both captures.

Preserve `#/systems/redactory`, `#/systems/divination`, `#/systems/bloom`, and `#/systems/redactory/anchor`, including direct visits, Back, breadcrumb returns, the unavailable-path message and focus on arrival. `src/navigation.ts` parses these routes. `src/content.ts` reads six checked-in Markdown editions, including the Anchor extract. `src/site.tsx` owns shared locale and header controls. The Grand Index exhibition, landing, character reader and existing Astro implementation are outside the redesign.

The current index and readers share persistent illustrated links, and GSAP Flip measures those elements across layout changes. When separating the index in Phase IV, keep the reader's route and focus behavior independent of the sculpture mounting or settling. Existing Systems tests assert portal-specific layout as well as navigation. Update the layout assertions for the new index while preserving the behavioral coverage and reader checks.

## Sources and public interpretation

The configured private Archive is the sibling checkout's **The Archive** directory. Reviewed the active Archive Codex under **Codices / Cosmology & Foundational Systems**. Under **Codices / Magic & Applied Systems**, consulted the Magic-System Architecture Map, Interface Doctrine, Redactory, Divination, Bloom, Resonance and Shores codices. Also consulted the Apocachynthion Codex under **Codices / Institutions & Organizations** and the root Canon Authoring Standard. The architecture map resolves which codex governs a mechanism. Institutional descriptions have their own knowledge boundaries. Resonance and Shores inform the interpretation privately.

| Governing idea | Proposed visual interpretation, pending artistic approval |
| --- | --- |
| Archive as informational possibility | An open field continues beyond the central figure. The visible geometry is a finite study of that field. Avoid a gravitational center or a hub supplying three streams of power. |
| Redactory selects and stabilizes a permissible configuration | Allow one path among alternatives to become precise and hold its alignment. Reserve institutional marks for the eventual crossing. |
| Divination expresses a domain through fragment–vessel fusion | Let two independently legible forms come into register and yield a third visible pattern in their overlap. |
| Bloom expresses Elemental inheritance through a Flower and preserves succession | Carry a recognizable form through successive expressions. Let a fine local relation reveal continuity. Keep the lineage legible even when many finer details unfold. |

These are direction-setting metaphors. Keep private origins and endpoint relationships out of public copy, accessible descriptions and client assets. Future extracts should be checked against the passage in the designated Drive source folder and the governing Archive source. Existing corporate marks are available in `src/art/`. Follow the asset pipeline for new publication symbols or illustrations.

## Rendering recommendation

Start visual research with procedural **SVG** for the still sculpture, **CSS** for the obsidian field, and **HTML links** for destinations. A few grouped vector paths can describe intricate linework at any screen size. Transforms and opacity can reveal depth without rebuilding the drawing. Avoid making every thread an independently animated element. The four Pearl Spectrum precedents place light in examination edges, Registry bevels, dossier seams and Grand Index lettering. The last is the closest precedent for destination labels. Render a readable resting name and retain an independent focus outline.

If an approved composition requires many filaments to change shape independently, compare the same geometry in one bounded **Canvas 2D** layer. Keep the surrounding field mostly static. Cache paths and neighbor relationships, batch strokes by optical treatment, and compute layout on resize. First test a 30-draws-per-second ambient cadence, capped pixel density and a total backing-pixel budget. Reduce secondary filaments before sacrificing the defining silhouette. These are trial settings. Choose limits from screenshots and measured cost.

React should own route, locale and the currently attended destination. Keep frame time, interpolation and pointer position outside React updates. Use the existing Motion provider and 180/300/650 ms tokens for feedback, selection and settling. One interruptible controller can move from the current visible state to the next target. Pause work offscreen and in hidden tabs, settle immediately for reduced motion, and release frames, observers and listeners on exit. A static drawing and the same three navigable links should work when optional rendering fails. No new rendering dependency is needed for this investigation.

### What earlier renderers teach us

* The React landing draws a single WebGL crest for 3.5 seconds, with a CSS fallback, a 1.25 pixel-density limit and an approximately 786,432-pixel budget. Its visibility, fallback and cleanup patterns transfer. Its short-lived workload gives little evidence about sustained idle cost.
* The sibling Astro `components/systems/ArchiveSphere.astro` already caps drawing at 30 Hz and pixel density at 1.2, and observes visibility. Each draw still constructs radial gradients, searches candidate particle pairs and draws many additive strokes. Those are credible costs for a denser successor. No historical trace established which caused the reported slowdown.
* The sibling `scripts/observatory/archive-field.ts` seeds 90–210 points, prepares neighbor links on resize, limits density and suspends hidden work. Its resize path computes and sorts distances for each point. Reuse the principle of stable connectivity and bound resize work. The separate ink-flow canvas is another reason to count all active loops on a route.

## Measuring subsequent phases

Phase I measurements from the existing React index on an AMD Ryzen 5 3600 workstation, Node 22.23.2 and bundled Chromium 148.0.7778.96. Values are medians of three runs. The long-gap count sums all three samples.

| Viewport | Local load (range) | 95th-percentile frame interval | Main-thread work per 3 s | Gaps over 33.4 ms |
| --- | --- | --- | --- | --- |
| Desktop 1440 × 900, density 1 | 371 ms (368–412) | 16.7 ms | 48.2 ms | 0 |
| Phone 390 × 844, density 2 | 396 ms (393–580) | 16.7 ms | 44.8 ms | 0 |

The production build passed its asset, content and type checks. All 53 Chromium regression tests passed, including locale, focus, history, direct routes and reduced motion. The existing local connection check also passed. Visually reviewed the Systems index at both baseline sizes. Evidence is local under `test-results/infinite-index/phase-i/`. The only authored changes for this audit are this record, its link in the README and the measurement tool.

With the existing local preview running and the regression suite idle, run `node tools/measure-systems.mjs phase-i` for the baseline. Use a fresh label for each later comparison. The probe writes desktop and phone captures and the six raw observations under `test-results/infinite-index/<label>/`. Run on the same workstation and Chromium version when practical. A separate production build established the shared entry at 190.43 kB and the lazy Systems module at 38.64 kB, both gzip estimates. Vite flags the 579.45 kB uncompressed shared entry. Keep future artwork code local to the Systems route.

The probe opens three fresh browser contexts per viewport on the English index with ordinary motion, waits for fonts, network quiet and a one-second settle, then samples three seconds of rest. It records navigation load, the 95th-percentile interval between browser animation callbacks, gaps above 33.4 ms and main-thread task time over the sample. Sampling adds a small amount of work. Local navigation load measures the browser load event and can precede completion of lazy-loaded content. Desktop Chromium mobile emulation measures the phone layout on this workstation. Physical phone performance, GPU cost, battery use and sustained thermal behavior remain open.

For Phase III, compare matched still and moving variants at the same size and density. Also measure a short interaction and a hidden-tab interval, and verify that returning from a reader leaves only one active renderer. Investigate any repeatable increase in long frame gaps or steady idle work. Keep the visible filaments that define the chosen form while reducing redraw area, secondary detail or cadence. The creative approval screen should show the still and moving results alongside the measurements.

## Approval ledger

### Phase V — Apocachynthion emblem

The author selected the Academy emblem for the Redactory access point. Both entrances use the original silver master. The writing instrument and book remain visible. Hover, keyboard focus or touch press reveals the inverted crescent. The record link continues to open Redactory. The dedicated Apocachynthion experience is a later project.

### Phase IV — Resting Index

The Grand Index Systems room, standalone entrance and local Nacre study share the same artwork, responsive layout and motion controller in `src/infinite-index/`. The entrance uses hash links within the current deployment and language, with a skip link and a focusable title. Each destination opens its existing record. Redactory retains its Anchor deep link. Review the [English entrance](http://localhost:5174/?lang=en#/systems) and [Portuguese entrance](http://localhost:5174/?lang=pt-br#/systems). The built route was visually reviewed at 1440 × 900 in English and 390 × 844 in Brazilian Portuguese. Three-second headless samples gave 95th-percentile animation callback intervals of 16.7 ms and 16.8 ms respectively. The phone used an emulated viewport and touch input. The next decision is acceptance or refinement of Phase IV.

### Phase III refinement — singularity and access paths

The author requested a single bright centre, intertwining orbital lines, moving access paths to all three Systems and a more developed cosmos. The author approved this revision before Phase IV. It draws two open filament ribbons, three measured access paths and a layered stellar field procedurally. Desktop and phone captures are in `test-results/infinite-index/phase-iii-singularity/`. A three-second headless Chromium sample of the moving study gave a 16.7 ms 95th-percentile animation callback interval at both 1440 × 900 and 390 × 844. These checks used the built study through local request interception. Physical phone performance is unmeasured. The measurements and recordings in the following entry describe the earlier sphere.

### Phase III · Nacre in motion

The author selected Nacre. Review the [live study](http://localhost:5174/studies/infinite-index/?study=nacre) alongside the [matched still](http://localhost:5174/studies/infinite-index/?study=nacre&still=1). The desktop and phone recordings, matched captures and ten-second paired motion excerpt are under `test-results/infinite-index/phase-iii/`. This development entry is independent of the public Systems route.

Two layers of fixed procedural SVG filaments change their alignment inside a stationary rim. A soft pearl reflection shifts across them. A narrow current moves through the surrounding stationary notation. The [motion score](MOTION_ARCHITECTURE.md#nacre--local-phase-iii-review) gives timings, replay and pause behavior. Source changes are in the Atlas study, its artwork, the new Nacre component and stylesheet, and the existing measurement tool. Browser-controlled animation avoids rebuilding paths during movement.

| Three-run medians | Phase I index | Matched Nacre still | Moving Nacre |
| --- | ---: | ---: | ---: |
| Desktop main-thread work per 3 s | 48.2 ms | 43.8 ms | 108.9 ms |
| Phone main-thread work per 3 s | 44.8 ms | 50.0 ms | 114.1 ms |
| Desktop p95 callback interval | 16.7 ms | 16.8 ms | 16.8 ms |
| Phone p95 callback interval | 16.7 ms | 16.7 ms | 16.7 ms |
| Desktop local load event | 371 ms | 196 ms | 173 ms |
| Phone local load event | 396 ms | 204 ms | 203 ms |

Tests used the Phase I workstation, bundled Chromium and identical sampling method. The Phase I entrance and Nacre study have different page entry points. Use the matched still to estimate motion cost. All twelve Phase III samples had zero callback gaps above 33.4 ms. Motion added about 65 ms of measured main-thread work over three seconds on desktop and 64 ms on the emulated phone. In a separate settled three-second observation, Chromium's LayerTree reported zero layer paint events at each size. This supports retaining the fixed vector paths and animated wrappers. Physical device frame presentation, GPU power and sustained thermal behavior remain unmeasured.

Pause activation through two browser callbacks took 43 ms on desktop and 25 ms on the phone in one check each. Observed animation clocks advanced zero milliseconds over a 600 ms simulated hidden interval. Also verified held-frame resume, offscreen suspension, a live reduced-motion change, navigation into a reader and exactly four active tracks on return at both sizes. The study type check, production build, live preview check and all 53 existing Chromium regressions passed.

Reproduce with `node tools/measure-systems.mjs phase-iii-live nacre`, then `node tools/measure-systems.mjs phase-iii-still nacre-still`. Keep regression runs and video capture separate from timing. The next decision is approval or refinement of the movement. Phase IV has not started.

### Phase II refinement · The spherical Archive

The author identified the Pearl Fold as the nearest first study and supplied the earlier conversation to clarify the visual intent. The new studies place a spherical engraving in a continuous field of minute notation, with three independently legible phenomena. The attachments served as visual references. All artwork in the preview is procedural. The first round remains available for comparison.

| Study | Decision it explores |
| --- | --- |
| [The Living Engraving](http://localhost:5174/studies/infinite-index/?study=engraving) | A broken silver ribbon passes through a fine triangulated sphere. A restrained, nearly symmetrical arrangement gives the three phenomena equal standing. Recommended for its combination of the Fold's material, the reference's intricate sphere, and a legible view of all three mechanisms. |
| [Nacre](http://localhost:5174/studies/infinite-index/?study=nacre) | Two scales of folded filament enclose each other. The destinations sit at unequal heights around the sphere. Its folds are especially legible at phone size. |
| [The Open Section](http://localhost:5174/studies/infinite-index/?study=section) | Interrupted layers reveal a second woven structure inside. This is the most architectural study and suggests a more literal interior. |

The art in Redactory, Divination and Bloom belongs to the links. Pointer hover and keyboard focus expose still details of a selected route, the interference inside an overlap, and a pattern recurring along a Rootline. These details preview the artistic question for later animation phases. The public Systems route and the three destination readers continue to use the existing implementation.

The new studies share `atlas.tsx`, `atlas-art.tsx` and `atlas.css` under `studies/infinite-index/`, selected through the existing study entry. Six directly reviewed captures, three paired comparisons and a detail of all three attention states are under `test-results/infinite-index/phase-ii-refinement/`. Desktop is 1440 × 900 and phone is emulated at 390 × 844. All six reported zero horizontal overflow and zero continuously running animations at rest. The SVG element counts were 685, 813 and 770 respectively, including lettering fragments, pathways and the three attention studies. These counts describe still compositions. Animated cost and actual phone hardware remain open. The selection decision rests with the author.

### Phase II review

The studies run on the existing local server. Open each link at desktop or phone width. Switch language in the masthead. The system names lead to the existing React records and browser Back returns to the study. The ordinary Systems entrance continues to serve the approved public records.

| Study | Composition and tradeoff |
| --- | --- |
| [The Pearl Fold](http://localhost:5174/studies/infinite-index/?study=fold) | A single folded sheet of filaments passes over itself around an irregular opening. The destinations occupy three pockets of negative space. On a phone, the fold fills the middle and the names follow its perimeter. Recommended for the strongest relationship between sculpture and navigation. Keep the fold asymmetrical in any motion study so the aperture retains its open character. |
| [Suspended Folios](http://localhost:5174/studies/infinite-index/?study=leaves) | Groups of pearl-edged sections lift and turn through a tall volume. The typography follows a separate, aligned index. The phone crops the stack at the left and keeps a complete reading column at the right. The clearest catalogue and the most architectural treatment, with a stronger separation between art and navigation. |
| [The Woven Tide](http://localhost:5174/studies/infinite-index/?study=tide) | Broad threads intersect across a horizontal field and dissolve toward the margins. The destinations span the desktop baseline and become three rows on the phone. This makes informational extent easiest to perceive. The central figure has a softer identity. |

Only the development entry and procedural study files under `studies/infinite-index/` and this record were authored in Phase II. The Vite production entry does not import the studies. The field and sculpture use seeded SVG paths, the existing corporate mark, shared optical lettering and native links. The studies generate their geometry on mount. Repeated fine marks share paths to reduce the number of elements. Across all six final captures, Chromium reported 192 SVG descendants for the Fold and Tide, 126 for the Folios, zero continuously running browser animations and zero horizontal document overflow. These still studies do not establish a frame rate for future moving filaments.

Desktop and phone comparisons are saved under `test-results/infinite-index/phase-ii/` as `fold-pair.png`, `leaves-pair.png` and `tide-pair.png`, beside their original 1440 × 900 and 390 × 844 captures. Final visual review softened the Tide's cut ends and gave the Folios distinct lifted corners and gaps between gatherings. Checked both languages, keyboard activation and Back across 320, 390, 768 and 1440 pixel widths. Phone results use bundled Chromium emulation. Next decision belongs to the creative director.

The local preview check, isolated study type check and React production build passed. All 53 existing browser regressions passed.

| Phase | Deliverable for the creative director | Status |
| --- | --- | --- |
| I · Workspace and audit | Current route, source boundaries, reproducible baseline and proposed technique | Approved by author |
| II · Composition | Two rounds of original React studies with desktop and phone captures | Approved by author. Nacre selected |
| III · Procedural core | Nacre sphere, manuscript current, matched still, recordings and performance comparison | Approved by author |
| IV · Resting Index | Integrate bilingual, responsive, accessible destinations at the existing route | Approved by author |
| V · Redactory | Apocachynthion emblem and crescent reveal | Retained for the Academy handoff |
| VI · Divination | Fusion, manifestation and transitions among attention states | Deferred until the author supplies the Divination SVG |
| VII · Bloom | Inheritance, succession and all three interactions together | Deferred until the author supplies the Bloom SVG |
| VIII · Threshold | Crossings to existing destinations and immediate return, including the institutional handoff foundation | Deferred. Direct Redactory entry for now |
| IX · Performance | Built Index timing, repeated navigation and memory | Complete |
| X · Acceptance | Technical acceptance and Academy page handoff | Approved by author for the revised scope |

Stop at each checkpoint. Record the reviewed revision, what was shown, measurements, limitations, the author's decision and the next authorized action here. The earlier cancelled Pearl Spectrum Phase V is unrelated to Infinite Index Phase V.
