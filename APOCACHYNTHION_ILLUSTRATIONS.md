# Apocachynthion educational illustrations

The Academy draws a figure around one question. The Depth instrument compares bands of pressure. The trajectory plate distinguishes descent from the ability to return. The workbench follows a physical cause and its consequence. Each composition uses the Academy’s silver typography, charcoal field and precise geometry.

## Drawing a figure

Use inline SVG for geometry that needs to stay sharp, carry meaning, or change independently. Use the [asset pipeline](ASSET_PIPELINE.md) for approved artwork and published image assets.

1. Put reusable figures in [the illustrations directory](src/apocachynthion/illustrations/). Keep scene-specific geometry with the lesson that uses it.
2. Use [AcademyFigure and DiagramSvg](src/apocachynthion/illustrations/AcademyFigure.tsx) for the frame, caption, and accessible SVG title and description. Compose the actual drawing with paths, shapes and groups suited to the subject. Use `useId()` for each local gradient, pattern, clip path or marker.
3. Use the [shared figure styles](src/apocachynthion/illustrations/illustrations.css) for thin reference rules, dashed boundaries, trajectories and native range controls. Use `vector-effect="non-scaling-stroke"` where the rendered line weight needs to stay constant. [WaterStudy](src/apocachynthion/illustrations/WaterStudy.tsx) supplies a common surface and band boundaries for depth comparisons.
4. Set titles in the Academy serif and annotations in the reading type. Prefer live HTML for labels that need to wrap. Localize the visible labels and captions, accessible description and controls in English and Brazilian Portuguese. Inspect both with the actual drawing.
5. Use pearl for controlled or ordinary motion, amber for unwanted descent, and muted red for the loss of independent return. Pair each semantic color with a shape, line pattern or visible label. The [trajectory plate](src/apocachynthion/illustrations/DiveOutcomes.tsx) uses a return arrow, a continued dashed descent and a blocked return.

## Motion and static states

Start with a readable frame for each state. Give an interactive instrument a native control and a meaningful accessible value. Use the [shared Motion provider](MOTION_ARCHITECTURE.md#shared-motion) and Motion values for continuous properties on the SVG. Let React update discrete changes such as the current stage label.

Tie scroll demonstrations to the existing Academy scroll container. At each stage, put the relevant explanation next to the visible figure. Pin a figure when visitors benefit from seeing a change in place. Keep the ordinary scroll direction and provide a settled frame or manual stage control under reduced motion. [John’s workbench](src/apocachynthion/dive/IllustratedSequence.tsx) shows the two paths. Its nail travel resolves independently of the hammer’s visibility.

Keep diagrams lightweight and stop scroll or visibility effects on unmount. Review rendered figures at desktop and phone widths, then check keyboard controls, contrast, reduced motion and any reused SVG IDs in headless Chromium.

## Embedding a figure in a Library entry

Register the finished React figure by a stable `diagram:` destination in [the Library diagram register](src/apocachynthion/library/diagrams.ts). The component reads the site locale and supplies its own labels and accessible description. Register figures that work independently of any particular lesson, with self-contained controls when needed.

On its own line in an approved manuscript, add a Markdown image with an edition-appropriate description and the registered destination.

```markdown
![John’s position in the Dive bands](diagram:dive-depth)
```

The reader also supports `diagram:dive-outcomes` and `diagram:inscription`. Standard publication image IDs still use the asset pipeline. An unknown destination renders the manuscript description. Follow the [Library publication workflow](README.md#library-publications) to review and register each language edition.

## First implementation

[The Dive](http://localhost:5174/#/systems/redactory?section=dive) follows a single exercise from the workbench through entry, Depth, manifestation, release and return. The later trajectory comparison is hypothetical. Water and drafting geometry visualize relations described by the lesson. They serve as teaching models, with Depth bands scaled for legibility.

Editorial grounding comes from *The Redactory Codex* I.1, III, IV.1, V and IX, *The Redactor Life and Academy Codex* III and IV, *The Script and Leaf Codex* I, *The Interface Doctrine*, and the published Index Theorem. The private Archive’s root and Codices READMEs establish source priority. The Master Development Questionnaire records the development history.
