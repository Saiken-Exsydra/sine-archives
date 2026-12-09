import type { AssetId } from '../images/publication';

export type EraId =
  | 'before-fracture'
  | 'fracture-shore'
  | 'coalition-famine'
  | 'imperial-founding'
  | 'industry-continuance'
  | 'glass-lattice'
  | 'long-green';

export interface EraAtmosphere {
  /** Primary radiant wash (RGB triplet, e.g. "226, 203, 239") */
  primary: string;
  /** Secondary counter-glow wash (RGB triplet) */
  secondary: string;
  /** Deep architectural field tint (RGB triplet) */
  deep: string;
  /** Accent hex used for era hairline and active indicator */
  accent: string;
  /** Radiant wash horizontal anchor percentage */
  anchorX: number;
  /** Radiant wash vertical anchor percentage */
  anchorY: number;
}

export interface HistoryEra {
  id: EraId;
  roman: string;
  label: string;
  span: string;
  summary: string;
  atmosphere: EraAtmosphere;
}

export interface HistoryImage {
  asset: AssetId;
  alt: string;
  caption: string;
  fit: 'cover' | 'contain';
  focalPoint?: string;
}

export interface HistoryLink {
  label: string;
  href: string;
}

export interface HistoryEvent {
  id: string;
  era: EraId;
  year: string;
  shortYear: string;
  title: string;
  category: string;
  teaser: string;
  summary: string[];
  significance: string;
  image?: HistoryImage;
  links?: HistoryLink[];
}

export const HISTORY_ERAS: readonly HistoryEra[] = [
  {
    id: 'before-fracture',
    roman: 'I',
    label: 'Before the Fracture',
    span: 'Undated · Deep History',
    summary: 'The seated Skyphons, ancient Terra, and the quiet anomaly that preceded the Imperial Calendar.',
    atmosphere: {
      primary: '226, 203, 239', // Opaline Lilac
      secondary: '126, 102, 186', // Celestial Violet
      deep: '26, 20, 42',
      accent: '#E2CBEF',
      anchorX: 28,
      anchorY: 30,
    },
  },
  {
    id: 'fracture-shore',
    roman: 'II',
    label: 'The Fracture & Early Shore',
    span: 'IY 0–564',
    summary: 'The Moon shears along its Twelvefold partitions, the Precursors withdraw, and the civil calendar begins.',
    atmosphere: {
      primary: '248, 247, 244', // Pearl White
      secondary: '164, 178, 206', // Lunar Platinum
      deep: '26, 30, 42',
      accent: '#CDD2DE',
      anchorX: 46,
      anchorY: 22,
    },
  },
  {
    id: 'coalition-famine',
    roman: 'III',
    label: 'Coalition & Ledger Famine',
    span: 'IY 742–1024',
    summary: 'Crystal cascades and a cognitohazardous archive collapse teach Synus to divide custody and distrust single networks.',
    atmosphere: {
      primary: '245, 233, 208', // Soft Ivory
      secondary: '166, 134, 92', // Parchment Ash
      deep: '38, 30, 22',
      accent: '#F5E9D0',
      anchorX: 62,
      anchorY: 36,
    },
  },
  {
    id: 'imperial-founding',
    roman: 'IV',
    label: 'Imperial Founding & Cisma',
    span: 'IY 1025–1248',
    summary: 'Selia falls, the Empire of Synus rises under House Faldryn, Ardeatus breaks away, and the northern front hardens.',
    atmosphere: {
      primary: '228, 171, 122', // Furnace Bronze-Ivory
      secondary: '148, 78, 52', // Ember Terracotta
      deep: '42, 22, 18',
      accent: '#E8B88A',
      anchorX: 38,
      anchorY: 42,
    },
  },
  {
    id: 'industry-continuance',
    roman: 'V',
    label: 'Industry & Continuance',
    span: 'IY 1249–1403',
    summary: 'SiNE takes its charter, House Wonderwall opens Project Kaleidoscope, and constitutional limits bind the Crown.',
    atmosphere: {
      primary: '205, 210, 222', // Pale Platinum
      secondary: '110, 140, 172', // Architectural Steel
      deep: '22, 30, 42',
      accent: '#CDD2DE',
      anchorX: 54,
      anchorY: 28,
    },
  },
  {
    id: 'glass-lattice',
    roman: 'VI',
    label: 'The Glass Lattice',
    span: 'IY 1404–1495',
    summary: 'Precursor GlassThreaders reach orbit, Clepsydra guards access, and the Empire fights on two fronts.',
    atmosphere: {
      primary: '189, 238, 240', // Ice Aqua
      secondary: '78, 152, 168', // Orbital Teal
      deep: '16, 36, 44',
      accent: '#BDEEF0',
      anchorX: 68,
      anchorY: 26,
    },
  },
  {
    id: 'long-green',
    roman: 'VII',
    label: 'The Long Green & Present',
    span: 'IY 1496–1568',
    summary: 'Half a century of imperial stability gives way to Empress Art’vice’s contested reign and the opening of the story.',
    atmosphere: {
      primary: '140, 216, 184', // Imperial Jade-Pearl
      secondary: '189, 238, 240', // Ice Aqua → Pearl convergence
      deep: '18, 38, 32',
      accent: '#BDEEF0',
      anchorX: 50,
      anchorY: 32,
    },
  },
];

