export type InstrumentLayerId = 'casing' | 'core' | 'leaf' | 'register';
export type FormFactorId = 'pin' | 'lapel-ring' | 'implant';
export type ScriptModeId = 'broad' | 'prescriptive';
export type AnchorLensId = 'ferrous-tension' | 'ignition' | 'refraction';

export interface LayerMeta {
  id: InstrumentLayerId;
  code: string;
  shortLabel: string;
  title: string;
  tag: string;
  hotspot: { x: number; y: number; side: 'left' | 'right'; callout: string };
}

export const instrumentLayers: readonly LayerMeta[] = [
  {
    id: 'casing',
    code: '01',
    shortLabel: 'Casing',
    title: 'How a Point is worn',
    tag: 'OUTER CASING',
    hotspot: { x: 47, y: 20, side: 'right', callout: 'CASING' },
  },
  {
    id: 'core',
    code: '02',
    shortLabel: 'Crystal Core',
    title: 'The BrightCrystal core',
    tag: 'ROUTING LATTICE',
    hotspot: { x: 50, y: 45, side: 'left', callout: 'CRYSTAL CORE' },
  },
  {
    id: 'leaf',
    code: '03',
    shortLabel: 'Leaf Bay',
    title: 'Leaves and Scripts',
    tag: 'BAY // ~1 CM INSCRIBED LEAF',
    hotspot: { x: 56, y: 63, side: 'right', callout: 'LEAF BAY' },
  },
  {
    id: 'register',
    code: '04',
    shortLabel: 'Register',
    title: 'Protected Register',
    tag: 'PROTECTED RECORD',
    hotspot: { x: 47, y: 80, side: 'left', callout: 'REGISTER' },
  },
];

export interface FormFactorSpec {
  id: FormFactorId;
  shortLabel: string;
  summary: string;
}

export const formFactors: readonly FormFactorSpec[] = [
  {
    id: 'pin',
    shortLabel: 'PIN',
    summary: 'The Academy pin puts the crystal and the slot for a Leaf in a long, narrow case. Look just below the core to see where the Leaf fits.',
  },
  {
    id: 'lapel-ring',
    shortLabel: 'LAPEL / RING',
    summary: 'A smaller case lets a Redactor wear the Point on a lapel or a finger. Both hands stay free while the crystal does the same work.',
  },
  {
    id: 'implant',
    shortLabel: 'IMPLANT',
    summary: 'A Redactor can carry the Point under the skin. The implant still needs a crystal core and keeps the same protected record as a pin.',
  },
];

export interface AnchorLensExpression {
  id: AnchorLensId;
  label: string;
  anchorClass: string;
  material: string;
  behavior: string;
  manifestation: string;
  svgMotif: 'ferrous' | 'ignition' | 'refraction';
}

export const anchorLenses: readonly AnchorLensExpression[] = [
  {
    id: 'ferrous-tension',
    label: 'Ferrous Tension',
    anchorClass: 'METALLIC // LOAD-BEARING',
    material: 'Cold-drawn iron wire & riveted spring-steel frame',
    behavior: 'High rigidity, crisp mechanical hinges, minimal thermal drift',
    manifestation:
      'The Broad Script routes a taut steel-frame Articulated Chair whose joints lock under compression with dry metallic snap.',
    svgMotif: 'ferrous',
  },
  {
    id: 'ignition',
    label: 'Ignition',
    anchorClass: 'THERMAL // COMBUSTIVE',
    material: 'Kiln-blackened sintered alloy & heat-tempered ceramic slats',
    behavior: 'Warm to the touch, rapid thermal equilibrium, charred matte grain',
    manifestation:
      'The identical Script resolves as a dark, fire-cured trestle chair whose articulated ribs radiate faint residual heat after seating.',
    svgMotif: 'ignition',
  },
  {
    id: 'refraction',
    label: 'Refraction',
    anchorClass: 'OPTICAL // PRISMATIC',
    material: 'Laminated clear-prism mineral planes & tensioned quartz pins',
    behavior: 'Bends ambient light along stress lines; clean edge dispersion',
    manifestation:
      'The same Broad Script resolves into faceted optical panes that stay structurally solid while splitting overhead light across the floor.',
    svgMotif: 'refraction',
  },
];

export interface QuireItem {
  slot: string;
  id: string;
  name: string;
  kind: 'Broad' | 'Prescriptive';
  brief: string;
  hasAnchorLens?: boolean;
}

export const commonQuireItems: readonly QuireItem[] = [
  {
    slot: '01',
    id: 'articulated-chair',
    name: 'Articulated Chair',
    kind: 'Broad',
    brief: 'The Script specifies a seat that folds and supports weight. Try the same chair with three different Anchors.',
    hasAnchorLens: true,
  },
  {
    slot: '02',
    id: 'self-inking-pen',
    name: 'Self-Inking Pen',
    kind: 'Prescriptive',
    brief: 'A pen with its own supply of ink for notes or signatures.',
  },
  {
    slot: '03',
    id: 'bound-notebook',
    name: 'Bound Notebook',
    kind: 'Broad',
    brief: 'A bound set of blank pages for writing or sketching.',
  },
  {
    slot: '04',
    id: 'insulated-vessel',
    name: 'Insulated Drinking Vessel',
    kind: 'Prescriptive',
    brief: 'An empty cup or flask that slows heat loss. The Redactor supplies the drink.',
  },
  {
    slot: '05',
    id: 'chronometer',
    name: 'Pocket Chronometer',
    kind: 'Prescriptive',
    brief: 'A portable clock for keeping time.',
  },
  {
    slot: '06',
    id: 'mirror',
    name: 'Pocket Mirror',
    kind: 'Prescriptive',
    brief: 'A small protected mirror for inspection or signalling.',
  },
  {
    slot: '07',
    id: 'weather-canopy',
    name: 'Weather Canopy',
    kind: 'Broad',
    brief: 'A compact umbrella or parasol. Its shape and finish can vary with the Anchor.',
  },
  {
    slot: '08',
    id: 'utility-set',
    name: 'Compact Utility Set',
    kind: 'Broad',
    brief: 'A folding set of tools for measuring, fastening and small repairs.',
  },
  {
    slot: '09',
    id: 'hand-lantern',
    name: 'Hand Lantern',
    kind: 'Prescriptive',
    brief: 'A portable light enclosed in a protective housing.',
  },
  {
    slot: '10',
    id: 'utility-cloth',
    name: 'Utility Cloth',
    kind: 'Broad',
    brief: 'A clean cloth for wrapping, padding or first aid.',
  },
];

export const registerTelemetry = [
  { key: 'TIMESTAMP', value: '1568.04.19 · 08:14:22 IC', tone: 'neutral' as const },
  { key: 'BAND', value: 'SHALLOW', tone: 'aqua' as const },
  { key: 'ROUTE FAMILY', value: 'COMMON QUIRE // BROAD-01', tone: 'neutral' as const },
  { key: 'MARK CHECK', value: 'PASS · MARK II SEALED', tone: 'lilac' as const },
  { key: 'NEARBY ACTIVITY', value: 'NONE DETECTED', tone: 'aqua' as const },
];
