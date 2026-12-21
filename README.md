# SiNE Archives

[SiNE Archives](https://www.sinearchives.org/) is a bilingual website for the characters, history, and systems of the SiNE setting. Develop and commit on `main`. Cloudflare Pages builds every push to `main` and publishes successful builds.

## Direction

The [Imperial Obsidian design philosophy](docs/DESIGN_PHILOSOPHY.md) governs visual and interaction decisions for the website. The [Pearl Spectrum guide](docs/DESIGN_PHILOSOPHY.md#pearl-spectrum-in-practice) records the four implemented surfaces and how to apply their principles in future interface work. The Grand Index Systems exhibition is part of Phase IV. Phase V was cancelled. The dedicated Redactory experience begins with the Apocachynthion Threshold.

## Explore SiNE Archives

The [Infinite Index roadmap and checkpoint record](docs/INFINITE_INDEX.md) documents the Eroding Folio at `#/systems`, the link to The Shores and the Apocachynthion page handoff.

Explore Redactory, Divination, and Bloom in English or Brazilian Portuguese. Select Redactory in [Systems](http://localhost:5174/#/systems) to enter the Pearl-Spectrum [Redactory Dossier](http://localhost:5174/#/systems/redactory). Four integrated wings anchor the room: **The Dive** scrolls directly below the entry header, **The Point** (`#/systems/redactory/instruments`) opens an interactive cross-section of a Redactor’s instrument, **The Library** (`#/systems/redactory/library`) hosts SiNE's Open Periodicals Desk with 1568 IC correspondence, and **The Book** (`#/systems/redactory/book`) decodes Ranks, Marks, Depth, Reach, Synchronization, and Institutional Branches across six reference plates. See the [Redactory Overhaul completion record](docs/history/REDACTORY_OVERHAUL_RECORD.md). The existing [Anchor record](http://localhost:5174/#/systems/redactory/anchor) retains its direct URL.

Visitors enter through Obsidian Awakening. A single ripple crosses the obsidian from the central emblem, followed by the wordmark, motto, navigation and Index link. The Grand Index opens below the entrance with Characters at its center, Systems to the left and History to the right.

The [Dive lesson](http://localhost:5174/#/systems/redactory?section=dive) follows John’s first exercise from a metal hammer to a safe return. Its illustrations introduce the reusable [Academy educational illustration standards](docs/APOCACHYNTHION_ILLUSTRATIONS.md).

## Source material

The private Dy’Aspora Archive contains the canonical dossiers and governing sources. The [Redactory Academy Experience Lab](https://drive.google.com/drive/folders/1FE6HmV2ajz02Or79rc95Nyd-A8wmICrN) contains reference copies. The [character publication guide](docs/CHARACTER_PUBLICATION.md) covers editorial review, approved editions, local Archive configuration and recovery. The site runs from the checked-in publication files.

## Run locally

On Windows, **Start-SiNE-Archives.cmd** starts the local server. It installs dependencies on first use. If this checkout is already running, the launcher shows the server address and waits for a keypress. Open that address in your browser. The launcher reports a port conflict if another application owns port 5174.

Use `http://localhost:5174` for local development. Vite serves [character edits](docs/CHARACTER_PUBLICATION.md#validation-and-preview) directly at `http://localhost:5174/?lang=en#/characters/<slug>` alongside all other changes.

For visual review, use Playwright’s bundled headless Chromium in an isolated browser context. To review the [development replay](http://localhost:5174/?replay=1#/), wait for the emblem, then move the simulated pointer with Playwright. A completed visit is remembered on refresh. The replay link resets that visit, and the browser’s reduced-motion preference still takes precedence.

From a terminal with Node.js 22.18 or later and npm, run:

```sh
npm ci
npm run dev
```

Edit components, navigation, and styles in `src/`. The six System Markdown records in `src/content/en/` and `src/content/pt-br/` supply the Systems study. Character editions live in `src/content/characters/`. Bundled artwork lives in `src/art/` and responsive publication derivatives in `public/media/`.

Run `npm run test:install` to install Playwright’s bundled Chromium. With the local server running, `npm run test:live` verifies the connection and captures desktop and phone screenshots under `test-results/live-browser/`. Open those image files to inspect the rendered result. For full validation, run `npm run verify` (build, type checks across `src/`, `tests/`, and `studies/`, and unit tests including `upscale:test`) and `npm test` (headless Chromium regressions against `dist/`). Run `npm run clean:test-results` to clear local capture artifacts. [Browser testing policy](AGENTS.md#non-intrusive-browser-testing) · [Architecture & route map](docs/ARCHITECTURE.md)

## Repository

The [SiNE Asset Pipeline](docs/ASSET_PIPELINE.md) manages approved responsive imagery. Its [image delivery guide](docs/ASSET_PIPELINE.md#image-delivery) covers ordinary illustrations, responsive slots, Motion environments, and preparing artwork for an imminent selection. A fresh clone includes the public derivatives needed to run and build the site.

Open **SiNE Archives REPO** to work on the website. On the authoring workstation, the synchronized `The Archive/` folder sits beside `src/` and `public/`. The local setting `SINE_ARCHIVE_ROOT` points to `./The Archive`. The Archive stays private and outside Git and the website build. Commit locally on `main` and follow the [chat approval workflow](AGENTS.md#publishing) before pushing to production.

The [archived Astro website snapshot](https://github.com/Saiken-Exsydra/sine-archives/tree/4a91322ee39aa573be8ca8c6ac792fc35d717a77) is preserved in the history of `main`. The separate local checkout is named **SiNE Archives REPO - Outdated**. To read the archived Systems page, run this from the website checkout.

```powershell
git show 4a91322ee39aa573be8ca8c6ac792fc35d717a77:src/pages/systems/index.astro
```

The website keeps its bundled runtime illustrations in `src/art/` (`bloom.webp`, `divination.webp`, `redactory.webp`, and the two corporate SVG marks) and its approved publication derivatives in `public/media/`.

### Documentation

| Document | Purpose |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Repository invariants, workflows, and push approval rules |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Directory map, hash routes, entry components, typography, and scripts |
| [docs/DESIGN_PHILOSOPHY.md](docs/DESIGN_PHILOSOPHY.md) | Imperial Obsidian geometry, materials, and Pearl Spectrum precedents |
| [docs/INSTITUTIONAL_MARKING.md](docs/INSTITUTIONAL_MARKING.md) | Shared chrome primitives, approved symbols, and Registry filters |
| [docs/MOTION_ARCHITECTURE.md](docs/MOTION_ARCHITECTURE.md) | Motion tokens, transitions, shaders, and Playwright replay guides |
| [docs/INFINITE_INDEX.md](docs/INFINITE_INDEX.md) | Eroding Folio Systems entrance, The Archive, and The Shores |
| [docs/CONTENT_PIPELINES.md](docs/CONTENT_PIPELINES.md) | History, Library, and Soundtrack authoring and lifecycle rules |
| [docs/CHARACTER_PUBLICATION.md](docs/CHARACTER_PUBLICATION.md) | Character authoring, dossier sync, and editorial approval workflow |
| [docs/ASSET_PIPELINE.md](docs/ASSET_PIPELINE.md) | Approved imagery registration, responsive syncing, and `PublicationImage` |
| [docs/APOCACHYNTHION_ILLUSTRATIONS.md](docs/APOCACHYNTHION_ILLUSTRATIONS.md) | Academy SVG diagrams, interactive water figures, and Library embeds |
| [tools/upscale/README.md](tools/upscale/README.md) | Local GPU upscaler CLI and staging workflow |

## Archive index and visual identity

[Institutional Marking](docs/INSTITUTIONAL_MARKING.md) explains the archive’s file numbers, seals, live Registry filters and shared reading folios.

The root URL and `#/` open Obsidian Awakening. Move the pointer, touch the surface, or scroll to awaken the Circular Emblem. Keyboard navigation and reduced motion give immediate access. Select **Index** or **Índice** to reach the Grand Index. Hover at an edge to see the adjacent domain. Select its name, swipe horizontally, or use the arrow keys within the index to move across. Follow a domain link to open its reading page.

`#archive-index` opens the exhibition directly. The ordered registry in `src/grand-index/domains.ts` pairs each independent showcase with its reading route. `#/systems` opens the Eroding Folio Infinite Index (The Archive, Redactory, Divination, Bloom, and The Shores). `#/characters` expands the featured record in place and `#/history` opens the Imperial Chronology (7 eras and 24 published events). The character summary follows the public Le’nore record. Classification and dates follow the [current dossier](https://drive.google.com/file/d/17Z3xRUi6Q8EOQuxfunQM7CXM2DTmXJDH/view) and [Timeline](https://drive.google.com/file/d/1BAVfjlo4wEWzo_htMq8sIX7kK9jwA92J/view).

The [motion architecture](docs/MOTION_ARCHITECTURE.md) documents the shared motion system, the material renderer and the development replay URL. Keep the central seal, serif record titles, original illustrations and approved full-color marks when extending the index.

| SVG paint inventory | Exact sRGB values |
| --- | --- |
| Both corporate marks, shared with the named Pearl Spectrum | Pearl White `#F8F7F4`, Soft Ivory `#F5E9D0`, Pale Platinum `#CDD2DE`, Opaline Lilac `#E2CBEF`, Ice Aqua `#BDEEF0` |
| Additional values in both marks | `#C2EFF0`, `#DDE0E6`, `#E3CEEF`, `#F6ECD6`, `#F6EFDE` |
| Additional principal lockup values | `#E0F3F2`, `#EEE3F2`, `#F1E9F2`, `#F3F6F4`, `#F5F2F3`, `#F7F3E8`, `#F8F6F0` |

Primary type and character names use Pearl White. Pale Platinum supports labels and Ice Aqua marks keyboard focus. The character examination uses a shared, white-led five-stop spectrum for disclosure edges, tab reflections and selected pieces of interactive lettering. The Registry extends the reflection into portrait lettering and the lower glass bevel. Systems reading cues use ivory, lilac and aqua to distinguish their subjects. These cues carry no lore meaning. [Digital palette](src/styles.css) · [Character interaction replay](docs/MOTION_ARCHITECTURE.md#individual-examination)

House Wonderwall’s structured specification, CSS palette and design brief reside under `Artworks/Design Systems/House Wonderwall/`. They prescribe pearl dominance, restrained refraction and an Obsidian display field (`#101115`). The site borrows this field for legibility. The approved corporate SVGs retain their own optical gradients. The House’s interwoven quill and hidden W belong to Wonderwall material.

The Characters exhibition discovers bilingual records in `src/content/characters/`. Each supplies its artwork, portrait, focal position and four reading sections. The gallery opens with the featured record (`lenore-engelmeyer`) and rotates randomly through the public Registry. Link to a record and section with a route such as `#/characters/hisui-kirasagi/abilities`.

The Complete Dossier opens in place from the link below the examination tabs. Both interfaces open the English edition, and the Portuguese reader labels the document “Texto em inglês”. Follow the generated contents or scroll the document. Close Dossier restores the section that opened it. To update an edition after an Archive change, use the [dossier refresh workflow](docs/CHARACTER_PUBLICATION.md#refreshing-a-complete-dossier-from-the-archive).

## Library publications

The [Library](http://localhost:5174/#/systems/redactory/library) operates as SiNE's **Open Periodicals Desk** and reserves the permanent ID `index-theorem` (*You Are Living on a Page*, threaded to *A Correction Concerning the Hammer*) for its foundational reading. Topic filters organize the Redactory-focused `1568 IC` periodicals (`ALL`, `PUBLIC SCIENCE`, `CLINICAL & ACADEMY`, `LAW & FORENSICS`, `TRADE & PRESS`, `IMPERIAL CIVIC`). Prepare manuscripts outside this checkout. After editorial approval by language, place each approved publication under `src/content/library/<slug>/` (`record.json` + `en.md`, and optional `pt-br.md`), where [the public register](src/content/library.ts) auto-discovers it. The reader opens at `#/systems/redactory/library/<id>`. Use that address for links between publications and keep related publication IDs in `references` for threaded correspondence and future discovery.

Each registered edition uses the [Academy reader](src/apocachynthion/library/AcademyReader.tsx). Its title, subtitle and attribution come from the register. Separate manuscript paragraphs with blank lines. Markdown headings generate the desktop contents rail and the collapsible phone contents. Section links use the heading order across translations. For an approved illustration, use Markdown image syntax with its existing asset manifest ID and localized alternative text. A standalone Markdown image can also embed a registered [Academy diagram](docs/APOCACHYNTHION_ILLUSTRATIONS.md#embedding-a-figure-in-a-library-entry). Keep drafts and private codices outside the register and web source tree.

## Registry of Individuals

Examination keeps one individual's hero and four reading sections in view. The bottom control raises the [Registry dialog](src/grand-index/IndividualRegistry.tsx) over the same hero. The [smoked glass surface](src/grand-index/registry.css) keeps the artwork visible and gives the grid its own vertical scroll. The centered return control stays visible while browsing. Use the arrow keys to move by column or row and Home and End to reach either end of the collection. Tab follows the published order. The modal isolates the underlying interface and dismissal returns focus to the opener. Reopening the same record restores the browsing position. Opening from a different record brings that subject into view.

To exhibit an individual, start with [Adding a character](docs/CHARACTER_PUBLICATION.md#adding-a-character). The agent prepares the record, shares the normal localhost link and handles the Git steps when authorized. The grid follows the records' editorial order and wraps into two to six columns. Short rows center without stretching the cards. Each obsidian-glass card has a thin edge, a 2:3 portrait and an integrated caption that centers the full name in Pearl White at rest. The localized designation provides the link's accessible description when present. The full Pearl Spectrum catches the name and lower glass on hover, keyboard focus and pending selection, the current record carries a short pearlescent seam, and Ice Aqua outlines keyboard focus. Portraits use centered cover cropping. Set optional `portraitFocal` for an individual composition. The separate `focal` and `mobileFocal` values apply to the hero.

Portraits mount on opening and use browser-managed lazy loading. The [64-record test](tests/registry-collection.spec.ts) exercises a finite collection at a nested static deployment base. All links stay in the DOM for keyboard navigation. Rendering cost therefore grows with the collection. Reassess with representative assets if the published catalogue grows substantially. See the [motion score](docs/MOTION_ARCHITECTURE.md#characters-exhibition) for timing, history and image handoff.

## Soundtracks

Open [Soundtracks](http://localhost:5174/#/soundtracks) directly, or activate the waveform in an archive header to open the compact player. Choose **Tracks** to browse the catalog over the current page. Play starts the selected recording and repeats it while navigating. Escape, Close and browser Back return to the underlying page. A contextual link such as [Soundtracks over History](http://localhost:5174/?panel=soundtracks#/history) preserves its reading route.

The catalog includes eight recordings with credits, track descriptions, and cover art. Each page load starts *Glass Server Archive* from the beginning at 20% volume. If the browser requires interaction before playing audio, the player retries on the first qualifying click or keypress. The header waveform opens the player even during the landing reveal, and the Registry opens the same player from its footer. The [soundtrack catalog](src/soundtracks/catalog.ts) pairs the MP3s with their registered publication covers.
