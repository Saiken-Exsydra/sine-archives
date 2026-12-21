# Apocachynthion educational illustrations

The Academy draws a figure around one question. The Depth instrument compares bands of pressure. The trajectory plate distinguishes descent from the ability to return. The workbench follows a physical cause and its consequence. Each composition uses SiNE Imperial Obsidian (`#101115`), Wonderwall Pearl Spectrum accents, optical glass framing, and precise geometry, while keeping subject-local semantic colors inside scientific diagrams to distinguish physical states.

## Drawing a figure

Use inline SVG for geometry that needs to stay sharp, carry meaning, or change independently. Use the [asset pipeline](ASSET_PIPELINE.md) for approved artwork and published image assets.

1. Put reusable figures in [the illustrations directory](../src/apocachynthion/illustrations/). Keep scene-specific geometry with the lesson that uses it.
2. Use [AcademyFigure and DiagramSvg](../src/apocachynthion/illustrations/AcademyFigure.tsx) for the frame, caption, and accessible SVG title and description. Compose the actual drawing with paths, shapes and groups suited to the subject. Use `useId()` for each local gradient, pattern, clip path or marker.
3. Use the [shared figure styles](../src/apocachynthion/illustrations/illustrations.css) for thin reference rules, dashed boundaries, trajectories and native range controls. Use `vector-effect="non-scaling-stroke"` where the rendered line weight needs to stay constant. [WaterStudy](../src/apocachynthion/illustrations/WaterStudy.tsx) supplies a common surface and band boundaries for depth comparisons.
4. Set titles in the Academy serif and annotations in the reading type. Prefer live HTML for labels that need to wrap. Localize the visible labels and captions, accessible description and controls in English and Brazilian Portuguese. Inspect both with the actual drawing.
5. Use pearl for controlled or ordinary motion, amber for unwanted descent, and muted red for the loss of independent return. Pair each semantic color with a shape, line pattern or visible label. The [trajectory plate](../src/apocachynthion/illustrations/DiveOutcomes.tsx) uses a return arrow, a continued dashed descent and a blocked return.

## Interactive water & depth diagrams

Interactive depth studies (starting with `DiveDepthFigure`) are built as a reusable four-layer stack exported from [`src/apocachynthion/illustrations/index.ts`](../src/apocachynthion/illustrations/index.ts):

1. **Frame & accessible SVG (`AcademyFigure`, `DiagramSvg`)** — Provides the Imperial Obsidian figure frame, header indicator, caption, and `useId()`-wired `<title>`/`<desc>` accessibility.
2. **Water cross-section (`WaterStudy`)** — Renders the `600 × 340` SVG water volume (`waterStudy.surface = 43`, `shallowEnd = 145`, `deepEnd = 235`, `bottom = 320`) with a three-stop CSS-variable gradient (`--figure-water-light`, `--figure-water-mid`, `--figure-water-dark`), wavy surface line, and dashed band dividers.
3. **Interactive engine (`InteractiveWaterDiagram`)** — Owns the `0..100` depth slider, clickable band buttons (`Shallow Dive`, `Deep Dive`, `Abyssal Dive`), `DepthDiagramState` math (`depthToY`, `resolveDepthBand`, `yToAtmosphereMood`), and `data-depth-tone` styling.
4. **Page-wide water atmosphere (`DiveAtmosphereProvider`, `useDiveAtmosphere`)** — Connects any interactive diagram inside the Dive to the full-page WebGL ocean shader ([`ocean.frag.glsl`](../src/apocachynthion/dive/ocean.frag.glsl) `uniform float mood`) and its CSS fallback (`data-dive-tone` in [`dive.css`](../src/apocachynthion/dive/dive.css)). When rendered outside a provider (such as in a Library paper), the diagram works standalone with zero extra wiring.

### Depth tones & color progression

Setting `data-depth-tone` on `.dive-depth-figure` (and `data-dive-tone` + `mood` on `.academy-dive`) shifts both the diagram water and the full-page ocean background together:

| Tone | Band / `mood` | Visual palette |
| --- | --- | --- |
| `surface` / `shallow` | Surface & Shallow Dive (`0.0`) | Cool teal-slate water with pearl (`#c9e3e8`) labels, indicator, and trace |
| `deep` | Deep Dive (`1.0`) | Darker midnight-navy water with deep cobalt-blue (`#5c92de`) writing, indicator, and trace |
| `abyssal` | Abyssal Dive (`2.0`) | Near-black obsidian water with crimson red (`#d9384a`) writing, indicator, trace, and underwater glow |

### Replicating & creating new interactive diagrams

Import the shared primitives from [`src/apocachynthion/illustrations`](../src/apocachynthion/illustrations/index.ts) and configure `InteractiveWaterDiagram` with your concept’s bands and copy:

