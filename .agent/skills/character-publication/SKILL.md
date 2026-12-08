---
name: character-publication
description: >-
  Workflow for character freshness checks, staging bilingual examinations and English Complete Dossiers
  in an isolated review directory, previewing at /__review/, and promoting explicitly approved editions.
  Use when adding, updating, translating, or auditing published characters in SiNE Archives.
---

# Character Publication Workflow

Follow [CHARACTER_PUBLICATION.md](../../../CHARACTER_PUBLICATION.md) as the authoritative reference.

## Key Conventions

- **Locale casing:**
  - Character prose filenames and `record.json` localized keys use **`pt-BR`** (`biography.pt-BR.md`, `abilities.pt-BR.md`, `relations.pt-BR.md`, `{ "en": "...", "pt-BR": "..." }`).
  - URL query params and System markdown directories use lowercase **`pt-br`** (`?lang=pt-br`, `src/content/pt-br/`).
- **Schema:** Use `overview.height: { cm: ... }` (not `heightCm`) and `classifications.profiles` (typed capability profiles).
- **Complete Dossier:** Every new character entry must include `dossier.en.md` and `"dossier": ["en"]` in `record.json`. Both interface languages open the English dossier.

## Step-by-Step Procedure

1. **Investigate (read-only):**
   - Check freshness against the private Archive:
     `npm.cmd run archive:check` (or `npm.cmd run archive:check -- <character-id>`)
   - Compare published English dossiers byte-for-byte with Archive originals:
     `npm.cmd run archive:dossier -- <character-id>`
   - Read the Archive's `CANON_AUTHORING_STANDARD.md`, Characters README, authoritative dossier, and governing sources. Never edit canonical Archive files without separate explicit authorization.
2. **Stage in an isolated private copy (never inside this checkout or `The Archive/`):**
   - Copy `dossier.en.md` verbatim into the isolated review directory:
     `npm.cmd run archive:dossier -- --stage "<private-site-dir>" en <character-id>`
   - Author/update `record.json` and the 6 bilingual prose files (`biography`, `abilities`, `relations` × `en`/`pt-BR`) in `<private-site-dir>/src/content/characters/<id>/`.
3. **Preview on loopback:**
   - Run `npm.cmd run review -- "<private-site-dir>" <character-id>` to expose the staged edition under `http://localhost:5174/__review/`.
   - Present the exact candidate files, editorial summary, source SHA-256 fingerprint, disclosure questions, and review link to the author.
4. **Promote only after explicit approval:**
   - Obtain explicit approval of the exact examination text (both languages) and English Complete Dossier.
   - Re-verify the source fingerprint, copy only approved files into `src/content/characters/<id>/`, and update `.character-sources.local.json` only for approved reviews.
   - Validate with `npm.cmd run content:check`, `npm.cmd run content:test`, and `npm.cmd run verify`.
