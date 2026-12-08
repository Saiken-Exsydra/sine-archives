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

1. **Register approval:** Add the asset entry (`id`, `profile`: `hero` | `portrait` | `symbol` | `cover` | `editorial`, SHA-256 checksum, and options) to `tools/assets/approved.json` and map its Archive-relative path in `.asset-sources.local.json`.
2. **Dry run:** `npm.cmd run assets:dry-run` — verify source resolution and planned derivatives without writing.
3. **Sync derivatives:** `npm.cmd run assets:sync` — generate responsive WebP/SVG outputs in `public/media/` and update `src/images/manifest.json`.
4. **Inspect & verify:**
   - `npm.cmd run assets:report` — review generated sizes and profiles.
   - `npm.cmd run assets:check` — verify manifest and committed files match `approved.json`.
   - `npm.cmd run assets:test` — run pipeline unit tests.
