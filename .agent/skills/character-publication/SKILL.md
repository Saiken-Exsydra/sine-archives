---
name: character-publication
description: >-
  Workflow for character freshness checks, artwork preparation, editing examinations and English Complete Dossiers directly in the checkout, and checking normal localhost routes.
  Use when adding, updating, translating, or auditing published characters in SiNE Archives.
---

# Character Publication Workflow

Follow [docs/CHARACTER_PUBLICATION.md](../../../docs/CHARACTER_PUBLICATION.md) as the authoritative reference, and use [asset-pipeline](../asset-pipeline/SKILL.md) alongside [tools/upscale/README.md](../../../tools/upscale/README.md) for character imagery.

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
   - Never upscale or import an Antigravity `.user_uploaded/` chat preview (downscaled and recompressed)—always use the untouched original local file path or `Upscale.bat`. Upscale raw/low-res art via `tools/upscale/cli.mjs`, inspect the staged PNG master, and obtain explicit authorization before writing/replacing masters in `The Archive/Artworks/Characters/<Folder>/`.
   - Map `<slug>-hero` and `<slug>-portrait` in `.asset-sources.local.json` and register SHA-256 hashes in `tools/assets/approved.json`. If a single 16:9 hero master supplies both slots, add an integer 2:3 `"crop": { "left", "top", "width", "height" }` on `<slug>-portrait` (see `docs/ASSET_PIPELINE.md`).
   - Run `npm.cmd run assets:dry-run` and `npm.cmd run assets:sync`, inspect the generated portrait WebP, delete obsolete `public/media/<slug>-*` files reported by `npm.cmd run assets:report`, and run `npm.cmd run assets:check`.
3. **Edit the working tree directly**
   - Create or update `src/content/characters/<id>/record.json` and all six prose files. Map the source in `.character-sources.local.json`. After checking disclosure scope, run `npm.cmd run archive:dossier -- --sync <id>` for the English dossier. This replaces the selected website dossier with the Archive bytes.
4. **Check the normal site**
   - Open `http://localhost:5174/?lang=en#/characters/<id>` and the `pt-br` equivalent. Verify all sections and the dossier. Inspect headless Chromium screenshots of desktop (1440 × 900), phone (390 × 844) and Registry.
   - Share the live URL, exact edition scope, artwork hash and crop, source fingerprint and disclosure decisions.
5. **Record approved editions**
   - Verify the author approved the exact examination languages, dossier and artwork. Recheck the source hash before updating the private baseline.
   - Run `npm.cmd run verify` and `npm.cmd test`. Follow AGENTS.md for authorized commits and pushes.
