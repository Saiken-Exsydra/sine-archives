import type { Locale } from '../content';
import { terminalHref } from '../clepsydra/routes';
import { fleetHref } from '../wvs/routes';
import { sineHref, type BranchId } from './routes';

export type Localized = Record<Locale, string>;

export type BranchLink = {
  label: Localized;
  href: string;
};

export type BranchEntry = {
  id: BranchId;
  name: string;
  code: string;
  subtitle: Localized;
  designation: Localized;
  href: string;
  restricted?: boolean;
  opticalScale: number;
  summary: Localized;
  paragraphs: Record<Locale, readonly string[]>;
  links: readonly BranchLink[];
};

export const SINE_COPY = {
  eyebrow: {
    en: 'SYNUS INTEGRATED NETWORK OF EQUILIBRIUM · EST. IY 1026',
    'pt-br': 'SYNUS INTEGRATED NETWORK OF EQUILIBRIUM · FUND. AI 1026',
  },
  title: 'SiNE',
  indexQuote: {
    en: ['A wall against the dark.', 'A wonder in the light.'],
    'pt-br': ['A Coroa pode deter a promessa.', 'Alguém ainda precisa sustentar o chão sob ela.'],
  },
  quote: {
    en: 'The Crown may own the promise. Someone must still build the floor beneath it.',
    'pt-br': 'A Coroa pode deter a promessa. Alguém ainda precisa sustentar o chão sob ela.',
  },
  cta: {
    en: 'Enter Corporate Record',
    'pt-br': 'Acessar Registro Corporativo',
  },
  pauseMotion: {
    en: 'Pause motion',
    'pt-br': 'Pausar movimento',
  },
  resumeMotion: {
    en: 'Resume motion',
    'pt-br': 'Retomar movimento',
  },
  reducedMotion: {
    en: 'Reduced motion',
    'pt-br': 'Movimento reduzido',
  },
  dockLabel: {
    en: 'SiNE principal branches',
    'pt-br': 'Ramos principais da SiNE',
  },
  recordTitle: {
    en: 'Corporate Record',
    'pt-br': 'Registro Corporativo',
  },
  recordEyebrow: {
    en: 'TIER II · CORPORATE-STATE APPARATUS · EST. IY 1026',
    'pt-br': 'NÍVEL II · APARATO CORPORATIVO-ESTATAL · FUND. AI 1026',
  },
  recordLead: {
    en: 'Six principal branches bind BrightCrystal energy, applied research, security forces, harmonic contracting, civil infrastructure, and independent Glass custody into a single constitutional compact.',
    'pt-br': 'Seis ramos principais integram energia de BrightCrystal, pesquisa aplicada, forças de segurança, contratação harmônica, infraestrutura civil e custódia independente do Vidro em um único pacto constitucional.',
  },
  charterHeading: {
    en: 'Institutional charter',
    'pt-br': 'Carta institucional',
  },
  branchesHeading: {
    en: 'Six principal branches',
    'pt-br': 'Seis ramos principais',
  },
  governanceNotes: {
    en: [
      {
        label: 'Wonderwall Seat',
        value: 'Hereditary executive authority combining headship of House Wonderwall, chief direction of SiNE, and one Senate seat under separate legal grounds.',
      },
      {
        label: 'Meridian Council',
        value: 'Ten voting Meridians and one non-voting Crown observer. Ordinary orders require six votes; reserved matters require eight and custodian consent.',
      },
      {
        label: 'Charter Boundary',
        value: 'Central legal, treasury, labor, and audit offices are not branches. External House accords remain strictly outside the corporate charter.',
      },
    ],
    'pt-br': [
      {
        label: 'Assento Wonderwall',
        value: 'Autoridade executiva hereditária que reúne a chefia da Casa Wonderwall, a direção da SiNE e um assento no Senado sob bases legais distintas.',
      },
      {
        label: 'Conselho Meridiano',
        value: 'Dez Meridianos com direito a voto e um observador da Coroa sem voto. Ordens ordinárias exigem seis votos; matérias reservadas exigem oito e consentimento do custodiante.',
      },
      {
        label: 'Limite da Carta',
        value: 'Escritórios centrais jurídicos, de tesouraria, trabalho e auditoria não são ramos. Acordos externos da Casa permanecem estritamente fora da carta corporativa.',
      },
    ],
  },
  backToIndex: {
    en: 'Grand Index',
    'pt-br': 'Grande índice',
  },
  backToRecord: {
    en: 'Corporate Record',
    'pt-br': 'Registro Corporativo',
  },
  openBranch: {
    en: 'Open dossier',
    'pt-br': 'Abrir registro',
  },
  openTerminal: {
    en: 'Open terminal',
    'pt-br': 'Abrir terminal',
  },
  statusBadge: {
    en: 'Archival compilation · Summary edition',
    'pt-br': 'Compilação arquivística · Edição resumida',
  },
  restrictedBadge: {
    en: 'Restricted · Meridian-tier custody',
    'pt-br': 'Restrito · Custódia de nível Meridiano',
  },
  relatedHeading: {
    en: 'Connected records',
    'pt-br': 'Registros conectados',
  },
  fleetCrossLink: {
    en: 'WVS Fleet Atlas',
    'pt-br': 'Atlas da Frota WVS',
  },
  clepsydraCrossLink: {
    en: 'Clepsydra Telemetry Terminal',
    'pt-br': 'Terminal de Telemetria Clepsydra',
  },
} as const;

