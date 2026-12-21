# Content Pipelines

Single quick-reference hub for adding, updating, previewing, and retiring content in **SiNE Archives** without editing TypeScript components.

## Content Map

| Domain | Source of truth | Loader (do not edit for content) | Status lifecycle | Validator |
| --- | --- | --- | --- | --- |
| **History Timeline** | [src/content/history/eras.json](../src/content/history/eras.json) · [events.json](../src/content/history/events.json) | [src/history/timeline.ts](../src/history/timeline.ts) · [history-publication.ts](../src/content/history-publication.ts) | `published` · `draft` · `retired` | `tools/content/history.mjs` |
| **Apocachynthion Library** | `src/content/library/<id>/record.json` + `en.md` (+ optional `pt-br.md`) | [src/content/library.ts](../src/content/library.ts) · [library-publication.ts](../src/content/library-publication.ts) | `published` · `draft` · `retired` | `tools/content/library.mjs` |
| **Soundtracks** | [src/content/soundtracks/catalog.json](../src/content/soundtracks/catalog.json) + `public/music/tracks/<id>.mp3` | [src/soundtracks/catalog.ts](../src/soundtracks/catalog.ts) · [soundtracks-publication.ts](../src/content/soundtracks-publication.ts) | `published` · `draft` · `retired` | `tools/content/soundtracks.mjs` |
| **Characters** | `src/content/characters/<id>/` + [institutions.json](../src/content/institutions.json) + [classifications.json](../src/content/classifications.json) | [src/content/characters.ts](../src/content/characters.ts) · [character-publication.ts](../src/content/character-publication.ts) | Live `#/characters/<id>` ([CHARACTER_PUBLICATION.md](CHARACTER_PUBLICATION.md)) | `tools/content/characters.mjs` |
| **Imagery & Covers** | [tools/assets/approved.json](../tools/assets/approved.json) + `The Archive/Artworks/` | [src/images/manifest.json](../src/images/manifest.json) · [publication.tsx](../src/images/publication.tsx) | Approved manifest ([ASSET_PIPELINE.md](ASSET_PIPELINE.md)) | `tools/assets/cli.mjs` |

All four content validators run together via:

```powershell
npm.cmd run content:check
```

Unit tests for all content loaders run via:

```powershell
npm.cmd run content:test
```

---

## Lifecycle & Preview Rules (`published` · `draft` · `retired`)

History events, Library publications, and Soundtracks share the `status` field defined in [src/content/status.ts](../src/content/status.ts):

- **`"published"`** — Live on the site, included in production builds (`vite build`), and valid targets for internal links.
- **`"draft"`** — Automatically visible when running the local dev server (`npm.cmd run dev` at `http://localhost:5174`), and automatically excluded from production builds. Use this to preview changes locally before releasing.
- **`"retired"`** — Hidden from both dev and production builds, while kept in JSON/Markdown for canon continuity and easy restoration. Add optional `retiredNote` and `retiredAt` fields to record why an entry was retired.
  - Retired entries are still schema-validated so they never silently break.
  - Any **`published`** History event that links to a retired or missing character/library/event ID fails `npm.cmd run content:check`.

---

## Language Policy

Per [AGENTS.md](../AGENTS.md), author all new entries in **English only** unless Portuguese translation is explicitly requested:

- **Characters**: `record.json` accepts plain English strings (automatically mirrored to `pt-br`), while `biography.pt-BR.md`, `abilities.pt-BR.md`, and `relations.pt-BR.md` are still required on disk (copy the English prose as fallback until translation is requested) alongside `dossier.en.md`. See [CHARACTER_PUBLICATION.md](CHARACTER_PUBLICATION.md).
- **History**: English fields in `events.json` / `eras.json`, with optional `"pt-BR"` localization objects supported by the schema.
- **Library**: `en.md` + `editions.en` in `record.json` are required. Omit `pt-br.md` and `editions["pt-br"]` for new entries; the loader automatically falls back to English on `?lang=pt-br` routes.
- **Soundtracks**: `subtitle`, `mood`, and `summary` accept either a plain English string (automatically mirrored to `pt-br`) or `{ "en": "...", "pt-br": "..." }`.

---

## Common Workflows

### 1. Add or Edit a History Timeline Node

1. Open [src/content/history/events.json](../src/content/history/events.json).
2. Add or update an entry in chronological order with a unique lowercase hyphenated `id`, an `era` matching [eras.json](../src/content/history/eras.json), and `"status": "draft"` (or `"published"`):
   ```json
   {
     "id": "example-accord",
     "status": "draft",
     "era": "long-green",
     "year": "IY 1565",
     "shortYear": "1565",
     "title": "Example Accord",
     "category": "Imperial Law",
     "teaser": "One-sentence summary shown on the timeline rail.",
     "summary": [
       "First paragraph of the inspector record.",
       "Second paragraph with context."
     ],
     "significance": "Why this event matters to modern Synus.",
     "links": [
       { "label": "Al’ithia Wonderwall · Record", "href": "#/characters/alithia-wonderwall" }
     ]
   }
   ```
3. Optional: add `"image": { "asset": "<manifest-id>", "alt": "...", "caption": "...", "fit": "cover" }`. The `asset` ID must exist in [src/images/manifest.json](../src/images/manifest.json).
4. Run `npm.cmd run content:check` and inspect `http://localhost:5174/#/history`.
5. Flip `"status"` to `"published"` when ready to release.

### 2. Retire a History Timeline Node

1. Locate the node in [src/content/history/events.json](../src/content/history/events.json).
2. Change `"status"` to `"retired"` and add a `"retiredNote"` (and optional `"retiredAt"` date):
   ```json
   "status": "retired",
   "retiredAt": "2026-12-09",
   "retiredNote": "Consolidated into the Second Ledger Collapse node."
   ```
3. Run `npm.cmd run content:check` to ensure no `published` node links to the retired ID.

### 3. Add or Retire a Library Publication

1. Create a lowercase hyphenated directory `src/content/library/<slug>/`.
2. Add `record.json` and `en.md` (plus `pt-br.md` + `editions["pt-br"]` only if translating):
   ```json
   {
     "status": "draft",
     "editions": {
       "en": {
         "title": "Treatise Title",
         "description": "One-line subtitle for the catalog and reader.",
         "attribution": "The Apocachynthion · Section Name",
         "keywords": ["redactory", "syntax"]
       }
     }
   }
   ```
   > **Note:** `index-theorem` is the foundational Library entry and must remain `"published"`.
3. Run `npm.cmd run content:check` and preview at `http://localhost:5174/#/systems/redactory/library/<slug>`.
4. To retire an entry later, set `"status": "retired"` and `"retiredNote"` in its `record.json`.

### 4. Add or Retire a Soundtrack

1. Register its cover artwork through the [Asset Pipeline](ASSET_PIPELINE.md) so its ID exists in [src/images/manifest.json](../src/images/manifest.json).
2. Place the audio file at `public/music/tracks/<id>.mp3` matching the track's `id`.
3. Add the track entry to [src/content/soundtracks/catalog.json](../src/content/soundtracks/catalog.json) (plain English strings are allowed for `subtitle`, `mood`, and `summary`).
4. Run `npm.cmd run content:check` and preview at `http://localhost:5174/#/soundtracks`.
5. To retire a track, set `"status": "retired"` and `"retiredNote"` in `catalog.json` (retired tracks do not require an `.mp3` file in `public/music/tracks/`).

---

## Pre-Push Validation

Before asking to push on `main`, run the full verification suite:

```powershell
npm.cmd run verify
npm.cmd test
```
