# SiNE Archives — Architecture & Route Map

Quick technical reference for repository layout, routes, React entry components, content sources, typography, bundled assets, and Windows tooling caveats.

Companion guides in `docs/`: [DESIGN_PHILOSOPHY.md](DESIGN_PHILOSOPHY.md) · [INSTITUTIONAL_MARKING.md](INSTITUTIONAL_MARKING.md) · [MOTION_ARCHITECTURE.md](MOTION_ARCHITECTURE.md) · [INFINITE_INDEX.md](INFINITE_INDEX.md) · [CONTENT_PIPELINES.md](CONTENT_PIPELINES.md) · [CHARACTER_PUBLICATION.md](CHARACTER_PUBLICATION.md) · [ASSET_PIPELINE.md](ASSET_PIPELINE.md) · [APOCACHYNTHION_ILLUSTRATIONS.md](APOCACHYNTHION_ILLUSTRATIONS.md)

## Repository & `src/` Map

| Path | Responsibility |
| --- | --- |
| `src/systems/` | Cross-system entrance (`SystemsEntrance`), shared route/view-transition controller (`passage.ts`), and fallback/Anchor view (`SystemsFallback.tsx`) |
| `src/eroding-folio/` | The **Infinite Index** UI at `#/systems` and inside the Grand Index Systems room (links to The Archive, Redactory, Divination, Bloom, and The Shores) |
| `src/infinite-index/` | **The Archive** cosmology room at `#/systems/archive` (note: named for the pre-Eroding-Folio folder; separate from `#/systems`) |
| `src/apocachynthion/` | **Redactory** dossier, Dive curriculum, interactive Point bench, Open Periodicals Library, and Book compendium |
| `src/bloom/` | **Bloom** guide, Figures, and interactive Garden at `#/systems/bloom` |
| `src/divination/` | **Divination** guide, Figures, and Constellations at `#/systems/divination` |
| `src/shores/` | **The Shores** interactive coast, Saltfall passage, and guide at `#/systems/shores` |
| `src/landing/` | Obsidian Awakening entrance (`ArchiveHome`) and Grand Index scroll passage |
| `src/grand-index/` | Grand Index shell, Characters exhibition, Individual Registry, Complete Dossier reader, Singularity view, and History showcase |
| `src/history/` | Imperial Chronology timeline page (`HistoryPage`) and era/event loader |
| `src/soundtracks/` | Persistent audio provider, quick player, and Listening Room overlay |
| `src/chrome/` | Shared Imperial Obsidian viewport frame, brand SVG components, tokens, and `markers/` primitives |
| `src/motion/` | Global `MotionProvider`, timing tokens, and Obsidian WebGL/CSS ripple renderer |
| `src/images/` | Public asset manifest (`manifest.json`) and `PublicationImage` / `PublicationSymbol` delivery API |
| `src/content/` | Checked-in JSON/Markdown publication records, schemas, and loaders (`characters/`, `history/`, `library/`, `soundtracks/`, `en/`, `pt-br/`) |
| `src/art/` | Two corporate SVG marks (`SiNE-Circular-Emblem.svg`, `SiNE-Principal-Logo.svg`) and three legacy Systems portal WebPs |
| `docs/` | Architecture, design, motion, asset, and authoring documentation (`history/` and `references/` for historical records) |
| `tools/` | Node.js CLIs and unit tests for assets, content validation, Archive dossier freshness, local server, and GPU upscaling (`tools/upscale/`) |
| `tests/` | Headless Chromium Playwright regression suite (runs against `dist/`) |
| `studies/` | Dev-server-only procedural and transition studies (excluded from production builds) |
| `.agent/skills/` | Workspace skills for Antigravity agents |

## Route & Component Map

All routes are parsed by [src/navigation.ts](../src/navigation.ts) and dispatched by [src/main.tsx](../src/main.tsx). Interface language is controlled by `?lang=en` or `?lang=pt-br` (URLs and `src/content/pt-br/` use lowercase `pt-br`; character prose filenames and JSON keys use `pt-BR`).