export const BRANCHES: readonly BranchEntry[] = [
  {
    id: 'entropy',
    name: 'Entropy',
    code: 'S-RD',
    subtitle: {
      en: 'S-RD · RESEARCH',
      'pt-br': 'S-RD · PESQUISA',
    },
    designation: {
      en: 'SiNE Research Division',
      'pt-br': 'Divisão de Pesquisa da SiNE',
    },
    href: sineHref('entropy'),
    opticalScale: 1,
    summary: {
      en: 'BrightCrystal processing science, resonance shielding, Calling prediction, white-glass materials, and anomalous structural research.',
      'pt-br': 'Ciência de processamento de BrightCrystal, blindagem de ressonância, previsão de Callings, materiais de vidro branco e pesquisa estrutural anômala.',
    },
    paragraphs: {
      en: [
        'Entropy is the foundational intellectual engine of SiNE, advancing BrightCrystal refinement methodology, orbital engineering, materials science, and resonance-control theory.',
        'Its white-glass composite programs produced the stabilization architecture behind GlassWatchers and GlassNeedles. Once matured into strategic infrastructure, ownership and release authority transfer away from Entropy to Clepsydra.',
        'Alongside the Apocachynthion, Entropy studies Point component compatibility, Common Quire standards, and anomalous phenomena that fall outside inherited models of Terra and the Lunar Crown.',
      ],
      'pt-br': [
        'Entropy é o motor intelectual fundamental da SiNE, conduzindo metodologia de refino de BrightCrystal, engenharia orbital, ciência de materiais e teoria de controle de ressonância.',
        'Seus programas de compósitos de vidro branco produziram a arquitetura de estabilização por trás dos GlassWatchers e GlassNeedles. Ao amadurecer como infraestrutura estratégica, a autoridade de custódia e liberação transfere-se para Clepsydra.',
        'Ao lado do Apocachynthion, Entropy investiga compatibilidade de componentes de Point, padrões de Common Quire e fenômenos anômalos fora dos modelos herdados de Terra e da Coroa Lunar.',
      ],
    },
    links: [
      {
        label: { en: 'Apocachynthion · Redactory', 'pt-br': 'Apocachynthion · Redactory' },
        href: '#/systems/redactory',
      },
      {
        label: { en: 'Clepsydra Telemetry', 'pt-br': 'Telemetria Clepsydra' },
        href: terminalHref('orbit'),
      },
    ],
  },
  {
    id: 'hourglass',
    name: 'HourGlass',
    code: 'S-IF',
    subtitle: {
      en: 'S-IF · FORCES',
      'pt-br': 'S-IF · FORÇAS',
    },
    designation: {
      en: 'SiNE Integrated Forces',
      'pt-br': 'Forças Integradas da SiNE',
    },
    href: sineHref('hourglass'),
    opticalScale: 1.08,
    summary: {
      en: 'Chartered security, counter-infiltration, installation defense, and emergency response across Threshold Command (land) and Corridor Command (air).',
      'pt-br': 'Segurança afretada, contrainfiltração, defesa de instalações e resposta emergencial pelos comandos Threshold (terra) e Corridor (ar).',
    },
    paragraphs: {
      en: [
        'HourGlass operates under contract and imperial law across two chartered commands: Threshold Command on land and Corridor Command in the air. It holds no naval hulls and no maritime command.',
        'Across northern theaters, SiNE supplies and sustains the sixty-vessel WVS Fleet under the Northern Compact while the Church’s Victorian Rite holds naval command. HourGlass supplies contracted defense technology and embedded specialists.',
        'Every request for Threads, Lenses, or GlassNeedle release passes through Clepsydra’s independent audit and petition protocol. S-IF contains no Archtypes.',
      ],
      'pt-br': [
        'HourGlass opera sob contrato e lei imperial por meio de dois comandos afretados: Threshold Command em terra e Corridor Command no ar. Não detém cascos navais nem comando marítimo.',
        'Nos teatros do norte, a SiNE constrói e sustenta a Frota WVS de sessenta embarcações sob o Pacto do Norte, enquanto o Rito Vitoriano da Igreja exerce o comando naval. HourGlass fornece tecnologia de defesa e especialistas embarcados.',
        'Todo pedido de Threads, Lenses ou liberação de GlassNeedle passa pela auditoria e pelo protocolo independente de petições de Clepsydra. S-IF não contém Archtypes.',
      ],
    },
    links: [
      {
        label: { en: 'WVS Fleet Atlas', 'pt-br': 'Atlas da Frota WVS' },
        href: fleetHref('fleet'),
      },
      {
        label: { en: 'Clepsydra Telemetry', 'pt-br': 'Telemetria Clepsydra' },
        href: terminalHref('orbit'),
      },
    ],
  },
  {
    id: 'magi',
    name: 'Magi',
    code: 'S-RM',
    subtitle: {
      en: 'S-RM · HARMONICS',
      'pt-br': 'S-RM · HARMÔNICA',
    },
    designation: {
      en: 'SiNE Resonant Methods',
      'pt-br': 'Métodos Ressonantes da SiNE',
    },
    href: sineHref('magi'),
    opticalScale: 1,
    summary: {
      en: 'Applied harmonic research, instrumentation, technical doctrine, and lawful contract registry for Apocachynthion-recognized Redactors.',
      'pt-br': 'Pesquisa harmônica aplicada, instrumentação, doutrina técnica e registro contratual legal para Redactors reconhecidos pelo Apocachynthion.',
    },
    paragraphs: {
      en: [
        'Magi bridges engineered harmonic systems, Marked practitioners, and institutions seeking bounded Redactory services. It sets instrumentation standards and manages contracts without claiming Resonance law or training authority.',
        'Its registry lists both SiNE-affiliated and independent Redactors whose current Mark, Margins, and sealing authority have been verified against the contracted scope of work.',
        'Regulated Magi agreements assume Point-routed Redactory unless an exception is formally logged. Corporate demand alone cannot compel inspection of a practitioner’s private Point register.',
      ],
      'pt-br': [
        'Magi conecta sistemas harmônicos projetados, praticantes Marcados e instituições que contratam serviços delimitados de Redactory. Define padrões de instrumentação sem reivindicar lei de Ressonância ou autoridade de formação.',
        'Seu registro reúne Redactors afiliados à SiNE e profissionais independentes cujos Marks, Margins e autoridade de selagem foram verificados para o escopo contratado.',
        'Contratos regulados da Magi pressupõem Redactory roteada por Point, salvo exceção formalmente registrada. A demanda corporativa não pode exigir inspeção do registro privado de um praticante.',
      ],
    },
    links: [
      {
        label: { en: 'Apocachynthion · The Point', 'pt-br': 'Apocachynthion · O Point' },
        href: '#/systems/redactory/instruments',
      },
      {
        label: { en: 'Redactory Library', 'pt-br': 'Biblioteca de Redactory' },
        href: '#/systems/redactory/library',
      },
    ],
  },
  {
    id: 'evanote',
    name: 'Evanote',
    code: 'S-LG',
    subtitle: {
      en: 'S-LG · LOGISTICS',
      'pt-br': 'S-LG · LOGÍSTICA',
    },
    designation: {
      en: 'SiNE Logistics and Grid',
      'pt-br': 'Logística e Rede da SiNE',
    },
    href: sineHref('evanote'),
    opticalScale: 1,
    summary: {
      en: 'Extraction, refining, energy distribution, transit trunks, communications, and the ground-side CrystalLink routing beneath the Twilight Band.',
      'pt-br': 'Extração, refino, distribuição de energia, troncos de trânsito, comunicações e roteamento terrestre de CrystalLink na Faixa do Crepúsculo.',
    },
    paragraphs: {
      en: [
        'Evanote operates the physical and informational grid connecting civil life across the Twilight Band: depots, power distribution, transit arteries, civil works, and supply chains.',
        'Using replaceable white-glass terminals engineered by Entropy, Evanote maintains the leased ground lines connecting licensed exchanges to Glass Sinks, where CrystalLink traffic queues for each five-minute exchange.',
        'Under layered imperial compact, Evanote operates major trunks and branches alongside Crown, Rail Authority, military, and House authorities, employing more non-Redactor personnel than any other SiNE branch.',
      ],
      'pt-br': [
        'Evanote opera a malha física e informacional que sustenta a vida civil na Faixa do Crepúsculo: depósitos, distribuição elétrica, artérias de trânsito, obras civis e cadeias de suprimento.',
        'Com terminais substituíveis de vidro branco projetados pela Entropy, Evanote mantém as linhas terrestres que ligam centrais licenciadas aos Glass Sinks, onde o tráfego CrystalLink aguarda cada troca de cinco minutos.',
        'Sob pacto imperial em camadas, Evanote opera troncos e ramais ao lado da Coroa, da Autoridade Ferroviária, de forças militares e de Casas, empregando mais pessoal não-Redactor do que qualquer outro ramo da SiNE.',
      ],
    },
    links: [
      {
        label: { en: 'Glass Sinks · Clepsydra', 'pt-br': 'Glass Sinks · Clepsydra' },
        href: terminalHref('glass-sink'),
      },
      {
        label: { en: 'Imperial Chronology', 'pt-br': 'Cronologia Imperial' },
        href: '#/history',
      },
    ],
  },
  {
    id: 'advita',
    name: 'AdVita',
    code: 'S-SI',
    subtitle: {
      en: 'S-SI · RELIEF',
      'pt-br': 'S-SI · ASSISTÊNCIA',
    },
    designation: {
      en: 'SiNE Social Infrastructure',
      'pt-br': 'Infraestrutura Social da SiNE',
    },
    href: sineHref('advita'),
    opticalScale: 1,
    summary: {
      en: 'Clinical care, insurance, education, disaster relief, recovery, and generational investment across the Empire and selected foreign territories.',
      'pt-br': 'Atendimento clínico, seguros, educação, socorro a desastres, recuperação e investimento geracional no Império e em territórios estrangeiros selecionados.',
    },
    paragraphs: {
      en: [
        'AdVita stewards SiNE’s health, education, and relief infrastructure, treating social stability as long-horizon maintenance across the communities that sustain the Twilight Band.',
        'Its dual mandate combines genuine civilizational upkeep with durable public legitimacy, maintaining practical working arrangements with Church-operated social institutions wherever both serve the same regions.',
        'Where emergencies strike energy corridors or frontier settlements, AdVita coordinates recovery clinics, insurance underwriting, and civic rebuilding alongside regional compacts.',
      ],
      'pt-br': [
        'AdVita administra a infraestrutura de saúde, educação e assistência da SiNE, tratando a estabilidade social como manutenção de longo prazo das comunidades que sustentam a Faixa do Crepúsculo.',
        'Seu mandato duplo une preservação civilizacional concreta e legitimidade pública duradoura, mantendo cooperação prática com instituições sociais da Igreja onde ambas atuam.',
        'Quando emergências atingem corredores energéticos ou assentamentos de fronteira, AdVita coordena clínicas de recuperação, garantias de seguro e reconstrução cívica em acordo com pactos regionais.',
      ],
    },
    links: [
      {
        label: { en: 'Imperial Chronology', 'pt-br': 'Cronologia Imperial' },
        href: '#/history',
      },
      {
        label: { en: 'Corporate Record', 'pt-br': 'Registro Corporativo' },
        href: sineHref('overview'),
      },
    ],
  },
  {
    id: 'clepsydra',
    name: 'Clepsydra',
    code: 'RESTRICTED',
    subtitle: {
      en: 'RESTRICTED · CUSTODY',
      'pt-br': 'RESTRITO · CUSTÓDIA',
    },
    designation: {
      en: 'Glass Lattice Custody',
      'pt-br': 'Custódia da Malha de Vidro',
    },
    href: terminalHref('orbit'),
    restricted: true,
    opticalScale: 1.04,
    summary: {
      en: 'Independent Meridian-tier custodian governing the GlassWatchers, GlassThreaders, GlassNeedles, buried Glass Sinks, and every release procedure.',
      'pt-br': 'Custodiante independente de nível Meridiano responsável pelos GlassWatchers, GlassThreaders, GlassNeedles, Glass Sinks enterrados e por cada procedimento de liberação.',
    },
    paragraphs: {
      en: [
        'Clepsydra stands alongside SiNE’s five public branches rather than beneath them, exercising custody without corporate ownership over the irreplaceable Glass Lattice.',
        'Every branch—including HourGlass, Entropy, and Evanote—must submit sealed petitions for Lens tasking, Thread openings, or GlassNeedle release. Keepers issue reviewable technical, capacity, security, or lawful grounds for any delay or refusal.',
        'Its interactive telemetry interface documents the orbital arrays, GlassThreader equivalence pairs, buried Glass Sinks, and the five-minute CrystalLink exchange.',
      ],
      'pt-br': [
        'Clepsydra permanece ao lado dos cinco ramos públicos da SiNE, e não abaixo deles, exercendo custódia sem propriedade corporativa sobre a insubstituível Malha de Vidro.',
        'Todo ramo — incluindo HourGlass, Entropy e Evanote — deve enviar petições seladas para uso de Lenses, abertura de Threads ou liberação de GlassNeedles. Os Keepers emitem justificativas técnicas, de capacidade, segurança ou legais passíveis de revisão.',
        'Seu terminal interativo de telemetria documenta os conjuntos orbitais, os pares de equivalência dos GlassThreaders, os Glass Sinks enterrados e a troca de cinco minutos do CrystalLink.',
      ],
    },
    links: [
      {
        label: { en: 'Open Clepsydra Terminal', 'pt-br': 'Abrir Terminal Clepsydra' },
        href: terminalHref('orbit'),
      },
      {
        label: { en: 'GlassThreaders View', 'pt-br': 'Vista dos GlassThreaders' },
        href: terminalHref('glassthreaders'),
      },
    ],
  },
];

export function getBranch(id: BranchId): BranchEntry {
  return BRANCHES.find(branch => branch.id === id) ?? BRANCHES[0];
}
