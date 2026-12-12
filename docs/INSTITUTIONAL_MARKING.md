# Institutional Marking

[Imperial Obsidian](../DESIGN_PHILOSOPHY.md#institutional-marking) governs the relationship between a record and its frame. The frame only describes the current route, source record, collection or reading position.

## Shared chrome

Use the exports from `src/chrome/markers`. Place decorative marks beside the content they describe. Hide the decoration from assistive technology and keep the file tab’s link accessible.

Use `usePublishFrameState` only while the room is active. Pass undefined while offscreen. The frame merges side labels, focal coordinates, folios and status overrides. Leaving a room releases its contribution.

## Five shared colors

The first four tokens mix Platinum with transparency. Keep controls and reading text at their existing contrast.

| Token | Mixture | Use |
| --- | --- | --- |
| `--mark-meta` | 62% Platinum | File identifiers, totals, edition |
| `--mark-annotation` | 40% Platinum | Field and tab numbers, vertical labels |
| `--mark-registration` | 24% Platinum | Crosses, plus columns, paragraph markers and ticks |
| `--mark-ghost` | 7% Platinum | Offset file edges and quiet hover surfaces |
| `--mark-accent` | 72% Ice Aqua with Pearl | Selection diamonds and active rules |

Seals use a separate 8–14% opacity on the full emblem and its lettering. Preserve the original gradients. Reserve circular geometry for approved emblems, seals, instruments and the Singularity. Keep square corners and cut the file tab at 45°.

## Components and motion

| Export | Placement |
| --- | --- |
| `SiNEDiamond` | Selection or rule origin |
| `SiNERegistrationMark` | Cross in a portrait corner or crop brackets around a plate |
| `SiNEPlusColumn` | Left gutter, positioned by the host |
| `SiNECalibratedRule` | Divider with optional diamond and one 650 ms draw on mount |
| `SiNERecordSeal` | A unique SVG text path around `SiNECircularEmblem` |
| `SiNEFileTab` | Decorative border around a real, accessible link |
| `SiNEFocalTicks` | Viewport edge coordinates from the published CSS object position, defaulting to center |

Keep the primary text and controls operable while imagery loads. The Grand Index meter shares the gallery's eight-second schedule. Leaving the gallery or hiding the tab stops the interval. Returning starts a new cycle. Reduced motion holds the meter still and displays the finished rules immediately.

## Approved symbols

The [asset pipeline](../ASSET_PIPELINE.md) verifies the exact approved originals. Use the manifest IDs below. Origin paths remain private. Symbols in a classification are independent of the localized wording beside them.

Use `PublicationImage` for artwork and institutional insignia. The companion `PublicationSymbol` in the same module shares each requested classification SVG across tabs and Registry plates. It reads the approved URL from the manifest, retains an encoded copy in page memory and permits a retry on a later mount after a failed request. Symbols never block navigation.

| Registry | Source and behavior |
| --- | --- |
| `systems` | Redactory uses `apocachynthion-emblem`, Divination uses `church-emblem` and Bloom uses `bloom-emblem`. Deduplicate by asset for each card. |
| `anchorEmblems` | The type line uses `apocachynthion-anchor-{shallow,deep,abyssal}` from the depth of that particular Anchor. |
| `anchorDepths` | The depth line uses the separate `apocachynthion-depth-{shallow,deep,abyssal}` notation. Pending review uses dashed frames on both Abyssal symbols. Omit both symbols for a depthless Anchor. |
| `redactorRanks` | `apocachynthion-rank-{nib,quill,stylus}`. Archtype retains its label alone. |
| `redactorMarks` | `apocachynthion-mark-{open,1,2,3,4,5}`. Retain the published value. |
| `reachNotations` | `apocachynthion-reach-{bound,near,working,wide,unmoored}` when the English Reach includes the matching term. |
| Institutions | The approved Wonderwall and Engelmeyer Quills identify their Houses. A household summary may use its parent emblem. SiNE uses its corporate circular emblem directly. Apocachynthion uses its system emblem. |

The three added groups are optional for older registries. Validation rejects an unknown asset or one with the wrong profile. No new character, dossier edition or canonical artwork is required to change the registration geometry.

## Registry behavior

`IND-` uses the record's order padded to three digits. For a record without an order use its one-based position in the unfiltered collection. A separate position and total show where the file sits in the collection. A filed year comes from the dated age, reference year or lived age. Omit it when none is available.

Each opening starts with **All**. The House Wonderwall, House Engelmeyer, Obsidian and SiNE filters check all affiliations and their immediate parent. Redactory, Divination and Bloom check every capability profile. Singularity reads the anomaly field. Suppress empty groups, count each individual once per filter and keep the original order. The filing counter counts available dossier loaders across the entire collection.

Keep focus on the current portrait or the return control when opening. A filter change keeps focus on its button, clears pending selection, scrolls results to the start and announces the count. Arrow keys, Home and End browse the visible grid. The margin ruler measures rows outside the scroll area.

## Surface guide

| Surface | Marks |
| --- | --- |
| Landing and Grand Index | Dormant landing stays clear. The visible Index shows the active domain, a rule in History, and the featured character's serial, meter, affiliation and tab. |
| Examination | File strip, six numbered particulars, marked classifications, numbered rail, dossier status, plate caption, paired file frames, focal ticks, record seal and Registry total. |
| Registry | Live counts, filters, marked portraits and desktop row and sort margins. |
| Complete Dossier | Corporate letterhead, portrait registration, House watermark where available, seal, contents diamond, section folio and paragraph gutter. |
| Singularity | Struck file and dossier references, anomaly status and a clear central field. |
| Imperial Chronology | Event serials in timeline order, active era and calibrated scrubber, stamped detail window. |
| Listening Room | Catalog serials, live track position, playing diamond and playlist gutter. |
| Library | Full collection serials survive searches. The reader has a seal, calibrated rule, section folio and paragraph gutter. |
| Systems | Shared frame, window and panel styling only. Room-specific diagrams remain independent. |

Both readers use the same Markdown traversal. Count rendered paragraphs and set `data-para-mark` every fifth time. Only top-level prose displays the mark in the margin. A lone leading title is excluded from section totals when it has subordinate headings. Subheadings retain their enclosing section number. Opening a dossier loads its text and parser on demand.

## Review contract

Keep marks clear of faces, text and targets. Below 1024px clear the registration and ghost layers. On phones move file metadata beneath the designation and suppress it on short screens. Registry gutters require 1180px. Hide purely decorative layers in forced colors and use Highlight for selection.

Retain exact accessible labels in both languages, including the Characters and Complete Dossier links. Keep serials outside definition terms, keep link text intact and keep the Registry dialog free of headings. Align the Examination reading edge with the identity. Verify zero horizontal grid overflow, keyboard focus, hidden-tab behavior and reduced motion. See [marking tests](../tests/institutional-marking.spec.ts) and [filter tests](../tests/registry-filters.spec.ts).

Design references in `docs/references/institutional-marking/` stay outside the application and public assets. They are excluded from the production build.
