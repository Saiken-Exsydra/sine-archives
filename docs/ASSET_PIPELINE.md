# SiNE Asset Pipeline

For chat attachments, drag-and-drop or terminal upscaling, start with [SiNE Upscale](../tools/upscale/README.md). It prepares private candidates with the same responsive image engine used below.

The Archive owns the canonical originals. Sharp prepares publication copies. The website ships the approved variants and selects an image sized for the reader’s viewport.

## First-time setup

For development, builds, tests and deployment, install Node.js 22.18 or later and run `npm ci`. The repository includes the delivery manifest and every responsive image. Sharp is a development dependency with native binaries installed by npm. Keep optional dependencies enabled on the build machine. The deployed site serves static files.

Only the person generating artwork needs two additional files at the project root. Both are ignored by Git.

1. Copy `.env.example` to `.env.local`. Use `SINE_ARCHIVE_ROOT="./The Archive"` for the synchronized folder at the checkout root, or set the absolute path to the Archive if it lives elsewhere. The artwork pipeline uses its **Artworks** directory. An explicit `SINE_ARTWORKS` still works by itself and takes precedence when both variables are set. Quote the values and keep them private. See the [publication recovery procedure](CHARACTER_PUBLICATION.md#private-source-mappings-and-recovery).
2. Transfer the private `.asset-sources.local.json` mapping from your artwork workstation, or create it using exact filenames relative to Artworks. Each approved ID needs one entry. JSON strings support Unicode and apostrophes. Forward slashes work on Windows.

Verify the exact source against its approved checksum. The private Archive and artwork directory can live anywhere the workstation can access.

## Publish or replace an illustration

1. Resolve the exact original in its established Archive folder. If raw or low-resolution artwork needs upscaling first, start from the untouched original file (never an Antigravity `.user_uploaded/` chat preview, which is downscaled and recompressed), stage it through [SiNE Upscale](../tools/upscale/README.md), inspect the upscaled PNG master, and obtain separate explicit authorization before writing or replacing files in `The Archive/Artworks/`. Obtain approval before registering an image in the publication checkout, and preserve the exact approved SHA-256 hash. Use the normal localhost character route to verify approved artwork and framing. Use the existing character slug for a portrait or hero. For other subjects, choose a stable descriptive ID and category. Follow the [editorial approval workflow](CHARACTER_PUBLICATION.md#editorial-preparation-and-approval).
2. Add a private mapping entry. For example, an approved place illustration could use `"north-garden-view": "Places & Regions/North Garden/View.png"`. Changing the Archive location later only requires updating local configuration.
3. In PowerShell, run `(Get-FileHash -Algorithm SHA256 -LiteralPath "D:/your-archive/Artworks/Places & Regions/North Garden/View.png").Hash.ToLowerInvariant()`. Add an object to the array in [approved.json](../tools/assets/approved.json) using that value:

   ```json
   {
     "id": "north-garden-view",
     "category": "place",
     "profile": "illustration",
     "approvedSha256": "replace-with-the-64-character-lowercase-hash"
   }
   ```

   For a character, register the two images separately, e.g. `hisui-kirasagi-portrait` and `hisui-kirasagi-hero`. Replacing an illustration keeps its ID and requires approval of the new file’s hash. A changed file cannot silently inherit an earlier approval.
4. Run `npm run assets:dry-run`, then `npm run assets:sync`. Review the inventory with `npm run assets:report`. If it lists obsolete files, inspect them and move confirmed obsolete copies outside `public/` before building. Generation never deletes publication files.
5. Reference the ID in the appropriate component or character record. For a character draft, use the live route in the [character publication guide](CHARACTER_PUBLICATION.md#validation-and-preview). Review the approved checkout with Playwright’s bundled headless Chromium. Run `npm run assets:test`, `npm run build` and `npm test`. When asked to commit, include the approvals, derivatives, manifest and consuming code together on `main`. Follow the [chat approval workflow](../AGENTS.md#publishing) before pushing.

### Deriving a 2:3 portrait from a wide (16:9) hero master

`tools/assets/engine.mjs` deduplicates inputs by source path plus `profile`, so a single high-resolution widescreen master (always upscaled from the untouched original file—never from an Antigravity `.user_uploaded/` chat preview—so full-resolution inputs like `2720 × 1530` upscale 2× to `5440 × 3060` and unlock the `2560w` hero and `960w` portrait tiers) can back both `<slug>-hero` and `<slug>-portrait`.

1. **Map both IDs to the same Archive file** in `.asset-sources.local.json`:
   ```json
   "ayanna-aedh-aibhilyn-portrait": "Characters/Ayanna Aedh d_Aibhilyn/char-ayanna-aedh-aibhilyn.png",
   "ayanna-aedh-aibhilyn-hero": "Characters/Ayanna Aedh d_Aibhilyn/char-ayanna-aedh-aibhilyn.png"
   ```
2. **Add an integer 2:3 `crop` on the `portrait` record** in [approved.json](../tools/assets/approved.json). `crop` is supported **only** when `"profile": "portrait"` and requires four safe integer pixel coordinates (`left`, `top`, `width`, `height`) measured on the auto-oriented source (`left >= 0`, `top >= 0`, `width >= 1`, `height >= 1`, `left + width <= sourceWidth`, `top + height <= sourceHeight`). `approvalStamp` hashes the entire record including `crop`, so adjusting `crop` automatically regenerates portrait variants on the next sync:
   - Target an exact **2:3** ratio (`width : height = 2 : 3`) matching the Registry card frame.
   - Maximize `height` for sharpness (for example, `2040 × 3060` on a `5440 × 3060` master hits the full `96w/320w/640w/960w` portrait tiers).
   - Center `left` visually on the subject’s face, head, and upper silhouette (accounting for braids, hair, shoulders, or wings) while keeping ~8–12% headroom above the crown.
   ```json
   {
     "id": "ayanna-aedh-aibhilyn-portrait",
     "category": "character",
     "profile": "portrait",
     "approvedSha256": "d1e1fe5bed61ae8c88a8b49c509fc7e895373fee5480000518585c68f11d3fa6",
     "crop": {
       "left": 1658,
       "top": 0,
       "width": 2040,
       "height": 3060
     }
   },
   {
     "id": "ayanna-aedh-aibhilyn-hero",
     "category": "character",
     "profile": "hero",
     "approvedSha256": "d1e1fe5bed61ae8c88a8b49c509fc7e895373fee5480000518585c68f11d3fa6"
   }
   ```
3. **Sync, inspect, and clean up obsolete files:**
   - Run `npm.cmd run assets:dry-run`, then `npm.cmd run assets:sync`.
   - Inspect the largest generated portrait WebP (`public/media/<slug>-portrait-<max>w-*.webp`) directly. If the subject is off-center or tightly clipped, refine `crop`, re-run `assets:sync`, and delete superseded WebPs.
   - Run `npm.cmd run assets:report` and delete only the obsolete `<slug>-*` WebPs in `public/media/` (`assets:sync` never removes old files, and `assets:check` rejects unreferenced files). Verify with `npm.cmd run assets:check`.
4. **Verify live framing in headless Chromium:**
   - Tune `focal`, `mobileFocal`, and `portraitFocal` in `src/content/characters/<slug>/record.json`, and (if desktop staging beside the reading column or mobile centering needs per-character adjustment) `.scene-art[data-portrait=<slug>]` (`--portrait-offset`, `--phone-frame`) in `src/grand-index/characters.css`.
   - Run `npm.cmd run build` and inspect headless Playwright Chromium screenshots at desktop (`1440 × 900`), mobile (`390 × 844`), and the Registry of Individuals (`1440 × 900`). Clear captures with `npm.cmd run clean:test-results`, then run `npm.cmd run verify`.

## Generation and verification

| npm command | Operation | Needs Artworks |
| --- | --- | --- |
| `assets:dry-run` | Read exact approved sources, verify hashes, list planned widths and cache hits. Writes nothing. | Yes |
| `assets:sync` | Generate new or changed sets and repair missing or damaged derivatives. | Yes |
| `assets:rebuild` | Encode all registered sets even on cache hits. Identical files retain their timestamps. | Yes |
| `assets:report` | Verify inventory and print source bytes, variant widths and encoded bytes. | No |
| `assets:check` | Verify registrations, dimensions, formats, filenames, lengths and SHA-256 digests. Reject additional publication files. Also runs during build. | No |
| `assets:test` | Exercise the processor on temporary synthetic artwork. | No |

[Profiles](../tools/assets/profiles.mjs) define the target widths and WebP quality. Initial values are thumbnail 96/192/320 at 86, portrait 96/320/640/960 at 90, hero 1280/1920/2560 at 90, illustration 640/1280/1920 at 90, symbol 96/256/512 at 94 and background 960/1600/2560 at 88. Choose the profile the interface actually uses. The 96-pixel portrait remains available for compact references. Widths clamp to the oriented original and repeated sizes collapse into one.

The engine processes one image and one width at a time. PNG, JPEG and WebP inputs yield WebP in sRGB with source orientation applied, full composition, alpha preserved and embedded metadata removed. Animated images are outside the initial scope. For SVG, review the entire original including metadata, links and active content, then explicitly set `"publishOriginalSvg": true` on its approval. The exact reviewed SVG bytes are copied once. The pipeline does not sanitize vector originals. Existing corporate SVG masters continue through their established Vite imports.

Each file in `public/media/` carries its stable ID, width and a derivative content-hash suffix. The public [manifest](../src/images/manifest.json) holds delivery metadata and integrity information. Source filenames and absolute paths stay local. A cache in `.asset-pipeline/` fingerprints the approval, profile, engine and Sharp versions. Even cache hits verify output integrity. A writer lock prevents simultaneous syncs. New files are written atomically and the manifest switches only after all sets succeed. A failed sync can leave unreferenced copies; the inventory lists them for manual review. For a stale lock after interruption, confirm no sync is running before removing `.asset-pipeline/cache.json.lock`.

## Image delivery

Use the [shared image API](../src/images/publication.tsx) wherever a domain displays published artwork. Choose a stable registration ID and a processing profile for the intended display slot. Commit the approval, manifest and generated public files together. The browser needs only the manifest and public derivatives. Public URLs resolve against Vite’s build-time base, including a path such as `/archive/`. Ordinary installs, tests, builds and static deployments require no Archive, source map, private environment or generation cache.

| API | Use |
| --- | --- |
| `AssetId` | Type component fields from manifest keys. TypeScript checks typed references, and `npm run content:check` checks character JSON references. |
| `isAssetId(value)` | Narrow an unknown external value before lookup. Show a localized unavailable message or omit an optional reference when it fails. |
| `PublicationImage` | Render an ordinary image with required ID, slot size and alt text. Defaults to lazy loading and asynchronous decoding. Accepts native image attributes, fit and focal position. |
| `imageProps(id, sizes, alt)` | Supply the same URL, width descriptors, dimensions and decoding hint directly to an image or Motion element. The caller controls loading and priority. |
| `preloadImage(id, sizes, fetchPriority?)` | Hint one responsive request. Use the same slot as the consumer and low priority for background requests. This hint supplies no readiness signal. |
| `imageReady(element, signal?)` | Await decode on a mounted or supplied image. The promise rejects on delivery or decode failure, or after cancellation. Removing an element and the browser’s cache policy govern resource lifetime. |
| `prepareImage(id, sizes, signal?)` | Resolve, request and decode one responsive candidate before a consuming image exists. Returns its detached image. Release the reference when finished. Aborting removes its sources while preparation is in progress. |

For a natural-proportion editorial illustration, pass the localized description from the record, a width matching the reading column, and a proportional height. For a diagram or transparent symbol in a fixed frame, use `fit="contain"` and give the element both frame dimensions. A fixed portrait frame can use its own focal point:

```tsx
<PublicationImage asset={entry.illustration} alt={entry.description[locale]}
  sizes="min(90vw, 640px)"
  style={{ width: 'min(90vw, 640px)', height: 'auto' }} />

<PublicationImage asset={person.portrait} alt="" sizes="auto, 80px"
  fit="cover" focalPoint="center 22%" style={{ width: 80, height: 96 }} />
```

Use empty alt for decorative environments and portraits in already-named links. Preserve meaningful localized descriptions for informative content, including a nearby text equivalent for a complex diagram. Native alt and intrinsic dimensions remain available on an ordinary failed request. Use the native `onError` prop for a domain-specific unavailable treatment. Never substitute another subject’s image.

The Registry reserves a 2:3 frame in CSS and uses lazy-image auto-sizing with a fallback matching its responsive frame width. Search and relationship references can use an explicit small CSS slot or the thumbnail profile. A collection may load nearby portraits progressively. Hero preparation belongs to a specific intended selection. The active expanded hero uses eager loading and high fetch priority. The responsive image slot uses the artwork's height-scaled width on ultrawide and taller-than-16:9 desktop viewports (`min-width: 701px`, matching `object-fit: cover` so half-screen desktop windows do not stretch `1280w` candidates), and `100vw` otherwise. The Characters preview and examination share that frame so the artwork stays in place during entry and return. On ultrawide screens, a horizontal mask follows the fitted image's width and focal position, fading both edges into the scene's obsidian backing. The collapsed exhibition uses lazy loading and normal priority. Inline assignment of responsive sources on the display element already initiates its request.

### Persistent environments and readiness

The [character exhibition](../src/grand-index/CharactersShowcase.tsx) stages the requested image at zero opacity in the existing environment. It awaits decode on that exact element. Route changes take effect immediately in browser history. Until decode succeeds the previous title, information, selection and artwork stay together. The new record and its selected section then appear with the shared Motion fade over the previous layer. Completion clears that layer from view. Reduced motion settles immediately. Section changes and locale changes reuse the image. CSS controls desktop and mobile hero focal positions independently of the portrait frame.

A superseding selection or unmount invalidates the pending result. When a hero fails, the requested record and its navigation stay usable with an EN/PT-BR unavailable message on the underlying obsidian field. Selecting it again after another record, or reloading the route, retries. On a first direct visit the record can be read while the browser paints its initial artwork.

Entering a character record starts low-priority hero requests for the first and last three Registry entries. Hover, keyboard focus and touch press can stage one middle entry's hero at a time. The exhibition promotes the same responsive image into view when selected. A failed background request leaves selection free to try again. The Registry keeps discovery visible until the mounted hero decodes. See the [Characters motion score](MOTION_ARCHITECTURE.md#characters-exhibition) for the portrait-origin reveal, cancellation and failure paths.

### Existing artwork and verification

The Infinite Index uses the registered `apocachynthion-emblem` master. Its original SVG groups control the crescent reveal over the writing instrument and open book. The published inventory also contains character images and the original master quills for House Wonderwall and House Engelmeyer. Examination displays each quill for a primary affiliation with its House. Three bundled WebPs in `src/art/` — the Systems portal fallback images (`bloom.webp`, `divination.webp`, `redactory.webp`) — retain their existing bundled files pending explicit Archive source approvals. History artwork now ships through the Asset Pipeline (`history-ardeatus`, `history-grand-index`). The corporate emblem and lockup retain their approved SVG imports. The landing reflection, CSS overlays and WebGL wave are procedural materials. New environmental artwork can use a positioned publication image behind the foreground. An approved SVG uses the same delivery API and retains its original bytes. The editorial regression uses a synthetic diagram in a test-only manifest.

Run `npm run assets:test`, `npm run build`, then `npm test`. The publication regressions exercise request and decode waits independently, request failure, rapid navigation and persistent geometry. The editorial fixture exercises intrinsic dimensions, natural and contained presentation, external ID validation, readiness and nested-base delivery. The Chromium fixture builds and opens a direct hash route under its nested base without starting a local server.

For network measurements, use a fresh browser context per viewport and DPR against the actual HTTP preview. Inspect image `currentSrc`, CSS slot width, and Resource Timing’s `encodedBodySize`, `transferSize` and duration. Record network throttling and cache state. Compare network entries after changing sections, then selecting an individual. Inspect layout-shift entries and the image’s rectangle, fit and focal position. Playwright’s intercepted-dist mode is useful for deterministic regressions, while the real server is needed for cache and transfer measurements.

## Baseline and maintenance

At the Phase II baseline, eight approved originals for Al’ithia, Hisui, Le’nore and Leonard occupied 23,992,238 bytes. Their 28 responsive WebPs occupied 4,853,300 bytes in Git before repository compression. The largest variant of each totaled 2,304,568 bytes. The baseline measured only Hisui and Le’nore in the character routes. The expanded Registry uses the same pipeline for all published portrait and hero pairs.

Phase II sampled a cold direct Characters visit per viewport on Windows using Chromium 148.0.7778.96 and the production preview under `/archive/`. Network emulation used 100 ms latency, 256,000 bytes/s downstream and 128,000 bytes/s upstream. Values below are Resource Timing transfer bytes, including browser-accounted response overhead.

| Viewport and DPR | Original rail slot | Le'nore hero | Le'nore portrait | Hisui hero after selection |
| --- | ---: | ---: | ---: | ---: |
| 1440 × 900, 1× | 76.5 px | 1920w · 481,650 B · 4.06 s | 96w · 6,116 B | 1920w · 291,094 B · 1.26 s |
| 390 × 844, 2× | 49.3 px | 1280w · 260,194 B · 3.46 s | 320w · 47,640 B | 1280w · 165,040 B · 0.76 s |

Each cold visit requested one hero and the two visible portraits. The initial layout-shift observer recorded zero entries in both samples through portrait readiness. A separate desktop run against the development server issued a responsive preload hint, awaited preparation and presented Hisui with one 1920w transfer. Cache state, candidate selection and timing vary by browser and connection. These measurements establish a delivery baseline. A before-and-after page-load comparison would require comparable runs of both versions.

If sync reports a missing source, verify the root and exact private mapping. For an approval mismatch, inspect the artwork before replacing the checksum. If check fails on a fresh clone, restore the committed file or ask the artwork workstation to regenerate it. Review generated files before committing and keep canonical collections and local cache files out of Git.

Revisit storage when binary history materially slows clones or CI, or publication needs independent releases and cache controls. Content-addressed filenames and the centralized delivery base allow a future object store or CDN to serve identical variants. No external hosting is needed today.

### Soundtrack publication sources

Soundtrack registrations use `soundtrackSource` paths relative to the private `.soundtrack-sources/` directory. Restore the covers and control SVGs from an access-controlled backup, using the paths and hashes in [approved.json](../tools/assets/approved.json). Set `SINE_SOUNDTRACK_SOURCES` in `.env.local` if those originals are stored elsewhere. The `Glass Server Archive` cover is the JPEG embedded in its MP3. The site builds and serves the checked-in derivatives. The private originals are needed for source checks and regeneration.