export const HISTORY_EVENTS: readonly HistoryEvent[] = [
  // ERA I — BEFORE THE FRACTURE
  {
    id: 'age-of-skyphons',
    era: 'before-fracture',
    year: 'Pre-Fracture',
    shortYear: 'PRE',
    title: 'The Age of the Skyphons',
    category: 'Cosmology',
    teaser: 'Twelve nonhuman true bodies are seated in the Lunar Crown and emerge as conscious persons.',
    summary: [
      'Long before the Imperial Calendar, twelve profoundly nonhuman true bodies entered the Vael’Khar system. The Precursors constructed lunar Seats and a Crown translation architecture that, unexpectedly, brought twelve conscious persons into local existence.',
      'Persuaded to adopt humanoid terminals, the Skyphons profoundly shaped ancient Terra. Through contact between Precursors, early humans, and Elementals, ancestral language structures, calendars, writing, measurement, and institutions took root across the world.',
    ],
    significance: 'Establishes the Twelvefold lunar architecture and the cultural foundations of Terra.',
    image: {
      asset: 'history-skyphons-time',
      alt: 'Abstract celestial composition evoking deep pre-Fracture cosmology and temporal architecture.',
      caption: 'Deep-time cosmological motif — Archive visual record.',
      fit: 'cover',
    },
  },
  {
    id: 'night-of-ksyluer',
    era: 'before-fracture',
    year: 'Primordial · Pre-0',
    shortYear: 'PRE',
    title: 'The Night of Ksy’luer',
    category: 'Anomaly',
    teaser: 'One inexplicable night of darkened heavens and harmonic irregularity across the Lunar Crown.',
    summary: [
      'Known in older traditions as the Quiet Moon Night, the Night of Ksy’luer lasted a single night long before Year 0. The heavens darkened unnaturally, compasses and senses drifted northward toward the Dark Side, and harmonic irregularities rippled through the world.',
      'Precursors, Skyphons, and Elementals all registered the abnormality, yet the Lunar Crown continued functioning and the phenomenon ended cleanly by dawn. No public record has ever established its cause.',
    ],
    significance: 'The earliest recorded anomaly in the Crown’s history — distinct from, and older than, the Fracture.',
  },

  // ERA II — THE FRACTURE & EARLY SHORE
  {
    id: 'the-fracture',
    era: 'fracture-shore',
    year: 'IY 0',
    shortYear: '0',
    title: 'The Fracture (Luapside)',
    category: 'Cataclysm',
    teaser: 'The Twelvefold Seal fails in sequence; the Moon shears on the twelfth beat and the Imperial Calendar begins.',
    summary: [
      'During an attempted lunar load transfer, a foreign fragment answered outside pressure and broke the Twelvefold Seal in sequence. Eleven Skyphons intervened with their Authorities to quarantine the collapse, preserve the atmosphere, distribute thermal catastrophe, and open a final survivable sky.',
      'A Time Fragment preserved the Twelve-Beat Hold long enough for Syr’lene to transfer her Projection Anchor on the eleventh beat. On the twelfth, the Moon sheared into the Lunar Fragment and Ring. The Precursors withdrew immediately, and the Imperial Calendar counts from this boundary.',
    ],
    significance: 'Year 0 of the Imperial Calendar; leaves the severed Lunar Crown, the Ring, and the unseated Skyphons.',
    links: [{ label: 'Syr’lene · Character Record', href: '#/characters/syralene' }],
  },
  {
    id: 'long-inbreath',
    era: 'fracture-shore',
    year: 'IY 0–117',
    shortYear: '0–117',
    title: 'The Long Inbreath & Everlasting Spring',
    category: 'Ecological Shift',
    teaser: 'Elemental embodiment retracts across generations while surviving Elementals seal their inheritances into mortal accords.',
    summary: [
      'In the aftermath of the Fracture, the All-Mother redirected planetary coherence toward the wounded Crown. Old Elemental embodiment retracted across generations, leaving Elven peoples with biological continuity while stripping away much of their ancestral world.',
      'At the same time, participating Elementals entered the accord known as the Everlasting Spring — entrusting aspects of their domain inheritances beyond individual bloodlines, while Xhi’zen completed the Flower system and the Garden.',
    ],
    significance: 'Reshapes the balance between humanity, Elven lineages, and the surviving Elemental world.',
  },
  {
    id: 'twelve-names-vigil',
    era: 'fracture-shore',
    year: 'IY 42',
    shortYear: '42',
    title: 'First Twelve-Names Vigil',
    category: 'Liturgy',
    teaser: 'The earliest complete surviving liturgy preserves all twelve Skyphon names after their technical meanings are lost.',
    summary: [
      'Drawing on the mutually inconsistent Unshuttered Testimonies collected in the third year after the Fracture, early Church precursors codified the First Twelve-Names Vigil.',
      'The liturgy preserved all twelve personal names alongside the four phrases — Expression, Habitation, Return, and Becoming — establishing the devotional framework of the Vigil of the Severed Crown even as the original Precursor mechanics faded from memory.',
    ],
    significance: 'Anchors the liturgical calendar and the oldest archival holdings of the Church.',
    image: {
      asset: 'history-church-vigil',
      alt: 'Architectural emblem and sanctuary study associated with the Church.',
      caption: 'The Church — custodian of the Vigil of the Severed Crown.',
      fit: 'cover',
    },
  },

  // ERA III — COALITION & LEDGER FAMINE
  {
    id: 'bright-chain-failure',
    era: 'coalition-famine',
    year: 'IY 742',
    shortYear: '742',
    title: 'Bright Chain Failure',
    category: 'Infrastructure',
    teaser: 'A severe Calling tears through BrightCrystal-linked Coalition systems, inventing permanent segmentation doctrine.',
    summary: [
      'In Imperial Year 742, an intense Calling propagated heterogeneously through BrightCrystal-linked Coalition warning and supply networks, turning shared infrastructure into a vector of cascading failure.',
      'In response, segmentation, manual cutoffs, local caches, independent clocks, and non-crystal fallback ceased to be precautions and became permanent civilizational survival doctrine.',
    ],
    significance: 'Permanent doctrine of hardware isolation and non-crystal fallback across every later era.',
  },
  {
    id: 'ledger-famine',
    era: 'coalition-famine',
    year: '~IY 900',
    shortYear: '~900',
    title: 'The Ledger Famine (SOE-001)',
    category: 'Archive Crisis',
    teaser: '“That Which Gives Chase” forces the destruction of early networks and archives; goods survive, but proof of ownership vanishes.',
    summary: [
      'Around Imperial Year 900, the cognitohazardous, transversal entity designated SOE-001 — “That Which Gives Chase” — compelled the mass destruction and disabling of records, computers, archives, and the early institutional network.',
      'Physical goods remained intact while ownership, contracts, and obligations became unprovable for decades. From that trauma, Synus built its lasting habits: divided custody, sealed provenance, independent witnesses, and bounded local computing rather than a generalized Internet.',
    ],
    significance: 'Explains why modern Synus relies on divided custody, physical ledgers, and bounded networks.',
  },

  // ERA IV — IMPERIAL FOUNDING & GREAT CISMA
  {
    id: 'sundering-of-selia',
    era: 'imperial-founding',
    year: 'IY 1025',
    shortYear: '1025',
    title: 'Sundering of Selia',
    category: 'Collapse',
    teaser: 'Nine Great Houses enter a lunar Rite; Faldryn, Wonderwall, and Whitechurch refuse, and the old Kingdom collapses overnight.',
    summary: [
      'Warned by a scholar’s letter, Houses Faldryn, Wonderwall, and Whitechurch refused together as nine Great House Seats — including Selia — entered a high-risk Rite built with Ex’sydran machinery to read a lunar continuation.',
      'The Rite failed catastrophically. The Kingdom of the Twelve Houses lost its leaders, transport, and credit in a single stroke. During the collapse, Em’manuel Kael Wonderwall’s Breaker Columns kept heat, water, passage, and relays alive while the Faldryn-led Green Warrant extinguished House Ex’sydra in law.',
    ],
    significance: 'Ends the decentralized Kingdom of the Twelve Houses and opens the path to the Empire.',
    links: [{ label: 'Em’manuel Wonderwall · Record', href: '#/characters/emmanuel-wonderwall' }],
  },
  {
    id: 'settlement-fifteen-seals',
    era: 'imperial-founding',
    year: 'IY 1026',
    shortYear: '1026',
    title: 'Settlement of Fifteen Seals & Apocachynthion',
    category: 'Imperial Law',
    teaser: 'The Empire of Synus is founded under House Faldryn; the Apocachynthion receives its Redactory charter.',
    summary: [
      'Twelve surviving dynasties and three elevated commercial Houses constituted the Imperial Senate under the Settlement of Fifteen Seals. House Faldryn received the Green Crown and sovereign military command.',
      'Under the First Charter of Inscription, the Apocachynthion was formally established as the Empire’s Redactory regulator and academy, while the Floor Compact united House capital, worker covenants, and the Breaker Columns into the proto-SiNE service institution.',
    ],
    significance: 'Founds the Empire of Synus, the Imperial Senate, the Apocachynthion, and proto-SiNE.',
    image: {
      asset: 'history-apocachynthion',
      alt: 'The Apocachynthion academy and Redactory institution.',
      caption: 'The Apocachynthion — chartered in IY 1026 under the First Charter of Inscription.',
      fit: 'cover',
    },
    links: [{ label: 'Enter the Apocachynthion', href: '#/systems/redactory' }],
  },
  {
    id: 'voren-works',
    era: 'imperial-founding',
    year: 'IY 1043',
    shortYear: '1043',
    title: 'Destruction of the Voren Works',
    category: 'Cataclysm',
    teaser: 'A catastrophic industrial and Redactory failure kills over 12,000 and scatters forty-three scarred survivors east and west.',
    summary: [
      'Amid the wider upheaval of the Great Cisma (1027–1058), a catastrophic industrial and Redactory failure devastated the loyal Engelmeyer branch’s forge complex at the Voren Works. More than twelve thousand died and neighboring cities were evacuated.',
      'Emergency containment prevented even wider devastation, leaving forty-three documented scarred survivors who dispersed west and east through the southern furnace corridor. The initiating cause remains unresolved in public record.',
    ],
    significance: 'Triggers the long dispersal of the Voren branch and reshapes southern industrial safety.',
    links: [
      { label: 'Le’nore Engelmeyer · Record', href: '#/characters/lenore-engelmeyer' },
      { label: 'Leonard von-Engelmeyer · Record', href: '#/characters/leonard-von-engelmeyer' },
    ],
  },
  {
    id: 'ardeatan-federation',
    era: 'imperial-founding',
    year: 'IY 1058',
    shortYear: '1058',
    title: 'Formation of the Ardeatan Federation',
    category: 'Sovereignty',
    teaser: 'Southern migrant compacts and eastern states unite in a federal settlement, taking the name Ardeatus.',
    summary: [
      'Closing the thirty-year Great Cisma, established eastern states and south-origin migrant compacts ratified a permanent federal settlement outside Imperial authority, adopting the name Ardeatus.',
      'Displaced industrial lines — including eastern Engelmeyer migrants who later rose as the independent von-Engelmeyers — integrated into the federation, establishing the enduring eastern counterweight to the Empire of Synus.',
    ],
    significance: 'Establishes Ardeatus as the Empire’s principal eastern rival and diplomatic counterweight.',
    image: {
      asset: 'history-ardeatus',
      alt: 'Fortified industrial walls and furnace cathedral of Ardeatus.',
      caption: 'Ardeatus — forged from eastern states and southern furnace corridors in IY 1058.',
      fit: 'cover',
    },
  },
  {
    id: 'founding-of-stasis',
    era: 'imperial-founding',
    year: 'Early Imperial Era',
    shortYear: 'EARLY',
    title: 'Founding of Stasis',
    category: 'Institution',
    teaser: 'Born from an expedition to the far Drowned Shelf, a private undertaking comes under the command of the Dial.',
    summary: [
      'During an early Imperial Calling, the Aldervenn expedition reached the far Drowned Shelf and returned with findings the Senate refused to fund. In response, the Aldervenn Seat established a private undertaking outside ordinary state channels.',
      'When the venture faced collapse, the figure known as the Dial intervened to ensure its survival and assumed command — shaping Stasis into a quiet, compartmented institution operating beside, yet never wholly inside, Imperial governance.',
    ],
    significance: 'Creates Stasis — the secluded custody and observation institution operating under the Dial.',
    image: {
      asset: 'history-stasis',
      alt: 'Official emblem of Stasis.',
      caption: 'Stasis — private undertaking of the early Imperial era.',
      fit: 'contain',
    },
  },
  {
    id: 'northern-recognition',
    era: 'imperial-founding',
    year: 'IY 1241',
    shortYear: '1241',
    title: 'Northern Recognition',
    category: 'Defense',
    teaser: 'Threshold defense becomes a permanent sovereign military obligation, formalizing the Night Legions.',
    summary: [
      'For centuries, northern shore incursions were met by regional garrisons and House levies. The Northern Recognition of 1241 did not discover the war — it completed its theater governance.',
      'Threshold defense became a permanent sovereign obligation backed by standing Night Legions, durable appropriations, supply rotations, evacuation corridors, and dedicated service rolls along the northern frontier.',
    ],
    significance: 'Turns the War of the Threshold into a permanent pillar of Imperial statecraft.',
    image: {
      asset: 'history-thornwall',
      alt: 'Northern frontier fortification overlooking rugged coastal terrain.',
      caption: 'Thornwall — anchored along the northern defense architecture.',
      fit: 'cover',
    },
  },

  // ERA V — INDUSTRY & CONTINUANCE
  {
    id: 'sine-charter',
    era: 'industry-continuance',
    year: 'IY 1271',
    shortYear: '1271',
    title: 'Charter of SiNE',
    category: 'Institution',
    teaser: 'Synus Integrated Nexus Enterprise receives its formal charter, uniting the Empire’s vital infrastructure offices.',
    summary: [
      'Two and a half centuries after the Floor Compact, the Synus Integrated Nexus Enterprise charter gave the Company and its existing service offices their common name and unified corporate standing.',
      'From BrightCrystal grids and rail corridors to harmonic instrumentation under Magi Systems (1291), SiNE became the indispensable civil engine of the Empire — privately operated, yet legally bound to public continuity.',
    ],
    significance: 'Formalizes SiNE as the industrial and infrastructural spine of Synus.',
    image: {
      asset: 'history-sine',
      alt: 'Corporate emblem of Synus Integrated Nexus Enterprise (SiNE).',
      caption: 'Synus Integrated Nexus Enterprise — chartered IY 1271.',
      fit: 'contain',
    },
  },
  {
    id: 'project-kaleidoscope',
    era: 'industry-continuance',
    year: 'IY 1346',
    shortYear: '1346',
    title: 'Project Kaleidoscope Begins',
    category: 'Continuance',
    teaser: 'House Wonderwall’s private Continuance Inquiry enters its biological phase with subject KL-01.',
    summary: [
      'Following the death of the first E’lla Rae Wonderwall in 1267 — who refused a continuity she believed would end her authorship — House Wonderwall opened a private Continuance Inquiry into identity, memory, and persistence.',
      'In Imperial Year 1346, with the birth of KL-01, that inquiry crossed into a numbered human-subject program: Project Kaleidoscope. Kept sealed from public view for over two centuries, its consequences would eventually reshape the Wonderwall succession and Imperial personhood law.',
    ],
    significance: 'Launches the two-century Wonderwall continuance program leading to KL-83 (E’lla).',
    links: [
      { label: 'E’lla Wonderwall · Record', href: '#/characters/ella-wonderwall' },
      { label: 'Al’ithia Wonderwall · Record', href: '#/characters/alithia-wonderwall' },
    ],
  },
  {
    id: 'white-vein-calling',
    era: 'industry-continuance',
    year: 'IY 1351',
    shortYear: '1351',
    title: 'The White Vein Calling',
    category: 'Constitutional Crisis',
    teaser: 'An imperial-scale grid cascade and Crown incapacity crisis permanently constrain emergency sovereign power.',
    summary: [
      'When an imperial-scale grid cascade coincided with Crown incapacity in 1351, Synus faced simultaneous infrastructural and constitutional paralysis.',
      'The resulting White Vein Articles permanently bounded emergency sovereign authority, established clinical separation standards that later informed AdVita Systems, and paved the way for the Grid and Crown Settlement of 1388.',
    ],
    significance: 'Establishes lasting constitutional limits on emergency power in the Empire.',
  },

  // ERA VI — THE GLASS LATTICE
  {
    id: 'glassthreaders-orbit',
    era: 'glass-lattice',
    year: 'IY 1404–1427',
    shortYear: '1404',
    title: 'The GlassThreaders & First Orbital Thread',
    category: 'Technology',
    teaser: 'SiNE uncovers nine dormant Precursor GlassThreaders, launches them to orbit, and opens the first Thread.',
    summary: [
      'In 1404, SiNE uncovered the first known Glass Sink alongside nine dormant Precursor GlassThreaders in a buried Central Band installation. By 1407, Entropy achieved partial activation using BrightCrystal resonance arrays and Synchronization-class Redactors.',
      'Under Em’manuel’s direct authorization, the first two GlassThreaders reached orbit in 1415. Twelve years later, in 1427, the first successful Thread opened between orbit and the underground Sink — ushering in the age of the Glass Lattice.',
    ],
    significance: 'Restores orbital Precursor architecture and transforms imperial communications and observation.',
  },
  {
    id: 'charter-of-clepsydra',
    era: 'glass-lattice',
    year: 'IY 1428',
    shortYear: '1428',
    title: 'Charter of Clepsydra',
    category: 'Custody',
    teaser: 'Clepsydra is chartered as the independent custody authority over higher-clearance Glass access.',
    summary: [
      'Recognizing that orbital Glass infrastructure could not safely sit under a single political or commercial command, SiNE and Imperial authorities chartered Clepsydra in 1428 as a separate custody body.',
      'In 1441, Clepsydra proved its independence under the First Refusal Accord by declining a Crown-requested Thread activation — permanently separating sovereign request from technical refusal.',
    ],
    significance: 'Establishes independent technical custody and the right of refusal over Glass assets.',
    image: {
      asset: 'history-clepsydra',
      alt: 'Visual study representing Clepsydra, custodian of the Glass Lattice.',
      caption: 'Clepsydra — independent custody authority, chartered IY 1428.',
      fit: 'cover',
      focalPoint: '50% 25%',
    },
  },
  {
    id: 'operational-services-accord',
    era: 'glass-lattice',
    year: 'IY 1466',
    shortYear: '1466',
    title: 'Operational Services Accord & HourGlass',
    category: 'Security',
    teaser: 'Imperial and SiNE forces are formally separated; HourGlass becomes the Company’s visible operational arm.',
    summary: [
      'To prevent private infrastructure security from blurring into sovereign military command, the Operational Services Accord of 1466 drew a sharp statutory boundary between Imperial armed forces and SiNE deployments.',
      'The Accord formalized joint crisis service without automatic command merger and established HourGlass (SiNE Integrated Forces) as the Company’s visible, accountable operational force.',
    ],
    significance: 'Defines the modern boundary between Crown armies and SiNE’s HourGlass forces.',
    image: {
      asset: 'history-hourglass',
      alt: 'Insignia of HourGlass — SiNE Integrated Forces.',
      caption: 'HourGlass (S-IF) — formalized under the Operational Services Accord of IY 1466.',
      fit: 'contain',
    },
  },
  {
    id: 'hollowed-abyss',
    era: 'glass-lattice',
    year: 'IY 1481',
    shortYear: '1481',
    title: 'Hollowed Abyss',
    category: 'Threshold War',
    teaser: 'The sole black-needle deployment deflects the Drowned at the cost of a permanent Drowned Shelf scar.',
    summary: [
      'Eight years after the Two-Front Levy Crisis nearly broke Imperial logistics between the eastern Ardeatan front and northern Threshold pressure, the Empire authorized its sole black-needle deployment.',
      'The strike deflected the Drowned and was widely accepted as a decisive kill, but carved a permanent scar into the Drowned Shelf and produced sealed liability statutes that still weigh on the Crown decades later.',
    ],
    significance: 'Leaves a permanent scar on the Drowned Shelf and an unresolved political shadow.',
  },

  // ERA VII — THE LONG GREEN & PRESENT
  {
    id: 'the-long-green',
    era: 'long-green',
    year: 'IY 1496–1546',
    shortYear: '1496',
    title: 'The Long Green & Airborne Citadels',
    category: 'Sovereignty',
    teaser: 'Va’lor Senn Faldryn’s fifty-year reign brings stability, the Citadels Custodia and Concordia, and public CrystalLink.',
    summary: [
      'Va’lor Senn Faldryn ascended in 1496, inaugurating the fifty-year era known as the Long Green. Under his reign, the mature airborne Citadels Custodia and Concordia entered Imperial service as mobile strategic aviation reserves and enduring national symbols.',
      'Paid CrystalLink routes opened across industrial and municipal corridors, the Meridian assumed its modern ten-office structure, and Va’lor voluntarily accepted periodic fitness reviews under the Long-Reign Review Act.',
    ],
    significance: 'Defines the modern institutional, military, and civic landscape of the Empire.',
  },
  {
    id: 'accession-artvice',
    era: 'long-green',
    year: 'IY 1546',
    shortYear: '1546',
    title: 'Accession of Empress Art’vice',
    category: 'Sovereignty',
    teaser: 'Following Va’lor’s death, Art’vice Miren Faldryn completes the Six Recognitions to become Empress.',
    summary: [
      'After the death of Va’lor’s designated Green Heir in 1536 reopened the succession, Art’vice Miren Faldryn completed the Six Recognitions upon Va’lor’s passing in 1546, ascending as the Third-Letter Crown.',
      'Legally complete yet socially contested by main-line factions who still treat her cadet origin as an argument, her reign was tested early by the 1551 Glass Rain Calling, which separated civil evacuation authority from command of Glass assets.',
    ],
    significance: 'Establishes the reigning sovereign of the present day amid mounting institutional tension.',
  },
  {
    id: 'third-name-accord',
    era: 'long-green',
    year: 'IY 1559–1560',
    shortYear: '1560',
    title: 'End of Kaleidoscope & Third Name Accord',
    category: 'Personhood Law',
    teaser: 'Al’ithia Rae Wonderwall halts Project Kaleidoscope permanently and secures legal recognition as one present person.',
    summary: [
      'In 1559, Al’ithia Rae Wonderwall — the sole confirmed stable third-self — permanently ended Kaleidoscope production, refused the termination of its living subjects, and irrevocably adopted KL-83 as E’lla Rae Wonderwall before filing the Open Register Petition.',
      'In 1560, the Courts, Senate, Crown, Church, Apocachynthion, Wonderwall, and SiNE ratified the Third Name Accord: recognizing Al’ithia as one present person, barring predecessor claims, and prohibiting compelled fusion or assigned continuity.',
    ],
    significance: 'Closes Project Kaleidoscope and codifies modern Imperial personhood and continuity law.',
    links: [
      { label: 'Al’ithia Wonderwall · Record', href: '#/characters/alithia-wonderwall' },
      { label: 'E’lla Wonderwall · Record', href: '#/characters/ella-wonderwall' },
    ],
  },
  {
    id: 'present-1568',
    era: 'long-green',
    year: 'IY 1568',
    shortYear: '1568',
    title: 'Present Day · Year 1568',
    category: 'Current Era',
    teaser: 'The story begins here — an Empire balanced between the northern Threshold, eastern deterrence, and quiet fissures within the Houses.',
    summary: [
      'In Imperial Year 1568, the Empire of Synus stands at the height of its technical craft yet under quiet strain. Custodia and Concordia patrol the skies, CrystalLink binds the provinces, and the Apocachynthion measures Redactory through the Index Theorem.',
      'Beneath the surface, Calling patterns are drifting, sealed files from Hollowed Abyss and Himmelreich remain unresolved, and a new generation of figures — across Houses Wonderwall and Engelmeyer, the Academy, and the frontier — is stepping onto the board.',
    ],
    significance: 'The present moment of the SiNE Archives.',
    links: [
      { label: 'Browse Characters', href: '#/characters' },
      { label: 'Explore Systems', href: '#/systems' },
    ],
  },
];

export function getEra(id: EraId): HistoryEra {
  return HISTORY_ERAS.find(era => era.id === id) ?? HISTORY_ERAS[0];
}

export function getEventById(id?: string): HistoryEvent | undefined {
  if (!id) return undefined;
  return HISTORY_EVENTS.find(event => event.id === id);
}
