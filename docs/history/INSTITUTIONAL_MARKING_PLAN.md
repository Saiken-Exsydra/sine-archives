# SiNE Archives — Institutional Marking & Characters Redesign Master Plan (Applied & Archived)

> **Status: Applied & Archived** — Implemented and shipped on `main` in commit `a2842bb` (*Establish Institutional Marking across the SiNE Archives*). Preserved in `docs/history/` for historical design and implementation context only. For the live, canonical specification, see [docs/INSTITUTIONAL_MARKING.md](../INSTITUTIONAL_MARKING.md) and [DESIGN_PHILOSOPHY.md](../../DESIGN_PHILOSOPHY.md#institutional-marking).

This document is the complete, step-by-step implementation blueprint for establishing **Institutional Marking** as a canonical pillar of Imperial Obsidian, redesigning the **Characters** section (Grand Index room, Examination, Registry of Individuals with live filters, Complete Dossier, and Singularity record) using the **approved SVG masters already stored in `The Archive/`**, extending the marking grammar across the rest of the website, and documenting the entire system.

> **Archive SVG Audit Result:** `The Archive/Artworks/Design Systems/Apocachynthion/` already contains canonical, approved SVG masters for **Anchors** (`Shallow`, `Deep`, `Abyssal`), **Depth Notation** (`Shallow`, `Deep`, `Abyssal`), **Ranks** (`Nib`, `Quill`, `Stylus`), **Marks** (`Open Mark`, `Mark I`–`Mark V`), and **Reach Notation** (`Bound`, `Near`, `Working`, `Wide`, `Unmoored`), alongside the existing system (`Apocachynthion`, `Church`, `Bloom`) and House Quill emblems (`Wonderwall`, `Engelmeyer`, `Karsenne`, `Vesperath`). We will **not** invent replacement glyphs for any canonical lore concept — all of them will be ingested from `The Archive/` through the SiNE Asset Pipeline (`tools/assets/approved.json` + `.asset-sources.local.json` → `public/media/` + `src/images/manifest.json`). Only pure UI registration geometry (diamonds, crosshairs, crop ticks, plus columns, calibrated rules, square-cut file tabs, and the SiNE circular record seal wrapper) will be built as lightweight React chrome primitives in `src/chrome/markers/`.

---

## 1. Visual Targets & Source of Inspiration

> **Note for the Implementing Model:** Before writing CSS or JSX for any surface below, inspect the reference images inside `docs/references/institutional-marking/` directly (with `read_file`). These images represent the **approved visual target** to match or refine further. Keep every element strictly faithful to **Imperial Obsidian** (`0px` corners, Wonderwall Pearl Spectrum, optical glass, zero neon) and use the **canonical Archive SVGs** from §3.2 rather than invented glyphs.

### 1.1 Examination Target (`../references/institutional-marking/target-examination-annotated.png`)

![Examination target with numbered callouts 1–12](../references/institutional-marking/target-examination-annotated.png)

**Callout legend (1–12):**
1. **File strip:** `SINE-IND-LENORE ◆ Nº 010 / 019 ◆ EN ED.` above the category, plus `FILED IY 1568` on the right (from `asOfImperialYear` / `referenceImperialYear`).
2. **Field serials:** `F01–F06`, annotation tier, in the top-right corner of each particulars cell (rendered as a sibling outside `<dt>`).
3. **Ruled divider:** the plain hairline becomes a calibrated rule (`SiNECalibratedRule`) with a leading diamond (`SiNEDiamond`), echoing the Infinite Index scale.
4. **Classification insignia:** canonical **Archive SVG masters** (§3.2) placed beside each label—Redactory, Divination, and Bloom use the existing system emblems; Anchor Type uses `Apocachynthion — Anchor Shallow/Deep/Abyssal`; Anchor Depth uses `Apocachynthion — Depth Notation Shallow/Deep/Abyssal`; Rank uses `Rank Nib/Quill/Stylus`; Mark uses `Open Mark` / `Mark I–V`.
5. **Numbered sections:** `§01–§04` with a leading diamond on the selected tab and a vertical `+` column (`SiNEPlusColumn`) down the outer rail.
6. **Dossier status tag:** `RESTRICTED · EN EDITION` (and live section count once opened in the Dossier, keeping `dossier.en.md` lazy-loaded) placed beneath `<DossierControl>` outside the `<a>` element.
7. **Focal registration ticks:** short ticks on the top and left frame edges aligned to the published `focal` point (`X 42.0 / Y 28.0`), marking the subject without touching the face.
8. **Ghost file:** two low-opacity hairline frames offset behind the reading territory (plus corner crop ticks), positioned so `.character-caption`'s leading left edge never shifts.
9. **Plate caption:** vertical type along the inner artwork seam (`PLATE 010-A · ARCHIVE ILLUSTRATION`).
10. **Record seal:** circular `SiNERecordSeal` (~14–16% opacity) in the lower-right corner wrapping `SiNECircularEmblem`.
11. **Registry threshold:** gains `19 RECORDS` beneath `Characters` (`aria-hidden="true"`).
12. **Perimeter side label:** `REGISTRY OF INDIVIDUALS — FILE 010` set vertically beside the left edge ticks of `SiNEViewportFrame`.

### 1.2 Registry of Individuals Target (`../references/institutional-marking/target-registry-annotated.png`)

![Registry target with numbered callouts 1–6](../references/institutional-marking/target-registry-annotated.png)

**Callout legend (1–6):**
1. **Live filter bar:** square-cut filter pills (`All · 19`, `House Wonderwall`, `House Engelmeyer`, `Obsidian`, `SiNE`, `Redactory`, `Divination`, `Bloom`, `Singularity`) with an Ice Aqua bottom rule and leading diamond on the active filter.
2. **Live counters:** `DOSSIERS FILED 18 / 19 ◆ 19 RECORDS` (updating with `SHOWING N / 19` when filtered).
3. **Index-card strip:** dark bottom gradient inside each portrait frame with short uppercase primary affiliation on the left and actual capability system emblems (`Apocachynthion`, `Church`, `Bloom`) on the right.
4. **Corner serial & registration cross:** `IND-010` top-left over a subtle corner scrim and `SiNERegistrationMark` crosshair top-right, clear of faces.
5. **Row ruler & plus column:** `A / B / C` row indicators and `SiNEPlusColumn` in the outer left margin gutter (outside `.registry-track` so horizontal overflow stays `0`).
6. **Vertical sort/view designation:** `SORT · REGISTRY ORDER — VIEW · PLATES` in the outer right margin gutter.

### 1.3 Chrome Primitives Reference (`../references/institutional-marking/chrome-markers-sheet.png`)

![Chrome primitives reference sheet](../references/institutional-marking/chrome-markers-sheet.png)

> **Important scope note on this sheet:** Use this sheet **ONLY for the lower section's pure UI chrome primitives** (Registration cross, Diamond, Crop ticks, Circular Record Seal, square-cut 90°/45° File Tab) and existing system/House emblem placement. **Ignore the upper sketch rows** (placeholder anchor/depth/rank drawings) because canonical Archive SVGs from `The Archive/Artworks/Design Systems/Apocachynthion/` supersede them (see §3.2).

### 1.4 Source of Inspiration — Path to Nowhere Screenshots

![Path to Nowhere inspiration — system window, diamonds, plus columns, and stacked ghost frames](../references/institutional-marking/inspiration-ptn-window-markers.jpg)

![Path to Nowhere inspiration — track serials, folder header tabs, and playlist discipline](../references/institutional-marking/inspiration-ptn-playlist-serials.jpg)

![Path to Nowhere inspiration — dossier folder counter, clipped plates, and circular archival stamps](../references/institutional-marking/inspiration-ptn-dossier-desk.jpg)

| Translate into Imperial Obsidian | Leave out |
| --- | --- |
| Active diamonds (yellow → Ice Aqua / Pearl) | Crimson / red gaming highlights & neon glows |
| Vertical `+ + +` edge columns & registration ticks | Rounded or trapezoid game tabs |
| Micro-serials (`F01`, `IND-010`, `TRK-01`, `CHR-01`, `LIB-01`) | Animated audio waveform row fills |
| Stacked offset ghost frames behind active windows | Skeuomorphic desk photography |
| Dossier completion counter (`124/152` → `DOSSIERS FILED 18 / 19`) | |
| Circular official stamps (`SiNERecordSeal`) & clipped photo plates with crop ticks | |
| Folder-tab header edges (cut strictly at 90° / 45°) | |

---

## 2. Governance, Design Rules & Automated Test Invariants

Every phase must preserve these invariants without exception:

1. **Imperial Obsidian geometry:** Strictly `0px` `border-radius` on all interface components, filter buttons, cards, and file tabs (cut at 90° and 45° only). Circular geometry is reserved exclusively for official seals, emblems, astronomical instruments, and the Singularity core.
2. **Data-driven truth:** Zero fake telemetry or hand-maintained placeholder serials. Every visible code, serial, counter, section index, or coordinate must derive from real record, dossier, catalog, or route data (`order`, `id`, `focal`, `asOfImperialYear`, `affiliations`, `classifications.profiles`, `dossier`, heading count, collection length).
3. **Four-tier opacity ladder (`src/chrome/tokens.css`):**
   - `--mark-meta: color-mix(in srgb, var(--sine-platinum) 62%, transparent)` — primary identifiers (`REF:`, `CAT.`, filter tabs, dossier counters).
   - `--mark-annotation: color-mix(in srgb, var(--sine-platinum) 40%, transparent)` — field serials (`F01`), section codes (`§01`), plate captions, focal coordinates.
   - `--mark-registration: color-mix(in srgb, var(--sine-platinum) 24%, transparent)` — plus columns (`+`), calibrated rule ticks, gutter paragraph markers (`¶ 005`), crop ticks, registration crosses.
   - `--mark-ghost: color-mix(in srgb, var(--sine-platinum) 7%, transparent)` — offset ghost-file frames and background record seals (`.05–.14` opacity).
   - `--mark-accent: color-mix(in srgb, var(--sine-aqua) 72%, var(--sine-pearl))` — active diamond / selected rule accent.
4. **Keep-clear & responsive rules:**
   - Never place markers over portrait faces, inside prose paragraphs, or obstructing interactive targets.
   - Below `1024px`, hide registration, ghost, focal tick, and vertical marginalia; retain only meta-tier identifiers and essential controls.
   - Under `prefers-reduced-motion: reduce`, all draw-in transitions and gallery rotation meters render settled/static immediately.
   - Under `forced-colors: active`, decorative markers (`aria-hidden="true"`) hide cleanly while active tabs/filters use system `Highlight` cues.
5. **Language policy (`AGENTS.md`):** Author all new UI copy, filter labels, and documentation in **English only** for now. Preserve existing bilingual wording on already-published surfaces and keep `?lang=pt-br` routes falling back cleanly to English where no Portuguese copy exists yet.
6. **Existing Playwright & unit-test contracts (MUST NOT BREAK):**
   - `tests/examination.spec.ts` (`territoryGeometry`): `h1`, `h3`, `.character-rank`, `.examination-reading`, `.examination-content:not([inert])`, `.overview-particulars > .personal-particulars > div:first-child dt`, `.archival-insignia`, `.examination-passage h4`, and `.examination-passage p` must all share the exact `left` edge of `.character-caption`. Any ghost-file frame must sit on an absolutely positioned background layer or negative-inset pseudo-element with zero horizontal padding shift on `.character-caption`.
   - `tests/examination.spec.ts` (`dt` text): `.overview-particulars > .personal-particulars dt` is asserted with `toHaveText([...labels])`. Field serials (`F01`–`F06`) must be rendered as a sibling `<span className="field-serial" aria-hidden="true">` **outside** `<dt>`.
   - Exact accessible names asserted across `tests/examination.spec.ts`, `tests/characters.spec.ts`, `tests/dossier.spec.ts`, and `tests/grand-index.spec.ts`:
     - `.character-domain a`: exact `'Characters'` / `'Personagens'`.
     - `.registry-trigger`: exact `'Characters'` / `'Personagens'`.
     - `.dossier-entry`: exact `'Complete Dossier'` / `'Dossiê completo'`.
     - `[role="tab"]`: exact `'Overview'`, `'Biography'`, `'Abilities'`, `'Relations'` (and Portuguese equivalents).
     - `#dossier-contents a`: exact heading text asserted via `toHaveText()` (remember: Playwright's `toHaveText()` reads `textContent`, which **includes** `aria-hidden="true"` spans! Use SVG or CSS `content: "…" / ""` pseudo-elements inside `toHaveText()` targets, and place extra status tags outside links/buttons).
   - `tests/characters.spec.ts`: `.individual-registry` `<dialog>` must contain **zero** heading elements (`h1`–`h6`). Use `<span>` / `<div role="group">` / `<button aria-pressed>` for registry headers, filters, and counters.
   - `tests/registry-collection.spec.ts`:
     - Opening the Registry must default to showing all records (`All` filter active).
     - `.registry-track` must have zero horizontal overflow (`scrollWidth === clientWidth`).
     - Re-opening a scrolled Registry must preserve initial focus on `Return to record` (or the active portrait); filter buttons must never steal initial focus.
     - Characters with no affiliations/classifications (including Vael’Theryn in `tests/vaeltheryn.spec.ts`) must keep `.affiliation-insignia, .archival-insignia` count at `0`.
   - `tools/content/characters.test.mjs`: Existing unit test fixtures construct minimal `classifications.json` files with only `{ systems, anchorTypes, anchorDepths, redactorRanks, other }`. Any newly added groups (`anchorEmblems`, `redactorMarks`, `reachNotations`) must be `z.optional(symbolGroup)` in `src/content/character-publication.ts`.

---

## 3. Canonical SVG Asset Registry (`The Archive/` → Asset Pipeline)

### 3.1 Existing Pipeline & Corporate Masters (Reused — Zero New Files)

| Asset ID / Component | Current use | New roles |
| --- | --- | --- |
| `apocachynthion-emblem` | Infinite Index only | `classifications.json` → `systems.redactory.insignia`; `institutions.json` → `apocachynthion.emblem`; Registry card capability strip |
| `church-emblem` | Infinite Index only | `classifications.json` → `systems.divination.insignia`; Registry card capability strip |
| `bloom-emblem` | Infinite Index only | `classifications.json` → `systems.bloom.insignia`; Registry card capability strip |
| `house-wonderwall-quill` | Examination affiliation only | Registry affiliation strip; Grand Index featured micro-line; Dossier portrait watermark; optional `parent` fallback for `wonderwall-cadet-household` & `yalara-household` |
| `house-engelmeyer-quill` | Examination affiliation only | Registry affiliation strip; Grand Index featured micro-line; Dossier portrait watermark |
| `SiNECircularEmblem` (`src/art/SiNE-Circular-Emblem.svg`) | Landing hero, watermarks, viewport seal | Center of `SiNERecordSeal`; direct emblem when `affiliation.institution === 'sine'` (Katherine Flarian) — never duplicated into `public/media/` |
| `SiNEPrincipalLogo` (`src/art/SiNE-Principal-Logo.svg`) | Masthead wordmark | Complete Dossier institutional letterhead |

### 3.2 Canonical Archive SVGs to Register in `tools/assets/approved.json`

All entries below use `"profile": "symbol"` and `"publishOriginalSvg": true`, with exact Archive-relative paths in `.asset-sources.local.json`:

| Pipeline `id` | `category` | Archive-relative path (`.asset-sources.local.json`) | `approvedSha256` |
| --- | --- | --- | --- |
| `apocachynthion-anchor-shallow` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Anchor Shallow.svg` | `155f79a34ef435b0d69cafced693e14294f7d1d4c9b7ba88ed16a7ce6175e7f2` |
| `apocachynthion-anchor-deep` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Anchor Deep.svg` | `ad014558885b39b27b8721859dfadb7156e0e4aa2d64e83ed58111b27115f20e` |
| `apocachynthion-anchor-abyssal` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Anchor Abyssal.svg` | `eeecc151a95afd5227c3b97d0f90267734e1b6bf37c142b4241aa3dc4031b8b` |
| `apocachynthion-depth-shallow` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Depth Notation Shallow.svg` | `96af46bea23425f82b8f2b5ca497a755fda04bc8f7f9e75fae257bb7c1b72174` |
| `apocachynthion-depth-deep` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Depth Notation Deep.svg` | `ab3eea7c1ae2996f0f2c3729a9c7e793bf976f0b6c223cd0480a940baad2cf78` |
| `apocachynthion-depth-abyssal` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Depth Notation Abyssal.svg` | `1e57be336c734aae0b98a7d69e37d45a885fab88d2d293a9360c35be3de8ad85` |
| `apocachynthion-rank-nib` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Rank Nib.svg` | `9d960f280cb0796887e256daae53bd04e57943e08c13d03f1142fb0ab38752d0` |
| `apocachynthion-rank-quill` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Rank Quill.svg` | `6d275018569ab6f964cf8b56e56c78ef92b0ee3bab7bf146cc6734d0622332aa` |
| `apocachynthion-rank-stylus` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Rank Stylus.svg` | `5bdf4fe0dc1210e34181a27db213880c01793e2f837959a4372225e389c774d7` |
| `apocachynthion-mark-open` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Open Mark (1).svg` | `6ab644a169b8d2d89d2de1b7e9dda44c8e6f755192b711a838fd9f93d21be9be` |
| `apocachynthion-mark-1` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Mark I (1).svg` | `6bf5161ed9f2c2427baeefe4a8b8ae951da49b7bf90be8aea6cd2740f8f025ef` |
| `apocachynthion-mark-2` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Mark II (1).svg` | `e61d0f49c80f88d8f72ff116bac04ba7cdad92c1783108f790420b6198618ae5` |
| `apocachynthion-mark-3` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Mark III (1).svg` | `527428fffe12dcc23435e877cb380600925604ee72173895c1bde0acaf43ed29` |
| `apocachynthion-mark-4` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Mark IV (1).svg` | `2c953e93e9ceee82e6012b5e7911ef0b0161b4a06bfec10b1f6b2dce01ca2fa3` |
| `apocachynthion-mark-5` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Mark V (1).svg` | `70aa787edab201f4a61a69686fa89676a2ba4df22672b62041b86d2d1f7512ce` |
| `apocachynthion-reach-bound` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Reach Notation Bound.svg` | `19cd2a621075469dba16583f206be820487cc634177683d2ab0def0d679ac6b6` |
| `apocachynthion-reach-near` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Reach Notation Near.svg` | `aa6601c0e17003ac32a7f4c7fe17ae677727f2765c0f10d38c43c61b124f3b41` |
| `apocachynthion-reach-working` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Reach Notation Working.svg` | `9601faad6b37d353779bfc41c9b83e262e548cc72c3b76b12da7c6ea6ef0dda5` |
| `apocachynthion-reach-wide` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Reach Notation Wide.svg` | `40b616bd75319371c2df8a0db0e59c4c73ffe197099c3fcb8be3f2674864c431` |
| `apocachynthion-reach-unmoored` | `classification` | `Design Systems/Apocachynthion/Apocachynthion — Reach Notation Unmoored.svg` | `f3821f8c61b877621346bd2dc9cac4bac2777b1d05af197d998fed47379a387b` |
| `house-karsenne-quill` *(optional prep)* | `institution` | `Design Systems/House Karsenne/Karsenne Quill — Master.svg` | `2209a5edb718e751df3da752dfe264c9778d9a32b3e916cf46815b6230feaa68` |
| `house-vesperath-quill` *(optional prep)* | `institution` | `Design Systems/House Vesperath/Vesperath Quill — Master.svg` | `b3789cfdc289853eb543b5158d35643def68b52de2d27807015ab23586f258a1` |

**Canon fidelity rules (per `The Archive/Artworks/Design Systems/README.md`):**
- **Keep Anchor and Depth Notation distinct:** Display the depth-matched **Anchor** SVG (`apocachynthion-anchor-*`) on the **Anchor Type** row (when `anchor.depth` is known) and the **Depth Notation** SVG (`apocachynthion-depth-*`) on the **Anchor Depth** row.
- **`abyssal-review-pending`** (Rouxinol Kaise): Pair with `apocachynthion-anchor-abyssal` / `apocachynthion-depth-abyssal` plus a CSS `.insignia-pending` dashed square bracket and reduced opacity so the pending review status is visually clear without altering the approved SVG master.
- **`archtype` rank** (Em’manuel Wonderwall) and depthless Anchors (Em’manuel, Syr’lene): No `Rank Archtype.svg` exists in `The Archive/`. Omit the insignia on `archtype` and depthless Anchor rows rather than inventing an unapproved symbol.
- **On-disk Mark filenames:** Standard Mark masters in `The Archive/` include ` (1)` in their filenames (e.g., `Apocachynthion — Mark II (1).svg`). Preserve those exact filenames in `.asset-sources.local.json`.

### 3.3 Pure Chrome UI Primitives (`src/chrome/markers/`)

Lightweight inline SVG/CSS components inheriting `currentColor` and `--mark-*` tokens (no lore artwork):

- `SiNEDiamond` — 4-point square diamond (`8px`–`12px`) for active tabs, active filters, and calibrated rule origins.
- `SiNERegistrationMark` — hairline crosshair (`variant="cross"`) or corner crop ticks (`variant="crop"`) for portrait cards and dossier plates.
- `SiNEPlusColumn` — vertical `+ + + + +` registration column along nav rails, registry edges, and playlists.
- `SiNECalibratedRule` — horizontal repeating-tick divider with optional leading `SiNEDiamond`, scaling in once on `motionTokens.settle`.
- `SiNERecordSeal` — circular `120×120` official archival stamp (`SiNE ARCHIVES ◆ <RING TEXT> ◆ ARCHIVE COPY`) wrapping `<SiNECircularEmblem mode="seal" />`.
- `SiNEFileTab` — 90°/45° square-cut folder tab frame (zero border-radius) for the Grand Index Characters entry and dossier/registry folder cues.
- `SiNEFocalTicks` — top/left edge registration ticks aligned to a character's published `focal` coordinate (`X 42.0`, `Y 28.0`), completely clear of faces.

---

## 4. Step-by-Step Implementation Phases

Execute phases sequentially on `main`. Each phase must finish with `npm.cmd run verify` and `npm.cmd test` green.

---

### Phase 1 — Design Philosophy, Tokens & Shared Chrome Primitives

**Files to edit / create:**
- Edit `DESIGN_PHILOSOPHY.md`
- Create `docs/INSTITUTIONAL_MARKING.md`
- Edit `src/chrome/tokens.css`
- Create `src/chrome/frameState.ts`
- Create `src/chrome/markers/` (`markers.css`, `SiNEDiamond.tsx`, `SiNERegistrationMark.tsx`, `SiNEPlusColumn.tsx`, `SiNECalibratedRule.tsx`, `SiNERecordSeal.tsx`, `SiNEFileTab.tsx`, `SiNEFocalTicks.tsx`, `index.ts`)
- Edit `src/chrome/SiNEViewportFrame.tsx`, `src/chrome/telemetry.ts`, `src/chrome/chrome.css`

**Steps:**
1. Update `DESIGN_PHILOSOPHY.md`:
   - Clarify `## Institutional character` so it distinguishes archival/institutional marking (serials, stamps, registration ticks, counters, calibrated rules, square-cut file tabs) from gaming HUDs and cyberpunk terminals.
   - Add `## Institutional Marking` establishing: data-driven truth, the four opacity tiers, keep-clear zones, density budget (~3 annotations per viewport quadrant on desktop, meta-only below `1024px`), one-shot `settle` motion, reduced-motion stillness, and `aria-hidden` / `forced-colors` rules.
2. Create `docs/INSTITUTIONAL_MARKING.md` documenting tokens, primitives, Archive SVG mapping, test/a11y contracts, and the room-by-room matrix.
3. Add `--mark-meta`, `--mark-annotation`, `--mark-registration`, `--mark-ghost`, and `--mark-accent` to `src/chrome/tokens.css`.
4. Implement `src/chrome/markers/` primitives and `markers.css` (all decorative with `aria-hidden="true"`, hidden under `@media (forced-colors: active)`, and registration/ghost/vertical elements hidden at `@media (max-width: 1023px)`).
5. Create `src/chrome/frameState.ts` (lightweight `useSyncExternalStore` hook `useFrameOverrides()` + `usePublishFrameState(overrides)` with cleanup on unmount) supporting:
   - `sideLabel?: string` (vertical text beside `.sine-vf-edge-ticks--left`)
   - `folio?: string` (replaces `%` readout in `.sine-vf-calibration` inside Dossiers / Library manuscripts)
   - `focal?: { x: number; y: number }` (renders `SiNEFocalTicks` on top & left viewport edges)
   - `statusOverride?: string` (e.g., `ANOMALY // SINGULARITY` for Vael’Theryn)
6. Wire `frameState` into `src/chrome/SiNEViewportFrame.tsx` and style the side label and focal ticks in `src/chrome/chrome.css`.

**Verification:** `npm.cmd run verify` and `npm.cmd test`.

---

### Phase 2 — Archive SVG Sync & Classification / Institution Data Wiring

**Files to edit:**
- `tools/assets/approved.json` and `.asset-sources.local.json`
- Generated via sync: `public/media/*.svg`, `src/images/manifest.json`
- `src/content/character-model.ts`
- `src/content/character-publication.ts`
- `src/content/classifications.json`
- `src/content/institutions.json`
- `src/grand-index/ExaminationInsignia.tsx`
- `src/grand-index/examination.css`
- `tools/content/characters.test.mjs`

**Steps:**
1. Add all 20 canonical Apocachynthion SVGs (and optionally `house-karsenne-quill`, `house-vesperath-quill`) from §3.2 to `tools/assets/approved.json` and `.asset-sources.local.json`.
2. Run `npm.cmd run assets:dry-run`, verify every file resolves cleanly and parses in `sharp`, then run `npm.cmd run assets:sync`, `npm.cmd run assets:report`, `npm.cmd run assets:check`, and `npm.cmd run assets:test`.
3. Extend `ClassificationGroup` in `src/content/character-model.ts` to `'systems' | 'anchorTypes' | 'anchorEmblems' | 'anchorDepths' | 'redactorRanks' | 'redactorMarks' | 'reachNotations' | 'other'`.
4. Update `classificationRegistry` in `src/content/character-publication.ts` to add `anchorEmblems: z.optional(symbolGroup)`, `redactorMarks: z.optional(symbolGroup)`, and `reachNotations: z.optional(symbolGroup)`, iterating only defined groups when constructing the `insignia` map.
5. Update `src/content/classifications.json`:
   - `systems`: wire `apocachynthion-emblem` (`redactory`), `church-emblem` (`divination`), `bloom-emblem` (`bloom`).
   - `anchorEmblems`: map `shallow`, `deep`, `abyssal`, `abyssal-review-pending` to `apocachynthion-anchor-*`.
   - `anchorDepths`: wire `apocachynthion-depth-shallow`, `apocachynthion-depth-deep`, `apocachynthion-depth-abyssal` (and `apocachynthion-depth-abyssal` on `abyssal-review-pending`).
   - `redactorRanks`: add `nib` (`apocachynthion-rank-nib`), wire `apocachynthion-rank-quill` (`quill`) and `apocachynthion-rank-stylus` (`stylus`); leave `archtype` without `insignia`.
   - `redactorMarks`: map `open`, `1`–`5` to `apocachynthion-mark-*`.
   - `reachNotations`: map `bound`, `near`, `working`, `wide`, `unmoored` to `apocachynthion-reach-*`.
6. Update `src/content/institutions.json`: add `"emblem": "apocachynthion-emblem"` on `apocachynthion`.
7. Update `src/grand-index/ExaminationInsignia.tsx` and `src/grand-index/examination.css`:
   - `AffiliationInsignia`: render `<SiNECircularEmblem mode="seal" size={44} decorative />` when `affiliation.institution === 'sine'`; resolve direct `entry.emblem` cleanly (keep `SymbolImage` `fit="contain"`).
   - `RedactoryInscription`:
     - Anchor Type row attaches depth-matched `anchorEmblems` asset (marking `pending: true` for `abyssal-review-pending`).
     - Anchor Depth row automatically uses `anchorDepths.*.insignia` (the distinct Depth Notation family, marking `pending: true` for `abyssal-review-pending`).
     - Redactor Rank row automatically uses `redactorRanks.*.insignia`.
     - Mark row looks up `insignia.get('redactorMarks')?.get(String(profile.mark))?.insignia`.
     - Reach row matches known reach keywords against `reachNotations` when present.
   - Style `.insignia-pending` with reduced opacity and a subtle dashed square frame; keep `<small className="exam-label">{label}</small><strong>{value}</strong>` intact so `tests/registry-collection.spec.ts` stays green.
8. Add unit tests in `tools/content/characters.test.mjs` verifying optional `anchorEmblems` / `redactorMarks` / `reachNotations` loading and invalid asset rejection.

**Verification:** `npm.cmd run verify`, `npm.cmd test`, plus headless visual screenshots of Le’nore, Em’manuel, Rouxinol, Daniel, and Katherine.

---

### Phase 3 — Characters Examination Redesign (A1–A12 + Singularity Exception)

> **Visual Target:** Inspect `docs/references/institutional-marking/target-examination-annotated.png` before implementing this phase to match callouts `1`–`12`.

**Files to create / edit:**
- Create `src/grand-index/recordMeta.ts`
- Edit `src/grand-index/CharactersShowcase.tsx`
- Edit `src/grand-index/Examination.tsx`
- Edit `src/grand-index/examination.css`
- Edit `src/grand-index/examination-wide.css`

**Steps:**
1. Create `src/grand-index/recordMeta.ts` with pure, deterministic helpers:
   - `characterPosition(character, collection)` → `{ index, total, paddedIndex, paddedTotal }`
   - `characterSerial(character, collection)` → `IND-010` (from `character.order`, falling back to zero-padded index when `order` is omitted, e.g., Vel’vet)
   - `characterRefCode(character)` → `SINE-IND-<SHORT>`
   - `filedImperialYear(character)` → extracts `asOfImperialYear` / `referenceImperialYear` from `character.facts` (`FILED IY 1568`)
   - `parseFocalPoint(focal?: string)` → parses CSS object-position (`'42% 28%'`, `'center'`, etc.) into `{ x, y }`
   - `primaryAffiliationSummary(character)` → short uppercase label + resolved emblem (`AssetId | 'sine' | undefined`, falling back to `parent` institution emblem for cadet households)
   - `capabilitySystemEmblems(character)` → deduplicated array of system `AssetId`s (`redactory`, `divination`, `bloom`)
2. Implement all 12 Examination upgrades while strictly preserving `territoryGeometry()` and exact accessible names:
   - **A1 File strip:** `<div className="examination-file-strip" aria-hidden="true">` above `h1.catalog-label` showing `SINE-IND-LENORE ◆ Nº 010 / 019 ◆ EN ED.` and right-aligned `FILED IY 1568` (or `ANOMALY · SINGULARITY` + struck-through `IND-190` for Vael’Theryn).
   - **A2 Field serials (`F01`–`F06`):** Inside `Particulars`, add `<span className="field-serial" aria-hidden="true">F01</span>` as a sibling **outside** `<dt>` positioned at top-right of each `dl > div`.
   - **A3 Calibrated rule:** Place `<SiNECalibratedRule diamond />` flush at the top of `.examination-reading` (`left: 0`).
   - **A4 Classification insignia:** Harmonize spacing/baseline with Phase 2 Archive SVGs inside the container-queried 1/2/3-column grid.
   - **A5 Numbered nav rail:** Inside `[role="tab"]`, add `<span className="tab-diamond" aria-hidden="true"><SiNEDiamond /></span>` (active tab) and `<span className="tab-code" aria-hidden="true">§01</span>`..`§04`; mount `<SiNEPlusColumn />` on the outer left edge of `.examination-nav`.
   - **A6 Dossier status tag:** Add `<span className="dossier-status-tag" aria-hidden="true">RESTRICTED · EN EDITION</span>` (or `UNINDEXED · SINGULARITY` for Vael’Theryn) inside `.dossier-threshold` **outside** `<DossierControl>`.
   - **A7 Focal registration ticks:** Publish `focal: parseFocalPoint(examined.focal)` via `usePublishFrameState` when `expanded && !dossier`.
   - **A8 Ghost file:** Render `<div className="examination-ghost-file" aria-hidden="true">` (two offset hairline frames + top-left `SiNERegistrationMark variant="crop"`) positioned via negative inset behind `.character-caption` so `.character-caption.getBoundingClientRect().left` never shifts.
   - **A9 Plate caption:** Render vertical `<span className="examination-plate-caption" aria-hidden="true">PLATE 010-A · ARCHIVE ILLUSTRATION</span>` beside the artwork seam (`>=1024px`).
   - **A10 Record seal:** Mount `<SiNERecordSeal ring="REGISTRY OF INDIVIDUALS" className="examination-seal" />` at ghost opacity (`.14`) in the bottom-right corner (`>=1024px`).
   - **A11 Registry count:** Add `<span className="registry-count" aria-hidden="true">{characters.length} RECORDS</span>` inside `.registry-trigger`.
   - **A12 Perimeter side label:** Publish `sideLabel` (`REGISTRY OF INDIVIDUALS — FILE 010`, or `INDEX DISCREPANCY — UNINDEXED` for Vael’Theryn) + `statusOverride` (`ANOMALY // SINGULARITY` for Vael’Theryn) to `frameState`.
3. Update `src/grand-index/examination-wide.css` for ultrawide (`2560×1080`, `5120×1440`) and verify mobile (`390×844`) hides A7–A10 and A12 cleanly.

**Verification:** `npm.cmd run verify`, `npm.cmd test`, and headless visual review of Le’nore, Em’manuel, Rouxinol, and Vael’Theryn at `1440×900`, `2560×1080`, and `390×844`.

---

### Phase 4 — Registry of Individuals Redesign & Live Functional Filters

> **Visual Target:** Inspect `docs/references/institutional-marking/target-registry-annotated.png` before implementing this phase to match callouts `1`–`6`.

**Files to create / edit:**
- Create `src/grand-index/registryFilters.ts`
- Edit `src/grand-index/IndividualRegistry.tsx`
- Edit `src/grand-index/registry.css`
- Create `tests/registry-filters.spec.ts`

**Steps:**
1. Create `src/grand-index/registryFilters.ts`:
   - Dynamically derive available filter pills from the live `collection` (so both the 19-record site and the 64-record test fixture work cleanly with zero empty filters):
     - `all` (`All`) — always first, always default on open.
     - Institution groups (resolved across `affiliations` including `parent` institution, shown when `count > 0`): `House Wonderwall`, `House Engelmeyer`, `Obsidian`, `SiNE`.
     - Capability / Anomaly groups (shown when `count > 0`): `Redactory`, `Divination`, `Bloom`, `Singularity`.
   - Export `buildRegistryFilters(collection)` returning `{ id, label, count, match(person) }[]`.
2. Upgrade `src/grand-index/IndividualRegistry.tsx` and `src/grand-index/registry.css`:
   - **Filter bar:** Place `<div className="registry-filters" role="group" aria-label="Filter individuals">` in the header band with square-cut `<button type="button" aria-pressed={active}>` pills showing `<SiNEDiamond />` on the active filter + live count (`All · 19`, `House Wonderwall · 6`, etc.). Never use heading elements inside `<dialog>`.
   - **Live counters:** Show `DOSSIERS FILED 18 / 19 ◆ 19 RECORDS` (and `SHOWING N / 19 ◆ DOSSIERS FILED 18 / 19` when filtered). Announce filter changes in `.registry-status` (`role="status"`).
   - **Portrait index-card overlays (inside `.registry-card`, `aria-hidden="true"`):**
     - Top-left: `IND-010` micro-badge over a subtle dark corner scrim (struck-through `IND-190` + `SINGULARITY` styling when `person.anomaly === 'singularity'`).
     - Top-right: `<SiNERegistrationMark variant="cross" />`.
     - Bottom of `.registry-frame`: `18px` dark gradient strip with short primary affiliation on the left and 13–14 px canonical capability system emblems (`apocachynthion-emblem`, `church-emblem`, `bloom-emblem`, or `SiNECircularEmblem` for SiNE) on the right.
   - **Row ruler & vertical label:** Render row indicators (`A`, `B`, `C`, …) + `<SiNEPlusColumn />` on the left margin gutter and vertical `SORT · REGISTRY ORDER — VIEW · PLATES` on the right margin gutter **outside** `.registry-track` (desktop `>=1180px`) so `.registry-track.scrollWidth === .registry-track.clientWidth` always holds.
   - **Focus & scroll hygiene:** Opening the Registry always starts with `filter = 'all'` and focuses the active portrait or `Return to record` button. Switching filters resets `scroller.scrollTop = 0` without stealing focus from the clicked filter button. Arrow-key `browseCards` works seamlessly on the filtered card list.
3. Add `tests/registry-filters.spec.ts` verifying:
   - Default `All` count matches full collection; dossier filed counter is accurate.
   - Clicking `House Wonderwall`, `Redactory`, `Divination`, `Bloom`, and `Singularity` filters the displayed portraits to exact expected matches.
   - Keyboard arrow navigation works within a filtered view, clicking a filtered portrait navigates cleanly, and reopening resets to `All`.
   - Zero horizontal overflow at `1440×900` and `390×844`.

**Verification:** `npm.cmd run verify`, `npm.cmd test`, and headless visual review of unfiltered, filtered, and mobile Registry views.

---

### Phase 5 — Grand Index Showcase, Complete Dossier & Singularity Polish

> **Visual Target:** Inspect `docs/references/institutional-marking/inspiration-ptn-dossier-desk.jpg` and `docs/references/institutional-marking/chrome-markers-sheet.png` (lower section only) before implementing the Dossier letterhead, record seal, clipped plate markers, and file tab.

**Files to edit:**
- `src/grand-index/GrandIndex.tsx`
- `src/grand-index/CharactersShowcase.tsx`
- `src/grand-index/characters.css`
- `src/grand-index/DossierSurface.tsx`
- `src/grand-index/dossierDocument.tsx`
- `src/grand-index/dossier.css`
- `src/grand-index/SingularityDossier.tsx`
- `src/grand-index/singularity.css`

**Steps:**
1. **Grand Index › Characters room:**
   - Add an 8-segment calibrated **rotation meter** (`aria-hidden="true"`) above `Featured individual` paired with `Nº 020 · 02 / 19`, driven by the existing 8-second gallery cycle in `GrandIndex.tsx` (pauses offscreen, in hidden tabs, and renders static under reduced motion).
   - Publish `focal: parseFocalPoint(character.focal)` to `frameState` while the Characters room is active in Grand Index.
   - Render a compact primary-affiliation micro-line (`14px` House quill or SiNE emblem + uppercase name) under `.featured-rank`.
   - Wrap `.character-domain` with `SiNEFileTab` visual framing and `<span className="file-tab-meta" aria-hidden="true">SINE-REG-001 · OPEN REGISTRY</span>`, keeping the link accessible name exact (`'Characters'` / `'Personagens'`).
2. **Complete Dossier (`DossierSurface.tsx`, `dossierDocument.tsx`, `dossier.css`):**
   - Add institutional letterhead inside `.dossier-mast`: `<SiNEPrincipalLogo decorative className="dossier-letterhead-logo" />`, `CLEARANCE · ARCHIVE COPY`, `<SiNECalibratedRule diamond />`, and a ghost `<SiNERecordSeal ring="COMPLETE DOSSIER" />` (`>=1024px`).
   - Compute active top-level section index & total (`§ 03 / 15`) inside `DossierReader`, display in `.dossier-telemetry-bar`, and publish `folio` to `frameState`.
   - In `dossierDocument.tsx`, count rendered paragraphs and set `data-para-mark="¶ 005"`, `"¶ 010"`, … on every 5th paragraph; display in the left gutter on desktop via CSS `content: attr(data-para-mark) / ""` (keeps `textContent`, selection, and screen readers clean).
   - Add clipped-plate markers on the desktop portrait column (`SiNERegistrationMark variant="crop"`, vertical `PLATE I · FILED PORTRAIT`, subtle ghost House Quill watermark).
   - Add a pure-CSS diamond indicator on `#dossier-contents nav a[aria-current]::before` (no extra text content).
3. **Singularity Dossier (`SingularityDossier.tsx`, `singularity.css`):**
   - Add an anomaly telemetry header (`REF: SINE-DOS-VAELTH` struck-through · `ANOMALY · SINGULARITY` · `DOSSIER · NOT FILED`) and publish `statusOverride: 'ANOMALY // SINGULARITY'` to `frameState`.
   - Do **not** alter `.singularity-field` or `.singularity-dot` centering (`tests/vaeltheryn.spec.ts` asserts `<= 1px` alignment).

**Verification:** `npm.cmd run verify`, `npm.cmd test`, and headless visual review of Grand Index Characters, Le’nore Dossier (`1440×900`, `820×1024`, `390×844`), and Vael’Theryn Singularity Dossier.

---

### Phase 6 — Site-Wide Institutional Marking Rollout (Remaining Archive Rooms)

> **Visual Target:** Inspect `docs/references/institutional-marking/inspiration-ptn-playlist-serials.jpg` and `docs/references/institutional-marking/inspiration-ptn-window-markers.jpg` before extending serials, active diamonds, plus columns, and ghost frames across the Listening Room, Chronology, and Library.

**Goal:** Extend the shared marking grammar consistently across every non-Character Archive room while respecting the `AGENTS.md` rule that deep feature changes to individual Systems pages are separate requests.

1. **Grand Index shell & History Showcase (`src/grand-index/GrandIndex.tsx`, `HistoryShowcase.tsx`, `grand-index.css`):**
   - Show domain serial codes (`DOM-01 · SYSTEMS`, `DOM-02 · CHARACTERS`, `DOM-03 · HISTORY`) in `.index-folio` / `frameState.sideLabel`.
   - Add subtle leading `SiNEDiamond` hover/focus cues on `.domain-edge` buttons and `<SiNECalibratedRule />` on `HistoryShowcase`.
2. **Imperial Chronology (`src/history/HistoryPage.tsx`, `src/history/history.css`):**
   - Add event serial codes (`CHR-01`..`CHR-N`) on `.history-card`, calibrated ticks + active `SiNEDiamond` on `.history-scrubber`, `SiNERecordSeal` (`IMPERIAL CHRONOLOGY`) + `SiNECalibratedRule` inside the event detail `SiNEWindow`, and era `sideLabel` via `frameState`.
3. **Soundtracks Listening Room (`src/soundtracks/ListeningRoom.tsx`, `src/soundtracks/soundtracks.css`):**
   - Add track serials (`TRK-01`..`TRK-N`), active `SiNEDiamond` on the currently playing track, `SiNEPlusColumn` along the playlist border, and a `TRACKS 01 / NN` counter in the `SiNEWindow` header bar.
4. **Apocachynthion Library & Manuscript Reader (`src/apocachynthion/library/Library.tsx`, `AcademyReader.tsx`, `library.css`, `reader.css`):**
   - Add manuscript catalog serials (`LIB-01`..`LIB-N`) on `.lib-catalog-card`, `SiNERecordSeal` (`APOCACHYNTHION LIBRARY`) + `SiNECalibratedRule` on `AcademyReader`, gutter `¶` paragraph markers (`data-para-mark`), and live section folio pushed to `frameState`.
5. **Landing (`src/landing/ArchiveHome.tsx`):**
   - Keep the dormant awakening phase 100% pure and untouched; post-awakening automatically inherits the upgraded `SiNEViewportFrame`.
6. **Systems rooms (`Apocachynthion`, `Dive`, `Bloom`, `Systems.tsx`):**
   - Automatically inherit upgraded `SiNEViewportFrame`, `SiNEWindow`, and `SiNEPanel` chrome. Deep room-specific notation integration (e.g., Reach/Synchronization diagrams inside Instruments or Dive) remains cleanly scoped as a follow-up task per `AGENTS.md`.

**Verification:** `npm.cmd run verify`, `npm.cmd test`, and headless visual review of Grand Index, History, Listening Room, and Apocachynthion Library/Reader.

---

### Phase 7 — Final Documentation, Regression Suite & Visual Sign-Off

1. **Documentation updates:**
   - Finalize `DESIGN_PHILOSOPHY.md` (`## Institutional Marking`) to match exact shipped tokens and behavior.
   - Finalize `docs/INSTITUTIONAL_MARKING.md` (tokens, primitives, Archive SVG registry, Registry filters, accessibility/test rules, site-wide room matrix).
   - Update `docs/ARCHITECTURE.md` to list `src/chrome/markers/`, `src/chrome/frameState.ts`, `src/grand-index/recordMeta.ts`, `src/grand-index/registryFilters.ts`, and expanded `classifications.json` groups.
   - Update `AGENTS.md` Reference Guides table with an entry linking `docs/INSTITUTIONAL_MARKING.md`.
   - Update `README.md` if any chrome/visual identity summary needs alignment.
   - Note that `docs/references/institutional-marking/` contains design-only reference documentation outside `src/` and `public/` (never bundled into `dist/`).
2. **Complete automated & visual verification:**
   - `npm.cmd run assets:check`
   - `npm.cmd run verify`
   - `npm.cmd test`
   - Capture and inspect headless Playwright screenshots against `dist/` at `1440×900`, `2560×1080`, `820×1024`, and `390×844` across all modified rooms.
   - Clean up temporary captures with `npm.cmd run clean:test-results`.
3. **Commit & push gate (`AGENTS.md`):**
   - Commit locally on `main`, identify the exact commit hash in chat, ask **“Can I push?”**, and wait for explicit approval before pushing to `origin/main`.

---

## 5. Known Pitfalls & Stop / Re-Plan Triggers

- **Pitfall A (`sharp` SVG metadata):** Always run `npm.cmd run assets:dry-run` before `assets:sync`. If any Archive SVG fails `sharp` inspection, stop and report rather than modifying canonical Archive originals without explicit authorization.
- **Pitfall B (`territoryGeometry` alignment):** Never add left padding or borders that shift `.character-caption`'s inner leading edge away from `.character-caption.getBoundingClientRect().left`.
- **Pitfall C (`toHaveText` vs `aria-hidden`):** Never place decorative text inside `<dt>` or `#dossier-contents a`; use sibling spans outside `<dt>` and pure SVG or CSS `content: "…" / ""` pseudo-elements inside `toHaveText` targets.
- **Pitfall D (Registry dialog rules):** Zero heading elements inside `<dialog className="individual-registry">`, zero horizontal overflow in `.registry-track`, and filter pills must never steal initial focus on open.
- **Pitfall E (Lazy dossier bundle):** Keep `dossier.en.md` strictly lazy-loaded; never eagerly import dossier Markdown files just to count sections before opening.

**Re-plan if:**
1. Any canonical SVG in `The Archive/Artworks/Design Systems/Apocachynthion/` fails `sharp` metadata checks in `assets:dry-run`.
2. Any non-Characters Playwright spec fails due to `SiNEViewportFrame` / `frameState` or `SiNEWindow` markup adjustments.
3. The author elects to fold deep Systems-page redesigns (`Dive`, `Bloom`, `Divination`, `Instruments`) into Phase 6 rather than treating them as separate feature tasks.
