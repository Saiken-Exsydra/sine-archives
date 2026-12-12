---
name: character-publication
description: >-
  Workflow for character freshness checks, artwork preparation, staging examinations and English Complete Dossiers
  in an isolated review directory, previewing at /__review/, and promoting explicitly approved editions.
  Use when adding, updating, translating, or auditing published characters in SiNE Archives.
---

# Character Publication Workflow

Follow [CHARACTER_PUBLICATION.md](../../../CHARACTER_PUBLICATION.md) as the authoritative reference, and use [asset-pipeline](../asset-pipeline/SKILL.md) alongside [tools/upscale/README.md](../../../tools/upscale/README.md) for character imagery.

## Key Conventions

- **Language policy (English-only default):**
  - Author all **new** character entries in **English only** unless Portuguese translation is explicitly requested. Preserve existing bilingual wording on already-published characters.
  - In `record.json`, localized fields (`designation`, `summary`, `overview.*`, `affiliations[].role`, `classifications.profiles[].*`) accept **plain English strings** (automatically mirrored to `pt-br`) or `{ "en": "...", "pt-BR": "..." }`.
  - `tools/content/characters.mjs` still requires all six prose files (`biography.{en,pt-BR}.md`, `abilities.{en,pt-BR}.md`, `relations.{en,pt-BR}.md`) on disk. For English-only new entries, copy the approved English prose into the `.pt-BR.md` files as the `pt-br` fallback.
- **Locale casing:**
  - Character prose filenames and localized JSON keys use **`pt-BR`**.
  - URL query params and System markdown directories use lowercase **`pt-br`** (`?lang=pt-br`, `src/content/pt-br/`).
- **Schema:** Use `overview.height: { cm: ... }` (not `heightCm`), `classifications.profiles` (typed capability profiles), and register any new institutions or symbols in `src/content/institutions.json` / `src/content/classifications.json`.
- **Complete Dossier:** Every ordinary character entry must include `dossier.en.md` and `"dossier": ["en"]` in `record.json`. Both interface languages open the English dossier. Only `anomaly: "singularity"` records omit `dossier`.

## Step-by-Step Procedure

1. **Investigate (read-only):**
   - Check freshness against the private Archive:
     `npm.cmd run archive:check` (or `npm.cmd run archive:check -- <character-id>`)
   - Extract structured overview evidence if needed: `node tools/archive/check.mjs --overview <character-id>`
   - Compare published English dossiers byte-for-byte with Archive originals:
     `npm.cmd run archive:dossier -- <character-id>`
   - Read the Archive's `CANON_AUTHORING_STANDARD.md`, `Characters/Individual Registry Guide.md`, authoritative dossier, and governing sources. Never edit canonical Archive files without separate explicit authorization.
2. **Prepare character artwork & portrait crop (if adding or replacing art):**
   - Upscale raw/low-res art via `tools/upscale/cli.mjs`, inspect the staged PNG master, and obtain explicit authorization before writing/replacing masters in `The Archive/Artworks/Characters/<Folder>/`.
   - Map `<slug>-hero` and `<slug>-portrait` in `.asset-sources.local.json` and register SHA-256 hashes in `tools/assets/approved.json`. If a single 16:9 hero master supplies both slots, add an integer 2:3 `"crop": { "left", "top", "width", "height" }` on `<slug>-portrait` (see `ASSET_PIPELINE.md`).
   - Run `npm.cmd run assets:dry-run` and `npm.cmd run assets:sync`, inspect the generated portrait WebP, delete obsolete `public/media/<slug>-*` files reported by `npm.cmd run assets:report`, and run `npm.cmd run assets:check`.
3. **Stage in an isolated private copy (never inside this checkout or `The Archive/`):**
   - Copy `dossier.en.md` verbatim into the isolated review directory (omit for `anomaly: "singularity"`):
     `npm.cmd run archive:dossier -- --stage "<private-site-dir>" en <character-id>`
   - Author/update `record.json` (including `focal`, `mobileFocal`, `portraitFocal`) and the 6 prose files (`biography`, `abilities`, `relations` × `en`/`pt-BR`) in `<private-site-dir>/src/content/characters/<id>/`, plus `.scene-art[data-portrait=<id>]` (`--portrait-offset`, `--phone-frame`) in `src/grand-index/characters.css` if needed.
4. **Preview on loopback & inspect visually:**
   - Run `npm.cmd run review -- "<private-site-dir>" <character-id>` to expose the staged edition under `http://localhost:5174/__review/`.
   - Capture and inspect desktop (`1440 × 900`), mobile (`390 × 844`), and Registry (`1440 × 900`) screenshots in headless Playwright Chromium.
   - Present the exact candidate files, artwork hashes/crop, editorial summary, source SHA-256 fingerprint, disclosure questions, and review link to the author.
5. **Promote only after explicit approval:**
   - Obtain explicit approval of the exact examination text (all authored languages), artwork/crop, and English Complete Dossier.
   - Re-verify the source fingerprint, copy only approved files into `src/content/characters/<id>/`, update `.character-sources.local.json` only for approved reviews, and run `npm.cmd run review -- --clear` and `npm.cmd run clean:test-results`.
   - Validate with `npm.cmd run content:check`, `npm.cmd run content:test`, `npm.cmd run verify`, and `npm.cmd test`.
