# Redactory Overhaul — Completion Record (Phases I–IV)

**Status:** All four phases implemented and verified on `main`.

The standalone charcoal-and-silver Apocachynthion micro-site aesthetic has been retired and replaced by a natively integrated **SiNE Archives — Imperial Obsidian & Wonderwall Pearl Spectrum** optical dossier spanning four first-class wings under `#/systems/redactory`.

## Follow-up revision

The phase table below records the original overhaul. The current rail aligns with the reading area and slides between wings in reading order. The Dive retains its vertical descent. **The Point** replaces the Instruments label and keeps `#/systems/redactory/instruments` for existing links. Its cross-section covers the casing, core, Leaves and register. The 98% purity limit applies to Point-connected Leaf hardware.

The Book now opens directly on the rank symbols, with a shorter explanation for each plate. The Dive and The Book use [one set of Synchronization definitions](../../src/apocachynthion/synchronization.ts) based on *The Redactory Codex* §III.5.A. The descriptions of the instrument and its Scripts follow §VIII.4 and *The Script and Leaf Codex*. Ranks, Marks and the structure of the Margin follow *The Apocachynthion Codex* Parts II, III and V.

The Library keeps full-text search and topic filters. Imperial Civic covers the remaining catalog entries. The collection link and the reader’s contents panel account for the persistent rail on narrow screens.

## Completed Phases

| Phase | Scope | Key Modules & Assets | Status |
| --- | --- | --- | --- |
| **Phase I** | Pearl-Spectrum shell, SiNE Dossier Entry, persistent wing rail, populated 4-wing ledger, and ingestion of 10 previously unused Archive SVGs (Synchronization × 3, Institutional Branches × 6, Monochrome Emblem × 1) through `docs/ASSET_PIPELINE.md`. | `src/apocachynthion/Apocachynthion.tsx`, `apocachynthion.css`, `SystemsEntrance.tsx`, `public/media/apocachynthion-{sync,branch,emblem-monochrome}-*.svg` | Completed & Verified |
| **Phase II** | Dive diagram unification into the frameless hairline grammar (`Pearl White`, `Pale Platinum`, `Ice Aqua`, `Opaline Lilac`, `Alert Crimson`), isometric wireframe hatching, Synchronization notation strip in `DiveSinkingStudy`, and collapsible Anchor precision technical note. | `src/apocachynthion/dive/hammer-drawings.tsx`, `JohnDive.tsx`, `lesson-copy.ts`, `src/apocachynthion/illustrations/{DiveDepth,InteractiveWaterDiagram,DiveSinkingStudy,DiveDrowningStudy}.tsx`, `illustrations.css`, `dive-studies.css` | Completed & Verified |
| **Phase III** | **The Instruments** interactive wireframe Pin Analyzer with Form-Factor switcher (`Pin (Default)`, `Lapel / Ring`, `Implant`) over a locked BrightCrystal core, vertical Exploded View, 98.0% Purity Ceiling (`1156 Perfect Glass Disaster`) field note, slide-out `~1 cm` Leaf chip, Broad vs. Prescriptive SVG with Opaline Lilac Opening Gate, 10-slot Common Quire tray + Articulated Chair Anchor Lens, and Protected Register telemetry with Margin insignia. | `src/apocachynthion/instruments/{InstrumentsBench,PointWireframe,ScriptComparisonSvg}.tsx`, `instruments-data.ts`, `instruments.css` | Completed & Verified |
| **Phase IV** | **The Library** framed as SiNE's Open Periodicals Desk with provenance note, topic desk filters (`ALL`, `PUBLIC SCIENCE`, `CLINICAL & ACADEMY`, `LAW & FORENSICS`, `TRADE & PRESS`), ingestion of *A Correction Concerning the Hammer*, Pearl White typography and Pearl Spectrum collection controls, outlet-specific reader hairlines, threaded correspondence footer, and **The Book** six-plate Reference Compendium (`Ranks`, `Marks`, `Depth`, `Reach`, `Synchronization`, `Institutional Branches`). | `src/content/library/a-correction-concerning-the-hammer/`, `src/apocachynthion/library/{Library,AcademyReader,InscriptionPlate}.tsx`, `periodicals.ts`, `book-plates.ts`, `library.css`, `reader.css`, `book.css` | Completed & Verified |

## Canonical Guardrails Verified

- **Visual System:** Obsidian `#101115`, Pearl White `#F8F7F4`, Pale Platinum `#CDD2DE`, Ice Aqua `#BDEEF0`, Soft Ivory `#F5E9D0`, Opaline Lilac `#E2CBEF`, Alert Crimson `#D9384A`; zero border-radius across UI surfaces.
- **Vocabulary:** Strictly uses **Page**, **Script**, **Leaf**, **Quire / Common Quire**, and **Point** with zero occurrences of retired terminology.
- **Verification:** Validated via `npm run verify` (`assets:check`, `content:check`, `tsc --noEmit`, `vite build`, and unit tests) and headless Chromium Playwright regressions (`tests/apocachynthion.spec.ts`, `tests/library.spec.ts`, `tests/dive-curriculum.spec.ts`) across desktop and phone viewports.
