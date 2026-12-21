---
name: content-authoring
description: >-
  Procedure for adding, editing, previewing, validating, and retiring History Timeline nodes,
  Apocachynthion Library publications, and Soundtracks in SiNE Archives. Use whenever modifying
  timeline eras/events, Library papers, or soundtrack entries. For characters use character-publication;
  for images use asset-pipeline.
---

# SiNE Content Authoring Workflow

Follow [docs/CONTENT_PIPELINES.md](../../../docs/CONTENT_PIPELINES.md) as the authoritative reference.

## Boundaries

- **Characters** follow [.agent/skills/character-publication/SKILL.md](../character-publication/SKILL.md) and [docs/CHARACTER_PUBLICATION.md](../../../docs/CHARACTER_PUBLICATION.md) (normal localhost routes).
- **Artwork / covers / portraits** follow [.agent/skills/asset-pipeline/SKILL.md](../asset-pipeline/SKILL.md) and [docs/ASSET_PIPELINE.md](../../../docs/ASSET_PIPELINE.md).
- **History, Library, and Soundtracks** live directly under `src/content/` and require **zero TypeScript edits** for content updates.
- **Language Policy:** Author new content in **English only** unless the author explicitly asks for Portuguese translation.

## Lifecycle States

- `"published"` — Visible in both dev and production builds, and valid link targets.
- `"draft"` — Visible on the local dev server (`http://localhost:5174`), excluded from production builds (`vite build`).
- `"retired"` — Hidden everywhere while kept in JSON/Markdown with optional `retiredNote` and `retiredAt` for canon reference. Never hard-delete retired entries unless explicitly asked.

## Step-by-Step

1. **Locate the source file:**
   - History: `src/content/history/eras.json` and `src/content/history/events.json`
   - Library: `src/content/library/<slug>/record.json` + `en.md` (omit `pt-br.md` for English-only entries; English fallback is automatic)
   - Soundtracks: `src/content/soundtracks/catalog.json` + `public/music/tracks/<slug>.mp3`
2. **Edit or retire cleanly:**
   - Use lowercase hyphenated slugs (`^[a-z0-9]+(?:-[a-z0-9]+)*$`).
   - When adding uncertain or in-progress items, default to `"status": "draft"` unless the author asks to publish immediately.
   - When retiring an item, set `"status": "retired"` and record `"retiredNote"` (plus `"retiredAt"`).
   - Ensure any referenced `image.asset` or `cover` exists in `src/images/manifest.json`, and any History `links[].href` points to a real published route/ID.
3. **Validate:** Run `npm.cmd run content:check` (and `npm.cmd run content:test` if schema/loader behavior changed).
4. **Preview & release:** Let the author inspect on `http://localhost:5174` (or run headless Playwright checks per `browser-visual-review` if visual verification is needed). Before committing/pushing, follow [.agent/skills/publish-main/SKILL.md](../publish-main/SKILL.md) (`npm.cmd run verify`, `npm.cmd test`, and the mandatory `"Can I push?"` confirmation).
