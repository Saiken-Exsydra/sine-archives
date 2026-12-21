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

const instrumentLayers = (pt: boolean): readonly LayerMeta[] => [
  {
    id: 'casing',
    code: '01',
    shortLabel: pt ? 'Carcaça' : 'Casing',
    title: pt ? 'Como usar o Point' : 'How a Point is worn',
    tag: pt ? 'CARCAÇA EXTERNA' : 'OUTER CASING',
    hotspot: { x: 47, y: 20, side: 'right', callout: pt ? 'CARCAÇA' : 'CASING' },
  },
  {
    id: 'core',
    code: '02',
    shortLabel: pt ? 'Núcleo' : 'Crystal Core',
    title: pt ? 'O núcleo de BrightCrystal' : 'The BrightCrystal core',
    tag: pt ? 'REDE DE ROTAS' : 'ROUTING LATTICE',
    hotspot: { x: 50, y: 45, side: 'left', callout: pt ? 'NÚCLEO' : 'CRYSTAL CORE' },
  },
  {
    id: 'leaf',
    code: '03',
    shortLabel: pt ? 'Encaixe' : 'Leaf Bay',
    title: pt ? 'Folhas e Scripts' : 'Leaves and Scripts',
    tag: pt ? 'ENCAIXE // FOLHA GRAVADA DE ~1 CM' : 'BAY // ~1 CM INSCRIBED LEAF',
    hotspot: { x: 56, y: 63, side: 'right', callout: pt ? 'ENCAIXE' : 'LEAF BAY' },
  },
  {
    id: 'register',
    code: '04',
    shortLabel: pt ? 'Registro' : 'Register',
    title: pt ? 'Registro protegido' : 'Protected Register',
    tag: pt ? 'REGISTRO PROTEGIDO' : 'PROTECTED RECORD',
    hotspot: { x: 47, y: 80, side: 'left', callout: pt ? 'REGISTRO' : 'REGISTER' },
  },
];

export interface FormFactorSpec {
  id: FormFactorId;
  shortLabel: string;
  summary: string;
}