| Hash route | Entry component | Content / data source | Status |
| --- | --- | --- | --- |
| `#/` (root) | `ArchiveHome` (`src/landing/ArchiveHome.tsx`) | `src/landing/` (Obsidian Awakening WebGL + CSS fallback) | Live |
| `#archive-index` | `ArchiveHome` → `GrandIndex` (`src/grand-index/GrandIndex.tsx`) | `src/grand-index/domains.ts` | Live |
| `#/soundtracks` (or `?panel=soundtracks`) | `Soundtracks` → lazy `ListeningRoom` (`src/soundtracks/ListeningRoom.tsx`) | `src/content/soundtracks/catalog.json` (via `src/soundtracks/catalog.ts`), `public/music/tracks/` | Live |
| `#/characters` | `ArchiveHome` → `CharactersShowcase` (`src/grand-index/CharactersShowcase.tsx`) | `src/content/characters.ts` (metadata eager; prose & dossiers lazy) | Live |
| `#/characters/<id>` / `<section>` | `CharactersShowcase` → `Examination` (`src/grand-index/Examination.tsx`) | `src/content/characters/<id>/record.json` + lazy `{biography,abilities,relations}.{en,pt-BR}.md` | Live |
| `#/characters/<id>/dossier` | `CharactersShowcase` → `DossierSurface` (`src/grand-index/DossierSurface.tsx`) | Lazy `dossier.en.md` + lazy `dossierDocument.tsx` (`marked`) | Live |
| `#/history` (`/event-id`, `?era=<era-id>`) | `HistoryPage` (`src/history/HistoryPage.tsx`) | `src/content/history/{eras,events}.json` (via `src/history/timeline.ts`) | Live |
| `#/history/clepsydra`, `/glasswatchers`, `/glassthreaders`, `/glass-sink`, `/crystallink`, `/glass-sink/crystallink` | Lazy [TelemetryTerminal](../src/clepsydra/TelemetryTerminal.tsx) | [Lattice doctrine](../src/clepsydra/doctrine.ts) and [orbital scene](../src/clepsydra/Scene.tsx). The two CrystalLink routes retain the orbital or ground projection. | English |
| `#/systems` | `SystemsEntrance` (`src/systems/SystemsEntrance.tsx`) → `ErodingFolioIndex` (`src/eroding-folio/ErodingFolioIndex.tsx`) | Also embedded in the Grand Index by `SystemsShowcase` | Live |
| `#/systems/shores` and its `/margin`, `/crossing`, `/paths` chapters | `SystemsEntrance` → lazy `Shores` (`src/shores/Shores.tsx`) | Bilingual EN/PT-BR guide, interactive Abyssal and Luminant coast, inline diagrams and a return to the Systems room at `#archive-index` | Live |
| `#/systems/archive`, `/map`, `/read/<topic>` | `SystemsEntrance` → lazy `ArchiveEntry` (`src/infinite-index/ArchiveEntry.tsx`) | Singularity, searchable cosmology map and bilingual EN/PT-BR readings in `src/infinite-index/cosmology.ts` | Live |
| `#/systems/redactory` | `SystemsEntrance` → lazy `Apocachynthion` (`src/apocachynthion/Apocachynthion.tsx`) | Pearl-Spectrum SiNE Dossier Entry, four-wing ledger and persistent rail (`The Dive`, `The Point`, `Library`, `The Book`) | Live |
| `#/systems/redactory?section=dive` (`&lesson=<id>`) | `Apocachynthion` → `Dive` (`src/apocachynthion/dive/`) | `curriculum.ts`, `lesson-copy.ts`, unified hairline diagrams, Synchronization strip | Live |
| `#/systems/redactory/instruments` | `Apocachynthion` → `InstrumentsBench` (`src/apocachynthion/instruments/`) | The Point, an interactive cross-section of the casing, crystal core, Leaf bay and protected register. The original route remains addressable. | Live |
| `#/systems/redactory/library` (`/<pub-id>`) | `Apocachynthion` → `Library` / `AcademyReader` (`src/apocachynthion/library/`) | Open Periodicals Desk (`src/content/library/<id>/`), topic desk filters, outlet hairlines & threaded correspondence | Live |
| `#/systems/redactory/book` | `Apocachynthion` → `BookCompendium` (`src/apocachynthion/library/BookCompendium.tsx`) | Six-plate Reference Compendium (`Ranks`, `Marks`, `Depth`, `Reach`, `Synchronization`, `Institutional Branches`) | Live |
| `#/systems/redactory/anchor` | Lazy `SystemsFallback` (`src/systems/SystemsFallback.tsx`) | `src/content.ts` (`redactorySystem.md` excerpt) | Live |
| `#/systems/divination` / `#/systems/divination/threshold` | `SystemsEntrance` → lazy `Divination` (`src/divination/Divination.tsx`) | Bilingual EN/PT-BR guide (`divinationCopy.tsx`, `constellationCopy.tsx`, `figureCopy.tsx`) with the Church emblem, shared utilities and chapter rail | Live |
| `#/systems/divination/vessel`, `/constellations`, `/covenant` | `Divination` → `Figures` and `Constellations` | Addressable sections on one reading surface with interactive inline SVG figures | Live |
| `#/systems/bloom` (`/threshold`, `/garden`, `/flowers` or `?section=flowers`, `/elementals`, `/lineages`) | `SystemsEntrance` → lazy `Bloom` (`src/bloom/Bloom.tsx`) | Bilingual EN/PT-BR guide (`bloomCopy.tsx`, `gardenCopy.tsx`), `Figures.tsx`, `Garden.tsx`, and interactive `GardenMap.tsx` | Live |
| `/studies/infinite-index/` (dev server only) | `studies/infinite-index/study.tsx` + `study-atlas.tsx` | Procedural comparison studies (`fold`, `leaves`, `tide`, `engraving`, `nacre`, `section`) | Dev-only |
| `/studies/archive-passage/` (dev server only) | `studies/archive-passage/study.tsx` | Archive passage transition studies (`convergence`, `parallax`, `eclipse`) | Dev-only |
| `/studies/shores-passage/` (dev server only) | Standalone HTML files | Shores transition studies (`glass-meridian`, `rising-tide`, `saltfall`) | Dev-only |

