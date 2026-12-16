# SiNE Archives — Architecture & Route Map

Quick technical reference for routes, React entry components, content sources, typography, bundled assets, and Windows tooling caveats.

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
| `#/history` | `DomainPage` (`src/grand-index/DomainPage.tsx`) | `src/content/history/{eras,events}.json` (via `src/history/timeline.ts`) | Live |
| `#/systems` | `SystemsEntrance` → `ErodingFolioIndex` (`src/eroding-folio/ErodingFolioIndex.tsx`) | Also embedded in the Grand Index by `SystemsShowcase` | Live |
| `#/systems/shores` and its `/margin`, `/crossing`, `/paths` chapters | `SystemsEntrance` → lazy `Shores` (`src/shores/Shores.tsx`) | English guide for both locales, interactive Abyssal and Luminant coast, inline diagrams and a return to the Systems room at `#archive-index` | Live |
| `#/systems/archive`, `/map`, `/read/<topic>` | `SystemsEntrance` → lazy `ArchiveEntry` (`src/infinite-index/ArchiveEntry.tsx`) | Singularity, searchable cosmology map and English readings for both locales in `src/infinite-index/cosmology.ts` | Live |
| `#/systems/redactory` | `SystemsEntrance` → lazy `Apocachynthion` (`src/apocachynthion/Apocachynthion.tsx`) | Pearl-Spectrum SiNE Dossier Entry, four-wing ledger and persistent rail (`The Dive`, `The Point`, `Library`, `The Book`) | Live |
| `#/systems/redactory?section=dive` (`&lesson=<id>`) | `Apocachynthion` → `Dive` (`src/apocachynthion/dive/`) | `curriculum.ts`, `lesson-copy.ts`, unified hairline diagrams, Synchronization strip | Live |
| `#/systems/redactory/instruments` | `Apocachynthion` → `InstrumentsBench` (`src/apocachynthion/instruments/`) | The Point, an interactive cross-section of the casing, crystal core, Leaf bay and protected register. The original route remains addressable. | Live |
| `#/systems/redactory/library` (`/<pub-id>`) | `Apocachynthion` → `Library` / `AcademyReader` (`src/apocachynthion/library/`) | Open Periodicals Desk (`src/content/library/<id>/`), topic desk filters, outlet hairlines & threaded correspondence | Live |
| `#/systems/redactory/book` | `Apocachynthion` → `BookCompendium` (`src/apocachynthion/library/BookCompendium.tsx`) | Six-plate Reference Compendium (`Ranks`, `Marks`, `Depth`, `Reach`, `Synchronization`, `Institutional Branches`) | Live |
| `#/systems/redactory/anchor` | Lazy `Systems` (`src/Systems.tsx`) | `src/content.ts` (`redactorySystem.md` excerpt) | Live |
| `#/systems/divination` / `#/systems/divination/threshold` | `SystemsEntrance` → lazy `Divination` (`src/divination/Divination.tsx`) | English guide for both locales with the Church emblem, shared utilities and chapter rail | Live |
| `#/systems/divination/vessel`, `/constellations`, `/covenant` | `Divination` → `Figures` and `Constellations` | Addressable sections on one reading surface with interactive inline SVG figures | Live |
| `#/systems/bloom` / `#/systems/bloom/threshold` | `SystemsEntrance` (placeholder threshold) / lazy `Systems` | `src/content/{en,pt-br}/bloom.md` | Threshold WIP; record live |
| `/studies/infinite-index/` (dev server only) | `studies/infinite-index/study.tsx` + `study-atlas.tsx` | Procedural comparison studies (`fold`, `leaves`, `tide`, `engraving`, `nacre`, `section`) | Dev-only |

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

- **Font stacks (`src/styles.css`):** Standardized on system stacks via CSS custom properties `--font-sans: 'Segoe UI', system-ui, -apple-system, sans-serif` and `--font-serif: Georgia, 'Times New Roman', serif` (the Apocachynthion Academy defines `--academy-serif` locally). No external web fonts are loaded.
- **Bundled `src/art/` assets:**
  - Approved corporate SVGs: `SiNE-Circular-Emblem.svg`, `SiNE-Principal-Logo.svg`.
  - Bundled WebPs awaiting Archive source approval for migration to the asset pipeline: `ardeatus.webp` (History), `bloom.webp`, `divination.webp`, and `redactory.webp` (Systems portals).
- **Publication derivatives:** Managed via `tools/assets/approved.json` → `public/media/` + `src/images/manifest.json` and rendered through `PublicationImage` (`src/images/publication.tsx`).

## Key Scripts & Windows PowerShell Caveats

- **PowerShell execution policy:** On Windows machines where `npm.ps1` is blocked by execution policy, invoke `npm.cmd` (or `node` directly) instead of `npm`.
- **Verification commands:**
  - `npm run verify` — runs `assets:check`, `content:check`, `tsc --noEmit` (both `tsconfig.json` and `tsconfig.tests.json`), `vite build`, `content:test`, `assets:test`, and `archive:test`.
  - `npm test` — runs the headless Chromium Playwright regression suite against `dist/` (no local server required).
  - `npm run test:live` — connection check and responsive screenshots against `http://localhost:5174`.
  - `npm run clean:test-results` — clears `test-results/` to reclaim disk space.
- **`archive:test` in restricted Windows sandboxes:** `tools/archive/sources.test.mjs` uses `node_modules/.cache/` for the isolated Vite build test (no junction required) and skips only the optional junction-escape sub-assertions if `symlink(..., 'junction')` returns `EPERM`.