```tsx
import {
  InteractiveWaterDiagram,
  standardBandCenters,
  standardBandTargets,
  type DepthBandSpec,
} from '../illustrations';

const bands: DepthBandSpec[] = [
  { id: 'shallow', name: 'Shallow Dive', gloss: 'Surface anchors', tone: 'shallow', centerY: standardBandCenters[0], targetDepth: standardBandTargets[0] },
  { id: 'deep', name: 'Deep Dive', gloss: 'Heavy load', tone: 'deep', centerY: standardBandCenters[1], targetDepth: standardBandTargets[1] },
  { id: 'abyssal', name: 'Abyssal Dive', gloss: 'Foundational strain', tone: 'abyssal', centerY: standardBandCenters[2], targetDepth: standardBandTargets[2] },
];

export function AnchorTensionFigure() {
  return <InteractiveWaterDiagram
    title="Anchor Tension"
    description="Shows how anchor strain increases across Dive bands."
    caption="Move the marker or click a band to compare tension."
    surfaceLabel="Surface"
    exploreLabel="Explore Anchor Tension"
    descentLabel="Greater Depth"
    markerLabel="Anchor"
    bands={bands}
  />;
}
```

To draw **custom SVG geometry** driven by the live slider/band state instead of the default vertical trace, pass a render function as `children` (and optionally `annotations` for HTML overlays):

```tsx
<InteractiveWaterDiagram {...props}>
  {({ y, tone, mood }) => (
    <>
      <path d={`M116 43 C116 ${(43 + y) / 2} 220 ${y} 260 ${y}`} className="figure-trajectory depth-trace" />
      <circle cx="260" cy={y} r={5 + mood * 2} fill="currentColor" className="depth-marker" />
    </>
  )}
</InteractiveWaterDiagram>
```

**Using a new diagram across Redactory:**
- **In the Dive lesson (`JohnDive.tsx`):** Render the component directly; `syncAtmosphere` defaults to `true` so it automatically tints the page’s water background. Pass `syncAtmosphere={false}` if a secondary diagram should stay local.
- **In Instruments or other Redactory rooms:** Render the component directly (it works standalone, or wrap a room in `<DiveAtmosphereProvider>` to connect a room-level background).
- **In Library papers:** Register the component in [`src/apocachynthion/library/diagrams.ts`](../src/apocachynthion/library/diagrams.ts) under `'diagram:<your-id>'` and embed `![Alt text](diagram:<your-id>)` in the manuscript.

## Motion and static states

Start with a readable frame for each state. Give an interactive instrument a native control and a meaningful accessible value. Use the [shared Motion provider](MOTION_ARCHITECTURE.md#shared-motion) and Motion values for continuous properties on the SVG. Let React update discrete changes such as the current stage label.

Tie scroll demonstrations to the existing Academy scroll container. At each stage, put the relevant explanation next to the visible figure. Pin a figure when visitors benefit from seeing a change in place. Keep the ordinary scroll direction and provide a settled frame or manual stage control under reduced motion. [John’s workbench](../src/apocachynthion/dive/IllustratedSequence.tsx) shows the two paths. Its nail travel resolves independently of the hammer’s visibility.

Keep diagrams lightweight and stop scroll or visibility effects on unmount. Review rendered figures at desktop and phone widths, then check keyboard controls, contrast, reduced motion and any reused SVG IDs in headless Chromium.

## Embedding a figure in a Library entry

Register the finished figure by a stable `diagram:` destination in [the Library diagram register](../src/apocachynthion/library/diagrams.ts). The component reads the site locale and supplies its own labels and accessible description. Register figures that work independently of any particular lesson, with self-contained controls when needed.

On its own line in an approved manuscript, add a Markdown image with an edition-appropriate description and the registered destination.

```markdown
![John’s position in the Dive bands](diagram:dive-depth)
```

The reader also supports `diagram:dive-outcomes` and `diagram:inscription`. Standard publication image IDs still use the asset pipeline. An unknown destination renders the manuscript description. Follow the [Library publication workflow](../README.md#library-publications) to review and register each language edition.

## First implementation

[The Dive](http://localhost:5174/#/systems/redactory?section=dive) follows a single exercise from the workbench through entry, Depth, manifestation, release and return. The later trajectory comparison is hypothetical. Water and drafting geometry visualize relations described by the lesson. They serve as teaching models, with Depth bands scaled for legibility.

Editorial grounding comes from *The Redactory Codex* I.1, III, IV.1, V and IX, *The Redactor Life and Academy Codex* III and IV, *The Script and Leaf Codex* I, *The Interface Doctrine*, and the published Index Theorem. The private Archive’s root and Codices READMEs establish source priority.