const formFactors = (pt: boolean): readonly FormFactorSpec[] => [
  {
    id: 'pin',
    shortLabel: pt ? 'ALFINETE' : 'PIN',
    summary: pt
      ? 'O alfinete da Academia tem uma carcaça comprida e estreita que abriga o cristal. Veja logo abaixo do núcleo onde a Folha se encaixa.'
      : 'The Academy pin puts the crystal and the slot for a Leaf in a long, narrow case. Look just below the core to see where the Leaf fits.',
  },
  {
    id: 'lapel-ring',
    shortLabel: pt ? 'LAPELA / ANEL' : 'LAPEL / RING',
    summary: pt
      ? 'Com uma carcaça menor, o Redactor pode usar o Point na lapela ou no dedo. As duas mãos ficam livres e o cristal funciona do mesmo jeito.'
      : 'A smaller case lets a Redactor wear the Point on a lapel or a finger. Both hands stay free while the crystal does the same work.',
  },
  {
    id: 'implant',
    shortLabel: pt ? 'IMPLANTE' : 'IMPLANT',
    summary: pt
      ? 'Dá pra usar o Point sob a pele. O implante também precisa de um núcleo de cristal e mantém o mesmo registro protegido do alfinete.'
      : 'A Redactor can carry the Point under the skin. The implant still needs a crystal core and keeps the same protected record as a pin.',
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

const anchorLenses = (pt: boolean): readonly AnchorLensExpression[] => [
  {
    id: 'ferrous-tension',
    label: pt ? 'Tensão no ferro' : 'Ferrous Tension',
    anchorClass: pt ? 'METAL // SUPORTE DE CARGA' : 'METALLIC // LOAD-BEARING',
    material: pt ? 'Fio de ferro trefilado a frio e estrutura rebitada de aço-mola' : 'Cold-drawn iron wire & riveted spring-steel frame',
    behavior: pt ? 'Estrutura rígida, dobradiças precisas e pouca variação com a temperatura' : 'High rigidity, crisp mechanical hinges, minimal thermal drift',
    manifestation: pt
      ? 'O Script aberto dá origem a uma cadeira articulada com estrutura de aço. Sob pressão, as juntas travam com um estalo metálico seco.'
      : 'The Broad Script routes a taut steel-frame Articulated Chair whose joints lock under compression with dry metallic snap.',
    svgMotif: 'ferrous',
  },
  {
    id: 'ignition',
    label: pt ? 'Ignição' : 'Ignition',
    anchorClass: pt ? 'CALOR // COMBUSTÃO' : 'THERMAL // COMBUSTIVE',
    material: pt ? 'Liga sinterizada escurecida no forno e ripas de cerâmica temperada' : 'Kiln-blackened sintered alloy & heat-tempered ceramic slats',
    behavior: pt ? 'Superfície morna e fosca com textura carbonizada. A temperatura se estabiliza rápido.' : 'Warm to the touch, rapid thermal equilibrium, charred matte grain',
    manifestation: pt
      ? 'O mesmo Script cria uma cadeira escura com base de cavalete, curada ao fogo. Quando você se senta, ainda sente um pouco de calor nas ripas articuladas.'
      : 'The identical Script resolves as a dark, fire-cured trestle chair whose articulated ribs radiate faint residual heat after seating.',
    svgMotif: 'ignition',
  },
  {
    id: 'refraction',
    label: pt ? 'Refração' : 'Refraction',
    anchorClass: pt ? 'ÓPTICA // PRISMAS' : 'OPTICAL // PRISMATIC',
    material: pt ? 'Placas laminadas de mineral transparente em forma de prisma e pinos de quartzo sob tensão' : 'Laminated clear-prism mineral planes & tensioned quartz pins',
    behavior: pt ? 'A luz se desvia ao longo das linhas de tensão e se divide em cores nas bordas.' : 'Bends ambient light along stress lines; clean edge dispersion',
    manifestation: pt
      ? 'Com o mesmo Script aberto, a cadeira ganha placas facetadas. Elas aguentam o peso e espalham pelo chão as cores da luz que vem de cima.'
      : 'The same Broad Script resolves into faceted optical panes that stay structurally solid while splitting overhead light across the floor.',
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

const commonQuireItems = (pt: boolean): readonly QuireItem[] => [
  {
    slot: '01',
    id: 'articulated-chair',
    name: pt ? 'Cadeira articulada' : 'Articulated Chair',
    kind: 'Broad',
    brief: pt
      ? 'O Script pede um assento dobrável que aguente peso. Experimente criar a mesma cadeira com três Anchors diferentes.'
      : 'The Script specifies a seat that folds and supports weight. Try the same chair with three different Anchors.',
    hasAnchorLens: true,
  },
  {
    slot: '02',
    id: 'self-inking-pen',
    name: pt ? 'Caneta com reservatório' : 'Self-Inking Pen',
    kind: 'Prescriptive',
    brief: pt ? 'Uma caneta com tinta própria pra fazer anotações ou assinar documentos.' : 'A pen with its own supply of ink for notes or signatures.',
  },
  {
    slot: '03',
    id: 'bound-notebook',
    name: pt ? 'Caderno encadernado' : 'Bound Notebook',
    kind: 'Broad',
    brief: pt ? 'Um conjunto de páginas em branco, presas pela lombada, pra escrever ou desenhar.' : 'A bound set of blank pages for writing or sketching.',
  },
  {
    slot: '04',
    id: 'insulated-vessel',
    name: pt ? 'Recipiente térmico' : 'Insulated Drinking Vessel',
    kind: 'Prescriptive',
    brief: pt
      ? 'Um copo ou uma garrafa que demora a perder calor. A bebida fica por conta do Redactor.'
      : 'An empty cup or flask that slows heat loss. The Redactor supplies the drink.',
  },
  {
    slot: '05',
    id: 'chronometer',
    name: pt ? 'Cronômetro de bolso' : 'Pocket Chronometer',
    kind: 'Prescriptive',
    brief: pt ? 'Um relógio portátil pra marcar o tempo.' : 'A portable clock for keeping time.',
  },
  {
    slot: '06',
    id: 'mirror',
    name: pt ? 'Espelho de bolso' : 'Pocket Mirror',
    kind: 'Prescriptive',
    brief: pt ? 'Um espelho pequeno com proteção, pra examinar algo ou mandar sinais.' : 'A small protected mirror for inspection or signalling.',
  },
  {
    slot: '07',
    id: 'weather-canopy',
    name: pt ? 'Guarda-chuva' : 'Weather Canopy',
    kind: 'Broad',
    brief: pt
      ? 'Um guarda-chuva ou uma sombrinha compacta. O formato e o acabamento dependem da Anchor.'
      : 'A compact umbrella or parasol. Its shape and finish can vary with the Anchor.',
  },
  {
    slot: '08',
    id: 'utility-set',
    name: pt ? 'Kit de ferramentas' : 'Compact Utility Set',
    kind: 'Broad',
    brief: pt
      ? 'Ferramentas dobráveis pra medir, prender peças e fazer pequenos reparos.'
      : 'A folding set of tools for measuring, fastening and small repairs.',
  },
  {
    slot: '09',
    id: 'hand-lantern',
    name: pt ? 'Lanterna de mão' : 'Hand Lantern',
    kind: 'Prescriptive',
    brief: pt ? 'Uma luz portátil dentro de uma caixa de proteção.' : 'A portable light enclosed in a protective housing.',
  },
  {
    slot: '10',
    id: 'utility-cloth',
    name: pt ? 'Pano multiuso' : 'Utility Cloth',
    kind: 'Broad',
    brief: pt ? 'Um pano limpo pra embrulhar objetos, amortecer impactos ou prestar primeiros socorros.' : 'A clean cloth for wrapping, padding or first aid.',
  },
];

const registerTelemetry = (pt: boolean) => [
  { key: pt ? 'DATA E HORA' : 'TIMESTAMP', value: pt ? '19/04/1568 · 08:14:22 CI' : '1568.04.19 · 08:14:22 IC', tone: 'neutral' as const },
  { key: pt ? 'FAIXA' : 'BAND', value: pt ? 'RASA' : 'SHALLOW', tone: 'aqua' as const },
  { key: pt ? 'GRUPO DE ROTAS' : 'ROUTE FAMILY', value: pt ? 'COMMON QUIRE // ABERTO-01' : 'COMMON QUIRE // BROAD-01', tone: 'neutral' as const },
  { key: pt ? 'VERIFICAÇÃO' : 'MARK CHECK', value: pt ? 'OK · MARK II SELADA' : 'PASS · MARK II SEALED', tone: 'lilac' as const },
  { key: pt ? 'ATIVIDADE PRÓXIMA' : 'NEARBY ACTIVITY', value: pt ? 'NENHUMA DETECTADA' : 'NONE DETECTED', tone: 'aqua' as const },
];

function instrumentsFor(pt: boolean) {
  return {
    instrumentLayers: instrumentLayers(pt),
    formFactors: formFactors(pt),
    anchorLenses: anchorLenses(pt),
    commonQuireItems: commonQuireItems(pt),
    registerTelemetry: registerTelemetry(pt),
  };
}

export const instruments = { en: instrumentsFor(false), 'pt-br': instrumentsFor(true) };
