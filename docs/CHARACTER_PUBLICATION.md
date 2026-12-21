# Character publication

The private Dy’Aspora Archive governs canon. Google Drive and its synchronized workstation copy represent the same Archive. Work directly on main. Vite and local builds read the working tree, including uncommitted edits. Keep private notes, source mappings and original artwork outside publication files. Archive changes alone never change the website.

## Adding a character

1. Ask for a character entry or revision. Edit the website files directly and open `http://localhost:5174/?lang=en#/characters/<slug>`. The Registry and the entry use the same live files.
2. Approve the exact text, dossier and artwork before release. When you request a commit and push, the agent validates the files, commits on `main` and asks “Can I push?” with the exact commit. Only a separate yes starts publication.

Every ordinary character includes an English Complete Dossier. Only `anomaly: "singularity"` entries omit it. Both interfaces open the same dossier, and the Portuguese reader labels its text as English.

### Introducing a new character (lore, imagery, framing & review)

1. **Canonical lore & source mapping:** Choose a stable lowercase hyphenated `<slug>`. Read `CANON_AUTHORING_STANDARD.md`, `Characters/Individual Registry Guide.md`, the authoritative Archive dossier, and any referenced institutions, classifications, or Timeline events. Map `<slug>` in `.character-sources.local.json` and run `npm.cmd run archive:check -- <slug>` and `node tools/archive/check.mjs --overview <slug>` to verify readability and extract structured evidence.
2. **Character artwork (upscaling, Archive & 2:3 portrait crop):**
   - If raw or low-resolution artwork needs upscaling, always start from the untouched original local file path (or drop it onto `Upscale.bat`)—never upscale or import an Antigravity `.user_uploaded/` chat preview, which is downscaled and recompressed. Run [SiNE Upscale](../tools/upscale/README.md) first and inspect the staged PNG master. Obtain separate explicit authorization before writing or replacing files in `The Archive/Artworks/Characters/<Folder>/`.
   - Map `<slug>-hero` and `<slug>-portrait` in `.asset-sources.local.json`. A single widescreen (16:9) master can serve both slots by adding an integer 2:3 `crop` on `<slug>-portrait` in `tools/assets/approved.json` — see [deriving a 2:3 portrait from a wide hero master](ASSET_PIPELINE.md#deriving-a-23-portrait-from-a-wide-169-hero-master).
   - Register the approved SHA-256 hashes in `tools/assets/approved.json`, run `npm.cmd run assets:dry-run` and `npm.cmd run assets:sync`, visually inspect the largest generated portrait WebP, remove any obsolete `public/media/<slug>-*` files reported by `npm.cmd run assets:report`, and verify with `npm.cmd run assets:check`.
3. **Shared registries & character files (`src/content/characters/<slug>/`):**
   - Register any new institutions in `src/content/institutions.json` (adding an `emblem` only once the symbol asset is published) and verify capability IDs in `src/content/classifications.json` and [Institutional Marking](INSTITUTIONAL_MARKING.md).
   - Prepare `record.json`, the six prose Markdown files (`biography.{en,pt-BR}.md`, `abilities.{en,pt-BR}.md`, `relations.{en,pt-BR}.md`), and sync the verbatim English Complete Dossier (`dossier.en.md` + `"dossier": ["en"]` via `npm.cmd run archive:dossier -- --sync <slug>`). Under the current English-only policy, `record.json` accepts plain English strings (automatically mirrored to `pt-br`), while the `.pt-BR.md` prose files must still exist on disk and copy the English prose as fallback until translation is requested.
4. **Framing and live preview**
   - Tune optional `focal`, `mobileFocal`, and `portraitFocal` in `record.json`, plus `.scene-art[data-portrait=<slug>]` (`--portrait-offset`, `--phone-frame`) in `src/grand-index/characters.css` when desktop staging beside the reading column or mobile centering needs adjustment.
   - Inspect the normal character route and Registry with headless Chromium at 1440 × 900 and 390 × 844.
5. **Approval and verification**
   - Present the exact candidate files, artwork SHA-256 hashes and crop, source SHA-256 revision, and disclosure scope for explicit author approval.
   - After approval, verify the source hash, record `reviewedSha256` and `reviewOutcome` in `.character-sources.local.json` and run `npm.cmd run verify` and `npm.cmd test`.

## Operating permissions

| Permission | Agent action |
| --- | --- |
| Investigate | Read canonical and publication material and report findings. Run read-only checks. |
| Prepare | Edit the character files in the working tree. Inspect the ordinary localhost route. |
| Publish | Validate the approved files and follow the [publishing workflow](../AGENTS.md#publishing). |

Ordinary requests are enough to start. The agent runs the checks and prepares the local files. The author reviews the editorial decisions.

- “Check which published characters are outdated compared with the Archive” requests investigation and reports changed, unresolved and unreviewed sources distinctly.
- “I’ve reorganized the Imperial Houses. Investigate which published records are affected” requests a read-only review of the governing sources, shared institution definitions and affected records, even if dossier fingerprints match.
- “Prepare Al’ithia for publication” requests an English examination on localhost unless translation is requested.
- “I’ve retconned Hisui’s abilities. Update her published record according to current canon” requests preparation of a proposed revision and review of its related facts. Present the edition for approval before release.
- “Refresh Le’nore’s Complete Dossier from the Archive” requests a verbatim copy for local inspection. Review any affected examination facts and flag them for a separate edition decision.

## Editorial preparation and approval

1. Check branch, working tree and affected files. Read the Archive’s root README, `CANON_AUTHORING_STANDARD.md`, the Characters README, the current authoritative dossier and any governing passages. Resolve exact sources using the [private mappings](#private-source-mappings-and-recovery). Use [archived website material](../README.md#repository) for editorial history. The Legacy Character Publication Audit is a historical reference whose website inventory predates the per-character publication architecture. The durable method is to lead with the person, show practical effects and limits, then explain the relationships that matter.
2. Compare the current source with the English dossier and both examination editions. Use an earlier canonical revision only when you can verify its provenance. Otherwise compare current canon with the current publication and state that limitation. Inspect the shared institutions and classifications, related published records and approved artwork. Search relevant IDs, terms and relationships in the existing content when governing facts change. Record observed facts, institutional positions, hypotheses and unresolved questions separately in the private review notes.
3. Attach the Complete Dossier in the character folder (omit only for `anomaly: "singularity"` records). Derive Overview, Biography, Abilities and Relations from the current dossier and governing sources. Preserve stable character IDs and let shared facts live in JSON once. Use the approved `hero` and `portrait` IDs in the [asset manifest](../src/images/manifest.json). Use the [asset pipeline](ASSET_PIPELINE.md) for new or replacement artwork (including [deriving a 2:3 portrait from a wide hero master](ASSET_PIPELINE.md#deriving-a-23-portrait-from-a-wide-169-hero-master)). Follow the editorial standard below for every authored language.
4. [Validate and preview](#validation-and-preview) the local edition. Present the exact candidates, an editorial change summary, source revision, disclosure choices, shared-file impacts and open decisions. Identify the scope of the examination text (English-only or bilingual) and English Complete Dossier. Artwork approval applies to the image (and any portrait `crop`). Each translated examination language and the Complete Dossier need explicit approval of their exact text. If a shared field changes both languages, obtain approval for both before committing that field.
5. Recheck the source fingerprint and approved files before recording a revision. Leave the previous baseline in place while any decision is pending. A confirmed no-change review updates only the private map. When authorized, stage only approved paths for Git.

```text
src/content/
  institutions.json
  classifications.json
  characters/
    <character-id>/
      record.json
      biography.en.md
      biography.pt-BR.md
      abilities.en.md
      abilities.pt-BR.md
      relations.en.md
      relations.pt-BR.md
      dossier.en.md        Complete Dossier shared by both interfaces
```

Include the English Complete Dossier file for every new entry.

| Material | Editorial purpose |
| --- | --- |
| Canonical dossier | Read the authoritative account in the Archive and check referenced material when a claim depends on it. |
| Overview | Lead with identity, personality, current circumstances and a defining tension. Use designation for the public title, classification for established capabilities and summary for orientation. Introduce only the institutions the reader needs. |
| Biography | Select formative experiences and show how they shaped decisions, habits and present circumstances. Order events for understanding and preserve established chronology. |
| Abilities | Start with an observable effect before its mechanism. Explain manifestations, conditions, costs, limits and risks. Attribute theories and open questions. Leave unsupported classifications absent and describe relevant non-practitioner skills. |
| Relations | Explain what each relationship means in practice. Distinguish affection, kinship, House membership, employment, service, allegiance and legal standing. |
| Complete Dossier | Copy the full English canonical Markdown into the character folder. Obtain approval of its exact text and disclosure scope. Both interfaces open this edition. |

### English and Brazilian Portuguese

Per [AGENTS.md](../AGENTS.md), author **new** character entries in **English only** unless Portuguese translation is explicitly requested, while preserving existing bilingual copy on already-published characters:

- **`record.json`:** Localized fields (`designation`, `summary`, `overview` string fields, `affiliations[].role`, `classifications.profiles[].*`) accept a plain English string (automatically mirrored to `pt-br`) or an explicit `{ "en": "...", "pt-BR": "..." }` object. Use one shared string for genuinely shared wording such as a proper name or English-only draft.
- **Prose Markdown files:** `tools/content/characters.mjs` requires all six files (`biography.{en,pt-BR}.md`, `abilities.{en,pt-BR}.md`, `relations.{en,pt-BR}.md`) on disk. For English-only new entries, copy the approved English prose into the `.pt-BR.md` files so `pt-br` routes fall back cleanly until translation is requested.

When reviewing or updating bilingual editions, check both languages against the same canon, chronology, degree of certainty and disclosure boundary. Read each as natural prose, then compare claims, names, numbers and relationships across the pair. Preserve established public website wording and consult the [Portuguese glossary](https://github.com/Saiken-Exsydra/sine-archives/blob/4a91322ee39aa573be8ca8c6ac792fc35d717a77/docs/translation-glossary-pt-BR.md) for protected terms, gender and agreement. Where prior glossary guidance and a current website label differ, keep unrelated published labels in place and flag the conflict for the author. Translate reader-facing prose in full. Passage counts and file checks do not establish equivalence.

Use blank lines between paragraphs in Biography, Abilities and Relations. An optional `## Heading` labels the following paragraph. An optional link on its own, after a blank line, attaches to the preceding paragraph. For example, `[Bloom](#/systems/bloom)`. These sections currently display plain paragraph and heading text, with a separate link to Redactory, Divination or Bloom. Write each locale for its own readers and preserve the same published facts and disclosures.

Declare `"dossier": ["en"]` in `record.json` alongside `dossier.en.md`. Both interface languages use the same file. Closing the reader returns to the examination section saved in that history entry, or Overview on a direct visit.

### Complete Dossier reader

Use the full English canonical Markdown as the Complete Dossier. Preserve the entire file, including section order, formatting and annexes. The controls and language label follow the interface language. Overview, Biography, Abilities and Relations provide the shorter bilingual examination. Review all private links, annexes and other disclosure-sensitive material with the author before approving a verbatim release.

### Refreshing a Complete Dossier from the Archive

1. Run `npm run archive:dossier` to compare the published English dossiers with their mapped Archive originals byte for byte. Pass exact character IDs to scope the check, for example `npm run archive:dossier -- lenore-engelmeyer`. The check reports whether the files match and prints the current Archive fingerprint. Exit code 2 means at least one character has no exact copy. Exit code 1 indicates a source or read error. The `archive:check` command tracks the last approved Archive review.
2. Read the mapped dossier and check disclosure scope. Run `npm run archive:dossier -- --sync lenore-engelmeyer` from the checkout to write the exact English bytes into the character folder and add the declaration to its existing record. Supply one or more explicit IDs. This overwrites the selected local dossier editions and leaves review baselines unchanged.
3. Verify the normal character and dossier routes in both languages. Recheck the fingerprint with `npm run archive:dossier -- lenore-engelmeyer`.

[DossierSurface](../src/grand-index/DossierSurface.tsx) requests the English module from the record. [The document renderer](../src/grand-index/dossierDocument.tsx) uses the Marked lexer and renders React elements. HTML is displayed as text. Images display their alternative text. Published links may point to HTTP(S), email, archive hash routes or local headings. Wide tables can scroll horizontally. Review any new Markdown syntax against the proposed edition before publication.

Contents follow the parsed headings in source order. Anchor names retain Unicode letters and numbers and gain numeric suffixes on collision. For example, a second heading named Memória can be linked from the document as `[Memória](#memória-2)`. A contents selection updates the current hash route with `?heading=mem%C3%B3ria-2`. Scrolling updates the highlighted heading without writing history. A shared dossier URL such as `#/characters/<id>/dossier` returns to Overview when opened directly.

The [dossier regression](../tests/dossier.spec.ts) builds a separate English specimen at a nested base, tests it in both interface languages, exercises touch and keyboard navigation, and saves settled screenshots in `test-results/react-review/`.

## Record template

```json
{
  "name": "Public display name",
  "shortName": "Short name",
  "designation": {
    "en": "Public designation",
    "pt-BR": "Designação pública"
  },
  "summary": {
    "en": "A short public summary.",
    "pt-BR": "Um breve resumo público."
  },
  "hero": "replace-with-approved-hero-id",
  "portrait": "replace-with-approved-portrait-id",
  "overview": {}
}
```

- A name, label or summary that is identical in both languages (or authored in English only per the current language policy) can use one string. For localized copy use the `{ "en": "...", "pt-BR": "..." }` pair. `name` and `shortName` are always plain strings.
- Add public facts to `overview` in one place (`src/content/character-publication.ts`). Supported fields are `referenceImperialYear`, `age` (`{ lunarYears, asOfImperialYear, approximate? }`, `{ status: "undefined" }`, or `{ wording, asOfImperialYear? }`), `livedAge`, `apparentAge`, `birth` (`{ imperialYear, date?, approximate?, kind?: "creation" }`), `ageContext`, `livedAgeContext`, `birthplace`, `origin`, `creator`, `height` (`{ cm: number | [min, max], approximate?, context? }`), `residence` (single string/localized object or array), `location`, `nationality` (array), `occupation`, `birthName`, `formerName`, `formalName`, `aliases` (array), and `state`. The renderer supplies localized labels, year notation and units.
- Use `order` to place a record in the Registry. Lower numbers come first. Ties and records without an explicit order sort by ID. Set `"featured": true` on exactly one record across the collection.
- To direct the artwork crop, use CSS `object-position` strings in `focal`, `mobileFocal` or `portraitFocal` (hero and portrait default to `center`, and mobile inherits `focal` when `mobileFocal` is omitted). For per-character wide desktop horizontal offset or portrait-phone horizontal framing in the showcase, configure `.scene-art[data-portrait=<slug>]` (`--portrait-offset`, `--phone-frame`) in `src/grand-index/characters.css`.
- Use `relationships` for a structured connection to another published character, for example `{ "character": "published-character-id", "kind": "family" }`. For people without a published record, keep approved mentions in Relations prose.
- Set `"anomaly": "singularity"` only for unindexed anomaly records (which may omit `dossier` and keep an empty `overview: {}`).

### Institutions and classifications

Register institutions by stable ID in [institutions.json](../src/content/institutions.json). Give each a public `name` and a `category` of `house`, `company`, `religious`, `household` or `other`. A unit can reference its parent institution using `parent`. An optional `record` reserves the stable ID of a future public institution record. Add `emblem` only when the approved symbol is in the public asset manifest.

In the character record, `affiliations` entries pair an `institution` ID with a relationship `kind` (`membership`, `blood-lineage`, `family`, `office`, `service`, `employment`, `association`, or `former-service`), plus optional `branch` and `role`. Set `"primary": true` on the one entry that should identify the primary institution in examination. For a House Seat, use `"kind": "office"` and give its `role` as the House name followed by `Seat`, such as `Wonderwall Seat`. Use the same title in both interface languages. Hisui’s service points to the Wonderwall cadet household, whose parent entry identifies the House.

The Empire has fifteen Imperial Houses. Their official heraldic symbols are House Quills. Consult the relevant House brief, palette and structured specification in `Artworks/Design Systems/` before choosing a publication asset. Register an exact, approved web copy with the `symbol` profile in the existing asset pipeline. Leave `emblem` absent while a House Quill awaits web publication. House Wonderwall and House Engelmeyer each use their original master SVG. Hisui's service entry resolves the cadet household's own identity. Parent links provide editorial context and do not confer a parent's emblem.

[AffiliationInsignia and ArchivalInsignia](../src/grand-index/ExaminationInsignia.tsx) read the validated publication registries and render institutional markings as documented in [docs/INSTITUTIONAL_MARKING.md](INSTITUTIONAL_MARKING.md). AffiliationInsignia displays the relationship kind, localized institution name and that institution's optional approved emblem. ArchivalInsignia keeps systems, Anchor type and depth, rank, Mark and other classifications distinct. A native disclosure opens when a published system summary or Anchor explanation exists. Its link follows the corresponding published Systems route.

Use [classifications.json](../src/content/classifications.json) for reusable public names and optional `insignia` asset IDs with the `symbol` profile. The Archive’s `Artworks/Concepts & Systems/` contains the system logos and the Shallow, Deep and Abyssal Anchor symbols. Register each approved artwork against the classification it represents.

- `classifications.profiles` holds an array of typed capability profiles (`kind`: `redactory`, `divination`, `bloom`, `elemental`, `continuity`, or `exceptional`). Redactory profiles store `anchors: [{ type, depth?, reading?, rank? }]` (validating `type` against `anchorTypes`, `depth` against `anchorDepths`, and `rank` against `redactorRanks` in `classifications.json`; put `rank` on each Anchor when a profile has multiple Anchors), plus optional `tradition`, `rank`, `training`, `mark` (integer `>= 0` or `"open"`), `reach`, `status`, and `restrictions`. Omit fields with no approved value and omit `classifications` when inapplicable.

## Private source mappings and recovery

Ordinary development and deployment use the checked-in publication. Set up the synchronized Archive only on workstations used for editorial review or original artwork processing.

1. Copy [.env.example](../.env.example) to `.env.local`. Use `SINE_ARCHIVE_ROOT="./The Archive"` when the synchronized Archive sits at the website checkout root. It must contain `Characters/` and `Artworks/`. If it is stored elsewhere, set the same variable to its absolute path. Quote the value and use forward slashes on Windows. Environment variables already set in the shell take precedence over the file values. The private folder is excluded from Git and the local website preview.
2. Restore `.asset-sources.local.json` and `.character-sources.local.json` into the website project root from an access-controlled backup. Keep the existing artwork map relative to `Artworks/`. An explicit `SINE_ARTWORKS` overrides the derived artwork directory and continues to work by itself for the artwork pipeline.
3. If the maps were lost, reconstruct the character map using exact paths relative to the Archive root. Confirm the title, active parent directory and authority against the Archive index and governing documentation. Verify the Drive identity and parent when available, especially if same-name copies exist. Historical snapshots, reports and the Experience Lab are reference material. Fully read the synchronized file to confirm availability. If it is missing or moved, verify the exact new location before remapping. If local synchronization is stale or offline, use the verified active Drive file for private editorial reading, report the limitation and resolve the local mapping before recording the review. Rebuild the artwork map from the IDs and SHA-256 values in [approved.json](../tools/assets/approved.json). `Get-FileHash -Algorithm SHA256 -LiteralPath` works with exact filenames on Windows.

```json
{
  "published-character-id": {
    "source": "Characters/Exact Dossier Filename.md"
  }
}
```

### Freshness and approved review

`npm run archive:check` checks all published dossiers and the configured artwork paths. `npm run archive:check -- hisui-kirasagi` checks exact dossier IDs only. Pass more IDs as needed, including a privately mapped candidate for an unpublished character. A missing source is reported beside the results for accessible dossiers.

| Status | Meaning |
| --- | --- |
| `reviewed` | The source bytes match the last approved review. |
| `changed` | The bytes differ. Investigate whether the public edition is affected. |
| `unreviewed` | The source is readable and has no recorded baseline. |
| `unavailable` | Verify the source, restore configuration or check local access and synchronization. |
| `reviewed-no-public-change` | The bytes match an approved decision to keep the current edition. |

The checker reads source bytes and writes nothing. Exit status `1` signals unavailable input or invalid configuration, `2` signals pending review and `0` means each requested check passed. A dossier checksum is a change signal for that file. Institutional sources, rules and the timeline can change independently. Review the governing sources named in each task even if the dossier checksum matches.

After the author approves the review, the agent re-runs the targeted check and compares its hash with the source actually reviewed. Update `reviewedSha256` in `.character-sources.local.json` to that exact hash and set `reviewOutcome` to `publication-updated` after validation, or `no-public-change` for an explicitly approved decision to retain the edition. Older hash-only entries still work. Preserve other mapping entries and verify the result with the targeted check. Keep approval notes and source identity details in private storage. The private map is a lightweight review baseline for a character, while Git records the approved public bytes.

Back up the relative maps privately after each update. Keep a separate recoverable backup of the synchronized Archive as appropriate. On a new machine, clone the repository, install Node.js 22.18 or later and run `npm ci`. Point the new `.env.local` at the synchronized location and restore the two maps. Run `npm run archive:check` and `npm run assets:dry-run` to verify the mappings and exact approved art. With the derived artwork location, relocating the Archive only requires changing `SINE_ARCHIVE_ROOT`. If you use `SINE_ARTWORKS` and move that directory too, update or remove the override. Leave `reviewedSha256` absent if its previously reviewed value is unavailable.

## Validation and preview

### Refreshing an Overview

Use Le’nore’s Overview as the presentation template. The shared fields appear in order as age, birth or creation, birthplace, height, residence and nationality. Fill only those supported for the dated record. The site supplies a localized placeholder for a missing shared value. More details holds the published individual facts, such as apparent age or an additional name. Use occupation for a verified profession or principal role. A hobby, employer, posting or isolated task does not by itself establish an occupation. Additional names, dates and measurements require the relevant identity slot and a meaningful qualification. Keep secondary affiliations in the structured record. Display the primary affiliation once beside the navigation on desktop or within the Overview on phones. The applicable capability profiles follow the personal facts and their disclosure. Different dossier headings or incidental narrative details do not create new Overview rows.

Use `Characters/Individual Registry Guide.md` in the Archive, including its character exceptions and Section 8. Run `npm run archive:check -- <character-id>` to compare the current dossier with the last approved revision. For a local evidence index, run `node tools/archive/check.mjs --overview <character-id>` from the checkout. It reports the same revision fingerprint alongside candidate fields, section titles and line numbers from tables, labeled entries and prose. Keep that output private. Exit code 2 means there is an unreviewed revision. Read the relevant passages in the full dossier and its governing sources. Where the source has moved, resolve its identity before refreshing the private map.

Update the existing `src/content/characters/<character-id>/record.json` in the checkout. Keep personal facts in `overview`, office and other institutional ties in `affiliations`, and capability details in `classifications.profiles`. Store a number, year, relationship or classification once and use the existing bilingual value format `{ "en": "...", "pt-BR": "..." }` for wording that changes between locales. Preserve distinct known values in arrays, such as citizenships and residences. A Redactory profile stores Anchors separately and associates each Anchor with its own assessed depth, reading and rank where applicable. The practitioner Mark belongs to the profile. Bloom, Divination, Elemental, Continuity and exceptional profiles carry their own fields. A profile is optional. When updating a legacy record, replace its old classification fields in the same review.

In the private review note, cite the dossier and governing passages for changed values and log editorial gaps, contradictions, intentional ambiguity, inapplicable attributes and withheld information. Preserve previously approved values while investigating a blank or a conflict. Confirm the scope for affected examination sections and English Complete Dossiers. Include only public-safe data in a proposed publication record. Keep source paths, excerpts, countersigned revisions and reasons for withholding a field outside `src/` and the preview build.

### Checking the live entry

1. Keep `Start-SiNE-Archives.cmd` running. Open `http://localhost:5174/?lang=en#/characters/<character-id>`. Use `lang=pt-br` for the Portuguese interface.
2. Save changes in the checkout. Vite updates the normal site. Use the same URL for revisions and share it with the author.
3. Run `npm run content:check` and verify the rendered entry with Playwright’s bundled headless Chromium. Capture and inspect desktop, phone and Registry screenshots.

Follow the [publishing workflow](../AGENTS.md#publishing) for authorized commits and pushes.

Review Overview, the three prose sections, the Registry and the Complete Dossier from both interface languages. Check direct routes, artwork, keyboard focus, reduced motion and the English text label in the Portuguese reader. The same record format and asset manifests govern the approved checkout. `npm run content:test`, `npm run archive:test` and `npm run assets:test` exercise the authoring checks. `npm run build` runs asset checks, content checks and TypeScript verification before Vite. Run `npm test` after building for the Chromium regressions. Keep original material in the private Archive, and keep originals and review notes outside the publication files and Git.