## Institutional Marking

The [marking guide](INSTITUTIONAL_MARKING.md) describes the shared chrome, approved symbols and room behavior. The completed four-phase Redactory redesign (Pearl Spectrum shell, Dive diagram unification, The Point, Open Periodicals Library, and The Book compendium) is documented in [the Redactory Overhaul record](history/REDACTORY_OVERHAUL_RECORD.md).

| Module | Responsibility |
| --- | --- |
| `src/chrome/markers/` | Decorative geometry, calibrated rules, tabs, seals and focal ticks |
| `src/chrome/frameState.ts` | Active room contributions to the viewport frame and shared section numbering |
| `src/grand-index/recordMeta.ts` | Stable file identifiers, live positions, year, coordinates, affiliation and capability symbols |
| `src/grand-index/registryFilters.ts` | Nonempty institution, system and anomaly filters from the supplied collection |
| `src/content/classifications.json` | Systems, Anchor types and depths, ranks and other classifications with optional `anchorEmblems`, `redactorMarks` and `reachNotations` |

## Typography & Bundled Assets

- **Font stacks (`src/styles.css` & `index.html`):** Core UI stacks use CSS custom properties `--font-sans: 'Segoe UI', system-ui, -apple-system, sans-serif` and `--font-serif: Georgia, 'Times New Roman', serif`. `index.html` also loads `Cormorant Garamond` from Google Fonts for display accents in `--bloom-display` (`src/bloom/bloom.css`) and `--arc-serif` (`src/infinite-index/archive.css`).
- **Bundled `src/art/` assets:**
  - Approved corporate SVGs: `SiNE-Circular-Emblem.svg`, `SiNE-Principal-Logo.svg`.
  - Bundled legacy WebPs awaiting Archive source approval for migration to the asset pipeline: `bloom.webp`, `divination.webp`, and `redactory.webp` (Systems fallback portals). History artwork now ships through the Asset Pipeline (`history-ardeatus`, `history-grand-index`).
- **Publication derivatives:** Managed via `tools/assets/approved.json` → `public/media/` + `src/images/manifest.json` and rendered through `PublicationImage` (`src/images/publication.tsx`).

## Key Scripts & Windows PowerShell Caveats

- **PowerShell execution policy:** On Windows machines where `npm.ps1` is blocked by execution policy, invoke `npm.cmd` (or `node` directly) instead of `npm`.
- **Verification commands:**
  - `npm run verify` — runs `assets:check`, `content:check`, `tsc --noEmit` (both `tsconfig.json` and `tsconfig.tests.json`), `vite build`, `content:test`, `assets:test`, `archive:test`, and `upscale:test`.
  - `npm test` — runs the headless Chromium Playwright regression suite against `dist/` (no local server required).
  - `npm run test:live` — connection check and responsive screenshots against `http://localhost:5174`.
  - `npm run clean:test-results` — clears `test-results/` to reclaim disk space.
- **`archive:test` in restricted Windows sandboxes:** `tools/archive/sources.test.mjs` uses `node_modules/.cache/` for the isolated Vite build test (no junction required) and skips only the optional junction-escape sub-assertions if `symlink(..., 'junction')` returns `EPERM`.
