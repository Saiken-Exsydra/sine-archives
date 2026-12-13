---
name: asset-pipeline
description: >-
  Procedure for registering, syncing, verifying, and rendering approved publication imagery through
  the SiNE Asset Pipeline (approved.json, public/media/, src/images/manifest.json, and PublicationImage).
  Use when adding, replacing, or auditing website artwork, portraits, heroes, covers, or House symbols.
---

# SiNE Asset Pipeline Workflow

Follow [ASSET_PIPELINE.md](../../../ASSET_PIPELINE.md) as the authoritative reference.

## Rules

- Keep private originals in `The Archive/Artworks/` and local mappings in `.asset-sources.local.json` (both gitignored).
- Never commit unapproved or raw originals into `public/media/` or `src/art/`.
- Four legacy WebPs (`ardeatus.webp`, `bloom.webp`, `divination.webp`, `redactory.webp`) and two approved corporate SVGs (`SiNE-Circular-Emblem.svg`, `SiNE-Principal-Logo.svg`) remain in `src/art/`; all other publication imagery goes through the pipeline.
- Render publication assets via `PublicationImage` (`src/images/publication.tsx`) and keep section navigation independent of image decoding.

## Commands

Run with `npm.cmd` on Windows PowerShell if `npm.ps1` is blocked:

1. **Register approval:** Add the asset entry (`id`, `profile`: `thumbnail` | `portrait` | `hero` | `illustration` | `symbol` | `background`, SHA-256 checksum, and options) to `tools/assets/approved.json` and map its Archive-relative path in `.asset-sources.local.json`.
2. **Dry run:** `npm.cmd run assets:dry-run` — verify source resolution and planned derivatives without writing.
3. **Sync derivatives:** `npm.cmd run assets:sync` — generate responsive WebP/SVG outputs in `public/media/` and update `src/images/manifest.json`.
4. **Inspect & verify:**
   - `npm.cmd run assets:report` — review generated sizes and profiles.
   - `npm.cmd run assets:check` — verify manifest and committed files match `approved.json`.
   - `npm.cmd run assets:test` — run pipeline unit tests.

## Single-Master 16:9 → Hero + Portrait Crop

1. Always start from the untouched original file path (or drop it onto `Upscale.bat`)—never upscale or import an Antigravity `.user_uploaded/` chat preview, which is downscaled and recompressed. Stage raw/low-res character art through `tools/upscale/README.md` (`node tools/upscale/cli.mjs --json ...`) and inspect the upscaled PNG master.
2. Obtain explicit user authorization before writing/replacing masters in `The Archive/Artworks/`, then map both `<slug>-hero` and `<slug>-portrait` to that single master in `.asset-sources.local.json`.
3. Register the approved SHA-256 for both entries in `tools/assets/approved.json`, adding an integer 2:3 `"crop": { "left", "top", "width", "height" }` on the `portrait` entry (coordinates within the auto-oriented source, centered on the subject with headroom).
4. Run `npm.cmd run assets:dry-run` and `npm.cmd run assets:sync`, visually inspect the largest generated portrait WebP in `public/media/`, and refine `crop` if needed.
5. Run `npm.cmd run assets:report`, remove only obsolete `<slug>-*` files from `public/media/`, and verify with `npm.cmd run assets:check`.
6. Tune `focal` / `mobileFocal` / `portraitFocal` in `record.json` or `.scene-art[data-portrait=<slug>]` (`--portrait-offset`, `--phone-frame`) in `src/grand-index/characters.css` if needed, inspect desktop (`1440 × 900`), mobile (`390 × 844`), and Registry (`1440 × 900`) screenshots in headless Chromium, then run `npm.cmd run clean:test-results` and `npm.cmd run verify`.
