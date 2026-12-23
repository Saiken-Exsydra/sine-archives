# Motion in SiNE Archives

The Circular Emblem and the reflected wave share one point of impact and one clock. React renders the emblem, typography and controls as ordinary content. The optional canvas draws light on the obsidian underneath them. See the [Imperial Obsidian design philosophy](DESIGN_PHILOSOPHY.md) for the visual principles.

## Shared motion

The application root mounts `MotionProvider` from [system.tsx](../src/motion/system.tsx). It supplies Motion for React, the user's reduced-motion preference and the shared easing curve. Import lightweight elements as `m` from `motion/react`. Control feedback lasts 180 ms. The language selector moves and resizes its inset over 300 ms with the same easing curve and updates immediately with reduced motion. The shared `reveal` variant settles over 650 ms with cubic Bézier control points (0.22, 0.68, 0.22, 1).

For a new interaction, define its settled, keyboard-accessible state first. Reuse the provider and tokens for its transition. Use a Motion value for continuously changing properties and React state for discrete changes. Read `useMotionPreference()` for effects outside Motion, including shaders, scrolling and CSS animations. The existing Systems study loads its own GSAP and Flip code on entry.

## Source map

### SiNE Vitrine

[Six Leaves](../src/grand-index/SixLeaves.tsx) opens each branch from the SiNE room of the [Grand Index](http://localhost:5174/?lang=en#archive-index). The chosen seal stays on the central plate while the other five branches and SiNE spread out on either side. On a phone, if the glass has scrolled out of sight, the plate rises from the selected row. The destination appears on the reverse of the plate as it turns. Clepsydra keeps its existing terminal URL.

The [1.9-second animation](../src/grand-index/sixLeavesPassage.ts) uses two settles and two selections. The [route controller](../src/systems/passage.ts) changes the mounted page while the fan fills the view. The Grand Index link folds the plates back and restores the selected row. Back and Forward can reverse the same animation before or after the page changes. Escape, Tab, a resize or hiding the tab settles the current destination. Direct visits, paused motion, reduced motion and forced colors skip the animation. See the [branch navigation tests](../tests/sine-domain.spec.ts).

### History hourglass

The [History room](../src/grand-index/HistoryShowcase.tsx) pairs the seven era links with a [canvas hourglass](../src/grand-index/historyHourglass.ts). Hover or keyboard focus changes the sand level over one shared settle. Escape clears the preview. Each level represents an era's position in the register. The title and Enter Chronology open the full timeline, and each era links directly to its section.

Only the falling grains animate at rest. The renderer caches the glass and grain texture, stops when the room or tab becomes inactive, and releases its canvases when the instrument leaves the viewport. Pause and reduced motion apply level changes immediately. All links remain available with forced colors or without canvas rendering. See the [History tests](../tests/history.spec.ts).

### Clepsydra

The [terminal](http://localhost:5174/?lang=en#/history/clepsydra) keeps one [scene](../src/clepsydra/Scene.tsx) mounted across five views. The [camera](../src/clepsydra/camera.ts) projects the selected orbital marker or surface endpoint into the next view. A new selection starts at the visible pose. The canvas and SVG share a 1000 × 680 plate, with the origin at its centre. [Terra](../src/clepsydra/terra.ts) turns the viewing longitude over an abstract relief field. The polar lighting stays fixed.

Both [orbital planes](../src/clepsydra/orbits.ts) project their rails and platforms through the same perspective camera. The globe clips the far arcs and platforms at the limb. Selection retains the platform index across depth changes. A family link from the overview picks the nearest platform. Playback periods, inclinations and terrain contours are schematic.

The approach samples the selected orbit continuously as the camera closes in. The same orbital phase drives the horizon, viewing longitude and [platform geometry](../src/clepsydra/hardware.ts). The Watcher projects the Lens and wings at separate depths around a cylindrical housing. The Threader's dark lilac edges outline two faceted black-glass solids. Back reverses the approach while the platform continues along its orbit.

The descent holds the selected Sink rim under the camera until the surface survey resolves into terrain. The camera pitches down to the enclosed site and begins to orbit. Two moving section planes expose the cooling galleries, terminal routing and buried glass. [The drawing projection](../src/clepsydra/drafting.ts) and [the Sink model](../src/clepsydra/section.ts) share one coordinate system from the terrain to the foundation. Dimensions and architectural details are schematic.

The ground camera keeps its bearing across pause, manual drag and CrystalLink handoff. Drag horizontally to inspect another angle, including while paused or under reduced motion. Back reverses the descent and the orbital clock resumes on arrival.

To review, follow a platform behind Terra and select it on reappearance. Close and reopen a Watcher's Lens. Return to orbit, select a GlassThreader, open a Thread and enter either Sink. Toggle CrystalLink from orbit and from the section, then test Back during the dive. Pause or reduced motion settles each destination immediately.

The [CrystalLink example](../src/clepsydra/Sink.tsx) shows a shared five-minute schedule. Both Sink rings light up at 09:05 and 09:10. Only the local lines between terminals and Sinks show traveling marks. Switching projections keeps the selected time. Playback advances one step every 5.5 seconds until paused or a time is selected. Reduced motion keeps manual selection available. [Browser tests](../tests/clepsydra.spec.ts) cover both projections.

### Eroding Folio

The [Infinite Index](http://localhost:5174/#/systems) and the Grand Index Systems room share the [Folio](../src/eroding-folio/ErodingFolioIndex.tsx). Moving the pointer tilts only the planes behind the glass. Hover or keyboard-focus The Archive to illuminate them in sequence. Each discipline traces a path to the torn edge. The Shores lights the three points where the paths meet that edge.

[Saltfall](../src/shores/saltfall.ts) carries the three emblems to the waterline in 1.9 seconds, using two settles and two selection intervals. It samples the visible emblems when available and follows the first break of the [seeded tide](../src/shores/tide.ts). The [passage](../src/shores/shoresPassage.ts) changes rooms while only the grains are visible. Browser Back and Forward reverse the clock in place. Both Grand Index links bring the coast into view before returning to the Systems room of the Grand Index.

Direct visits, paused or reduced motion, forced colors and unavailable canvas rendering skip Saltfall. Escape, Tab, resizing the viewport or hiding the tab settles the current destination. [Shores regressions](../tests/shores.spec.ts) cover both entrances, interruptions and cleanup.

The Archive spine uses [Parallax](../src/infinite-index/archivePassage.ts) in both entrances. Hover or keyboard focus traces the glass edges. Activation lifts the sheet and carries the viewer through the stack to the singularity. The 1.6-second sequence uses two settles and one selection interval. The URL updates immediately. Once the sheet clears, the Archive takes focus and its central light becomes the vanishing point. A worker prepares the static stars during the crossing.

The return takes 1.3 seconds. Back from the singularity or the expanded map gathers the sky into one light. On the map, six points of light trace arcs from the symbols to the center. The same corridor then runs in reverse, aligning with the restored Index stack. A final reflection lands on the Archive mark. Browser Back returns to the original Index entrance.

Replay this from [Systems](http://localhost:5174/?lang=en#/systems) or the Systems room of the Grand Index. Check Back on both sides of the route change. Escape, Tab and a viewport resize finish the passage. Direct links, paused motion, reduced motion and unavailable canvas rendering skip the flight. [Archive regressions](../tests/singularity.spec.ts) cover interrupted navigation and fallbacks.

[Filaments](../src/eroding-folio/Filaments.tsx) measures each link and the shoreline after layout changes. [SaltLight](../src/eroding-folio/SaltLight.tsx) suspends its animation frame offscreen and in hidden tabs. Leaving the Index releases the canvas, pointer listeners and observers. Pause stops particle motion, tilt and pulsing. Reduced motion also removes transitions. Direct links work without image decoding or a canvas context.

The three discipline emblems share a [650 ms transition](../src/systems/SystemsEntrance.css). The Grand Index link and browser Back carry each emblem to its plate in the Systems room as the folio grows back into place. Divination carries the Church emblem into its reading room. When a reading room has scrolled past its emblem, the return uses a short fade.

To review, use the [Systems tests](../tests/systems.spec.ts) and check both entrances, including Back and the return link from [The Shores](http://localhost:5174/#/systems/shores). The [moving Nacre study](http://localhost:5174/studies/infinite-index/?study=nacre) and [matched still](http://localhost:5174/studies/infinite-index/?study=nacre&still=1) remain available for historical comparison in development.

### Apocachynthion Threshold

The [passage controller](../src/systems/passage.ts) matches the approved emblem in the Infinite Index to the same master in the Threshold. The browser carries it between the two positions over 650 ms using a named view transition. The outgoing field fades and recedes over 450 ms. The new field starts to appear after 210 ms and finishes with the emblem. Returning reverses the shared geometry into the Grand Index. Direct URLs, reduced motion and browsers without view transitions open the requested route immediately. If artwork is unavailable, navigation still resolves without waiting for it.

The Infinite Index starts loading the Academy when the Systems room opens. The [Apocachynthion layout](../src/apocachynthion/Apocachynthion.tsx) keeps the Redactory rail and shared utilities still. Its four links follow the order of The Dive, The Point, Library and The Book. Moving to a later wing brings it in from the right. Earlier wings enter from the left. Both rooms travel together across one viewport width over the shared 650 ms settle. The outgoing room becomes inert immediately. Opening a Library article moves the rooms vertically, and returning reverses the slide.

The Dive shares the Threshold’s native scrolling surface. The rail follows the visible section without writing history on scroll. Using the Dive link scrolls to its section and moves focus to the heading. Direct section links and browser history restore the section immediately. The Book and The Point support Left, Right, Home and End in their tab strips. Reduced motion shows settled rooms, selections and diagrams immediately.

To replay in headless Playwright, open [Systems](http://localhost:5174/#/systems), select Redactory and capture the emblem in transit. Return through the Systems link or browser Back. Replay The Point and Library entrances from the [Threshold](http://localhost:5174/#/systems/redactory), including their return links. Switch between The Book and Library using the rail in both directions. Scroll into the Dive, then try its link and replay the same sequence under reduced motion. [Threshold browser checks](../tests/apocachynthion.spec.ts)

Open the [Library](http://localhost:5174/#/systems/redactory/library) to see **The Art of Redactory**. The quill writes once over 1.3 seconds and rests at the end of the stroke. The underlying Syntax stays fixed. Return from Systems or another room to replay it. Changing language preserves the stroke. Reduced motion shows the finished page immediately.

Hover **Read publication** to sweep a silver reflection across the stationary button over the shared 650 ms settle. The reflection plays once per hover. Reduced motion retains the steady hover highlight.

Open any Library entry to see the reader rise from below as the collection slides up. The panes travel the full room height on the shared 650 ms settle. Return to the Library or use browser Back to slide the reader down and bring the collection back from above. Direct entry URLs and reduced motion settle immediately. Language changes and contents links stay in the current pane. [Library browser checks](../tests/library.spec.ts)

### Beneath the Surface

The [Dive](../src/apocachynthion/dive/Dive.tsx) pins one ocean environment behind the Threshold's native scroll area. Measured landmarks keep the surface crossing and return aligned with the lesson as it reflows. The dry workbench begins at 0. Approaching the end of preparation reaches .09, entering the Dive reaches .46, and the Depth study reaches .72. The hammer sections hold at .8. The return approaches .36 and settles at 0 by the completion line, before the hypothetical safety study. Scrolling upward reverses this lighting sequence.

The [ocean renderer](../src/apocachynthion/dive/ocean.ts) initializes during idle time on the Threshold and draws on scroll, entry, resizing, or restoration. The canvas has a 524,288-pixel budget and uses the shared 300 ms selection interval to replace the CSS surface after the first draw. The CSS environment follows the same scroll position when WebGL is unavailable or lost. Reduced motion uses a still surface and a shorter, ordinarily scrolling passage. High-contrast mode uses ordinary content and controls.

Open [the Dive](http://localhost:5174/#/systems/redactory?section=dive) in headless Playwright. Capture the workbench, the crossing at Entering the Dive, the darker Depth study and the ascent. Scroll upward to compare the same positions in reverse. Repeat at phone width and under reduced motion. [Dive browser checks](../tests/apocachynthion.spec.ts)

### John’s first exercise

[The illustrated lesson](../src/apocachynthion/dive/JohnDive.tsx) follows the Academy room's native scroll. Two sticky figures track their stage lists. The drawing advances as a stage crosses 49 percent of the viewport height on desktop or 72 percent on phones, where the figure sits above the text. Reversing the scroll reverses the drawing and the active stage. Reduced motion provides the same explanations and a native selector for settled frames.

The manifestation layers a faint outline, wireframe, route and solid hammer. At the workbench the swing reaches the nail around 31 percent of the strike stage and seats it at 55 percent. Release fades the same hammer between 14 and 59 percent of the release stage, with the nail held at its seated position. The Depth control moves independently of the lesson’s scroll. The safety trajectories draw once on entry over the shared 650 ms settle. Reduced motion shows the complete paths.

For local review, open [Making the hammer](http://localhost:5174/#/systems/redactory?section=dive&lesson=routing), scroll from the outline to the solid tool, and reverse the same sequence. Follow the [strike and release](http://localhost:5174/#/systems/redactory?section=dive&lesson=strike) in both languages. Check the seated nail as the hammer vanishes. [Workbenches and reduced-motion regressions](../tests/dive-curriculum.spec.ts) · [Illustration standards](APOCACHYNTHION_ILLUSTRATIONS.md)

### Existing surfaces

| To change | Start here |
| --- | --- |
| Pearl Spectrum reveal on lettering, edges or glass | [Shared optical styles](../src/grand-index/pearl-interaction.css) and [surface precedents](DESIGN_PHILOSOPHY.md#pearl-spectrum-in-practice). Use the 300 ms selection interval for reveal and the 180 ms control interval for withdrawal. |
| Shared easing, durations or reduced-motion behavior | [Motion provider and tokens](../src/motion/system.tsx) |
| First interaction, phase changes or reveal intervals | [Awakening controller](../src/landing/sequence.ts) |
| Emblem, inscription and controls | [ArchiveHome](../src/landing/ArchiveHome.tsx) and [landing layout](../src/landing/landing.css) |
| Entrance and Grand Index crossing | [useIndexPassage](../src/landing/useIndexPassage.ts) |
| Ripple width, damping, light or resolution | [Material parameters](../src/motion/obsidian/material.ts) and [fragment shader](../src/motion/obsidian/surface.frag.glsl) |
| CSS crest, fallback timing or resizing | [Surface stylesheet](../src/motion/obsidian/surface.css) and [ObsidianSurface](../src/motion/obsidian/ObsidianSurface.tsx) |
| Index link, scroll fade or pulse | [ScrollIndicator](../src/landing/ScrollIndicator.tsx) |

## Landing sequence

[sequence.ts](../src/landing/sequence.ts) owns the four phases and the timing score. A fresh visit starts dormant. Meaningful pointer movement, a press, touch or a scroll starts the awakening. The first event fixes the start time. The surface and interface then sample elapsed time independently from that same timestamp.

| Track | Time after interaction |
| --- | --- |
| Reflected wave | 0–3.5 s |
| Open ring turns and settles, light passes across the 17 rays | 0–1.815 s |
| Emblem rises | 0.4–1.6 s |
| ARCHIVES appears | 0.8–2.1 s |
| Institutional motto appears | 1.65-2.55 s |
| Language and fullscreen controls appear | 2.0–3.2 s |
| Index link appears | 2.7–3.5 s |

At 3.5 s the interface is manifested and the canvas unmounts. The circular emblem carries the identity alone. Its open ring pivots around (519, 448) while the Wonderwall quill remains upright. The glass facets echo the rays. A deliberate gesture can skip the introduction. Passing 22% of the viewport enters exploration and returning above that threshold restores the manifested composition.

The entrance and Grand Index are the only vertical snap targets. Activating Index, a wheel gesture, vertical swipe or paging key starts a 1.3-second crossing. The controller temporarily suspends snapping, advances the actual scroll position and restores mandatory snap at the destination. Nested reading areas keep their normal scroll while they can move in that direction. The Index link records the departure position for Back and focuses the Index on arrival. Reduced motion, hiding the document or tabbing during a crossing settles it immediately.

In browsers with scroll timelines, the emblem, title and motto recede together in perspective. The rising edge covers the inscription while the active exhibition travels behind the glass. The opaque obsidian backing keeps the artwork hidden until the edge passes. In other browsers the sections travel together. Both follow the dynamic viewport height. To replay, scroll down and back up, then resize or toggle fullscreen with the Index in view. Check the landing position, try the horizontal domain controls and confirm a short caption still scrolls independently.

The Soundtracks waveform is available from page load. Keyboard input releases the remaining controls before the browser processes the original keystroke. Dormant visitors using assistive technology can activate “Open the archive.” Reduced motion gives immediate access, skips the canvas, disables the pulse and uses immediate index scrolling. Direct routes also bypass the introduction.

A completed or intentionally skipped introduction sets `sine.awakening.v1` in session storage. An interrupted introduction can replay on refresh. When storage is unavailable, the current document remembers completion during navigation. For a fresh development preview, navigate to the [replay route](http://localhost:5174/?replay=1#/) from a Playwright page. The development build consumes the query parameter on load.

## Obsidian material

[ObsidianSurface](../src/motion/obsidian/ObsidianSurface.tsx) accepts a start timestamp from `performance.now()` in milliseconds and an optional material configuration. A null start produces the static CSS finish. [material.ts](../src/motion/obsidian/material.ts) defines the normalized origin measured from the bottom left, amplitude, damping, strength of reflection, wavefront width, duration and resolution limits.

The [renderer](../src/motion/obsidian/renderer.ts) draws one fullscreen triangle. The [fragment shader](../src/motion/obsidian/surface.frag.glsl) computes a single broad crest in units of the shorter viewport edge. Its travel distance includes the farthest corner and enough margin for the crest to leave the frame. Its slope tilts reflected light. A resize updates the drawing buffer and aspect correction. The backing store targets at most 1.25 device pixels per CSS pixel and approximately 393,216 pixels in total. The shader skips the lighting calculation beyond four crest widths, where the reflected alpha rounds to zero. The emblem and lettering stay at native resolution.

The surface starts with a layered CSS reflection and loads the shader on demand. Failed initialization or context loss leaves the reflection running on the same clock. Restoring the context recreates the GPU resources at the current time. The renderer suspends drawing when hidden or offscreen. Cleanup cancels frames and animations, disconnects observers, removes listeners and releases the WebGL resources.

### Tuning the single crest

The shader uses the slope of one Gaussian crest. Its width is measured against the shorter viewport dimension, so a circle stays circular in portrait and landscape. Amplitude and reflection control the visible contrast. Damping acts on elapsed progress. Travel speed follows from the distance to the farthest corner plus four crest widths, divided by the duration. If the duration changes, review the overlapping reveal intervals in the timing score.

The fallback uses one radial gradient with adjacent shadow and highlight stops. Its innermost transparent stop is at 69% of the gradient radius. The resize calculation uses that same fraction to put the trailing edge at the farthest corner at full scale. Keep those two values together when adjusting the gradient. Check both renderers after changing the appearance.

## Assets, routes and verification

The approved master is `The Archive/Artworks/Design Systems/SiNE-Circular-Emblem.svg` in the sibling archive checkout. Its bundled copy is [SiNE-Circular-Emblem.svg](../src/art/SiNE-Circular-Emblem.svg). The smaller masthead uses the separate principal logo. The Grand Index at `#archive-index` stretches one transform track across the registered exhibitions. Domain titles carry a stationary pearl inscription. Hover or keyboard-focus a domain entry or Systems record to uncover the spectrum within its lettering over 300 ms. The edge labels reveal it along their vertical reading direction on desktop and horizontally on phones. Leaving covers the lettering over 180 ms, and reduced motion shows the state immediately. Hovering over the arrow or label and its surrounding target previews eight percent of the adjacent room. On desktop each target is centered vertically, is 44 to 96px wide, and extends 20px above and below its contents. Leaving reverses the preview, and selecting continues from the current position using the shared 650 ms settle and easing tokens. Under reduced motion, selection is immediate and hover leaves the rooms stationary. The entrance score is independent. For direct interaction review, navigate to the [Grand Index](http://localhost:5174/#archive-index) from a Playwright page.

Use Playwright’s bundled headless Chromium for live previews and inspect the rendered captures. Run `npm run build` and `npm test` for the Chromium regression suite. Playwright loads the production bundle directly into Chromium through request interception, without starting a local server. Sequence screenshots are written under `test-results/awakening/`. Frame timing depends on the browser, GPU and viewport.

For visual changes, inspect the impact and propagation captures for one readable crest, then compare the fallback capture. Use the development replay in Playwright and wait for the emblem before moving the simulated pointer. Capture the wave passing the corners and the Index link arriving last. [Awakening tests](../tests/awakening.spec.ts) cover sequencing, resizing, context loss, session behavior and keyboard access. [Systems tests](../tests/systems.spec.ts) cover locale switching and navigation from the directory into the records.

## Individual examination

Use Playwright to hover over Redactory on [Ec’lesia’s Overview](http://localhost:5174/?lang=en#/characters/eclesia-wonderwall), hold, then move away. A fine edge with a softened upper boundary uncovers the stationary Pearl Spectrum from left to right over the shared 300 ms selection interval. Leaving covers it again over the 180 ms control interval. Biography uses the same timing on a translucent surface while Overview keeps its selection rail. On Grand Index the reveal travels through the lettering. The dossier controls catch an upper edge, and language and fullscreen controls catch a shallow reflection. Keyboard focus adds the existing outline. Touch provides press feedback and reduced motion immediately shows the corresponding state. Repeat in Portuguese and on a narrow viewport to see the selected tab’s rail move to its upper edge.

Open the [examination replay](http://localhost:5174/#/characters/lenore-engelmeyer) and move between Overview and Biography. The right reading edge stays anchored. On desktop the common caption container widens inward by up to 80px over the 300 ms selection interval. Its category, name, designation, divider and section content move together. The name uses a stable measure drawn from the Overview territory, while the phone layout keeps fixed gutters. Navigation and the decoded hero stay stationary. Prose enters from 5px below. The outgoing layer becomes inert immediately and fades over 180 ms. When the identity leaves less than 112px, the complete examination territory becomes the scroll surface. With the reading panel focused, Home and End jump to the bounds of that surface. The active reading surface resets its scroll on a record, section or locale change. The tab receiving keyboard activation keeps focus.

Open [Al’ithia’s Overview](http://localhost:5174/#/characters/alithia-wonderwall) and activate More details with a click or Enter. The native disclosure reveals the individual facts between the six standard particulars and the capability profiles. Its chevron turns over the shared 180 ms control interval and switches immediately in reduced motion. Check the reverse with Space and replay on a phone.

Replay the section change at 2560 × 1080 and 5120 × 1440. Ultrawide examination sizes the illustration by viewport height and keeps it stationary while the reading territory extends inward. The illustration's horizontal edge fade follows the artwork when Complete Dossier moves it left. The obsidian backing remains in place.

The upward chevron and its localized **Characters** label are visible at rest. The centered desktop target spans 280–360px by 66–80px. The phone target is 64px high, clears the bottom safe area and reserves space beneath the examination tabs. The chevron’s highlight varies in opacity over a 5.2-second cycle. Attention across the target strengthens the floor reflection over 180 ms, and direct hover or visible keyboard focus gives it its strongest reflection. Activation opens the Registry. The highlight rests at a fixed intensity under reduced motion and pauses while the Registry or dossier is open.

Replay the threshold in Playwright over both Le’nore’s and Hisui’s artwork. Move the simulated pointer into the outer area, across the chevron, then away. Send Tab and Enter to open the Registry and Escape to return focus to the threshold. Check narrow or short layouts with a long name and confirm that the entire heading follows the reading territory. [Examination regressions](../tests/examination.spec.ts) cover all four sections and an isolated long-name publication.

## Characters exhibition

### Grand Index threshold

Open the [Grand Index](http://localhost:5174/#archive-index) in Playwright and hover or keyboard-focus **Characters ↗** to reveal the Pearl Spectrum in the label. Follow the link, then return through **Grand Index**. Playwright’s Back and Forward can replay the crossing. The featured hero keeps its responsive source, crop and mounted image element. Its desktop and phone lighting layers blend over the shared 650 ms settle. [CharacterThreshold](../src/grand-index/CharacterThreshold.tsx) measures the name and designation in both layouts. Matching lines travel word by word. When the name wraps differently or fills the reading area, the heading travels as a block with the designation beneath it. The layout keeps its native wrapping and scrolling. An interrupted crossing starts from the visible position. A viewport resize settles the text in the new layout.

| Interface | Opening | Returning |
| --- | --- | --- |
| Name, designation and lighting | 0–650 ms | 0–650 ms |
| Index breadcrumb, arrows, featured note and entry | Withdraw over 180 ms | Reappear over 180 ms. The featured label waits until 380 ms to clear the returning name. |
| Examination label, left navigation, return and top controls | 70–370 ms | Withdraw over 180 ms |
| Reading panel | 235–535 ms on desktop and 280–580 ms on phones | Withdraws over 105 ms to clear the moving name |
| Characters control | Rises from below the viewport and fades in from 145–445 ms | Lowers and fades over 180 ms |

Watch the bottom edge when crossing from the Index at desktop and phone widths. The chevron, label and floor reflection rise together across the height of the target and its safe-area clearance. Visible keyboard focus settles the control immediately.

The Grand Index supplies the featured record to the Characters exhibition. While the Characters room is visible, the gallery rotates to another random published record every eight seconds. Once the next portrait decodes, it dissolves over the fully visible current portrait in 650 ms. The featured label stays visible. The current caption holds for the first 300 ms. The entry link then switches to the incoming subject as the two captions crossfade in place over their own 300 ms interval. Only the incoming caption is exposed to assistive technology during the overlap. Both captions hold their natural positions. To replay, wait for a new portrait, then select Characters to see the name travel into the examination layout. The visible name, entry link and examination route continue to identify the current portrait until the new hero decodes. Selecting **Characters** uses the displayed record, and the shared movement follows its identity. An Index selection change alone does not start the examination transition.

Try the return again after selecting another Registry portrait. The Index restores its current featured selection. The outgoing portrait and identity hold until the featured image decodes, then dissolve into the featured composition over 300 ms. Index navigation and keyboard focus follow the route immediately. Direct examination links and reloads settle in place. Reduced motion removes travel and fades. Repeat on a phone and in Portuguese, then check keyboard focus and the name on a short viewport. [Threshold regressions](../tests/character-threshold.spec.ts) capture the crossing in `test-results/react-review/`.

Watch one gallery rotation at 2560 × 1080 or wider. Each gallery scene carries the illustration and its full-stage obsidian backing through the 650 ms dissolve. At the end of the dissolve the incoming scene already fills the stage, so clearing the old scene produces no visible change.

### Registry handoff

Open [Characters](http://localhost:5174/#/characters/lenore-engelmeyer/biography) and activate the bottom **Characters** control. The native modal keeps the hero and reading surface mounted underneath. A single smoky backdrop fades in over the shared 300 ms selection interval as the glass panel rises over 480 ms. The grid and return control travel together. Escape, Return to record, Back, or selecting the current subject lowers the panel over 390 ms. Opening adds a same-URL history entry so Back and Forward can dismiss and reopen discovery.

[CharactersShowcase](../src/grand-index/CharactersShowcase.tsx) stages only the intended hero and awaits the mounted image's responsive decode. The pending card and localized status acknowledge input during the wait. Another choice, dismissal or route departure invalidates the pending result. The requested record replaces the discovery history entry and opens Overview. The original record and section remain one Back away.

Selecting a new subject reveals the decoded hero through a rectangular opening in the glass and smoke. The opening grows from the center of the selected portrait to its visible bounds in the first 23% of the 650 ms settle, then expands to the viewport. The Registry measures the portrait against the vertical scroll area at handoff. If the user has scrolled the card out of view, the reveal uses its activation position. Percentage coordinates adapt to a resize. Closing the Registry without a new subject keeps the downward motion. Failed delivery uses the downward motion and shows the requested record's localized unavailable state. Reduced motion settles the glass and hero immediately.

Replay both directions between Le'nore and Hisui. Review the glass, vertical browsing and the resulting record at desktop and phone sizes. The centered return control remains visible. A hovered card rises 5px, scales to 1.018 over the shared 180 ms control interval. The stationary spectrum reveals itself across the name and lower glass bevel over 300 ms and withdraws over 180 ms. A pending selection holds the reflection through the aperture. Reduced motion keeps the optical feedback and skips the lift. [Character regressions](../tests/characters.spec.ts) write captures under `test-results/react-review/`. For deliberate network and decode waits, see [publication regressions](../tests/publication.spec.ts).

### Complete Dossier expansion

Dossier Mode retains the mounted individual, its decoded hero and the examination section. The shared `settle` token (650 ms) coordinates the artwork translation and the inward reveal of the obsidian reading surface. The glass seam carries a tapered Pearl Spectrum reflection. It brightens when a contents control receives pointer or keyboard attention. Contents lettering reveals the shared spectrum over 300 ms and withdraws over 180 ms. The current heading retains its pearl rail and spectral lettering during reading. The seam follows the revealed edge while the document holds its reading geometry. Over the 180 ms control interval the navigation retracts slightly as it fades, the caption and Registry threshold fade, and Close Dossier comes into view. Focus moves to Close Dossier as soon as the outgoing controls become inert. Closing reverses the geometry and returns focus to Complete Dossier in the preceding section. A direct visit closes to Overview. Ordinary section changes retain their 300 ms transition.

On desktop the surface starts near the left third and reaches the right and lower viewport edges beneath the shared header. Close Dossier occupies the lower-left navigation territory. At tablet widths the contents fold into a disclosure. On phones the seam forms a horizontal sill beneath the character, and the close control sits in a fixed footer with space reserved below the scroll region. When a long title and short viewport leave too little room, the dossier layout itself can scroll to make the full title and document reachable. Reduced motion settles the composition immediately and uses instant heading navigation.

In Playwright, open an examination section on the normal localhost character route and choose Complete Dossier. Capture the seam and artwork as they settle, scroll into the document, then choose Close Dossier to verify that the preceding section and focus return. Replay both directions and interrupt either before it settles. The publication fixture in [dossier.spec.ts](../tests/dossier.spec.ts) exercises the same English dossier in both interface languages.

### Soundtrack pane

The quick player's Tracks button brings the listening room down from above the viewport over the shared 650 ms settle. The masthead, player and catalog travel together. A single stationary backdrop diffuses the reading surface and fades in over the 300 ms selection interval. Dismissal lifts the sheet and clears the backdrop over 300 ms, then releases native modal focus. One audio element remains mounted across routes and panel transitions.

The sheet fits the dynamic viewport. Only the track list scrolls. The selected row comes into view on opening, track changes and resizing. At a sheet width of at least 1,160px and height of at least 640px, the notes occupy their own column. Smaller layouts keep them with the player or, when height is limited, in a Track details disclosure beneath the selected row.

The current row shares its Pearl Spectrum rail and background wash with the incoming row through a spring with stiffness 500 and damping 40. Row numbers crossfade with the current waveform. Transport and row actions update playback immediately and give the title, credits and notes their direction. Text exits over 160 ms and enters over 350 ms with an 8px offset and a brief 6px blur. The cover begins its 300 ms crossfade once its replacement decodes. Adjacent covers have low-priority preload hints. A sampled cover tint fades around the sleeve. The progress fill eases with a horizontal transform.

Reduced motion uses short opacity fades. The row rail and progress fill update immediately, and the waveform stays steady. The panel reads the live preference from the shared motion system.

To replay, open an examination, select the waveform and choose Tracks. Use Space at the masthead, move both ways with the arrow keys, and jump several rows with a click. Check that arrows still adjust focused sliders. Scroll to the last track and verify the player stays in place in landscape and portrait. Dismiss with Escape and reopen with browser Forward. Check the retained section, playhead, focus and mobile scroll, including from the Registry dialog.

Activate the waveform to reveal the compact player. Its glass opens down over the shared 300 ms selection interval. The upper reflection spreads from the waveform over the 650 ms settle. In the Registry footer the player opens upward and the lower edge catches the light. A new recording fades in its title and artist while the cover crossfades after decoding. Reduced motion opens the panel immediately and keeps the reflection still.

Activate the waveform again, press Escape, click outside or tab away to retract the player over the 180 ms control interval. Escape returns focus to the waveform. The language selector appears only on the archive entrance. The Grand Index and interior rooms use the selected language.

To replay the shared emblem from the Grand Index, select Systems, then Redactory. The embedded Apocachynthion mark travels into the Threshold over 650 ms. Select Grand Index to carry it back to its original position in Systems. Reduced motion settles both routes immediately.
