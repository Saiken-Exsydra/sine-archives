import { libraryPath } from '../../content/library';

export type PeriodicalTopicId =
  | 'all'
  | 'public-science'
  | 'clinical-academy'
  | 'law-forensics'
  | 'trade-press'
  | 'civic-empire';

export type OutletStyleKey =
  | 'civic-almanac'
  | 'dive-medicine'
  | 'margin-review'
  | 'assay-bench'
  | 'academy-common'
  | 'press-room'
  | 'industrial-reader'
  | 'civic-dispatch';

export interface PeriodicalMeta {
  topic: Exclude<PeriodicalTopicId, 'all'>;
  outletKey: OutletStyleKey;
  outletName: string;
  deskStamp: string;
  redactoryCore: boolean;
  thread?: {
    relation: 'subsequent' | 'preceding';
    heading: string;
    targetId: string;
    targetTitle: string;
    targetAttribution: string;
    note: string;
  };
}

export const periodicalTopics: Record<PeriodicalTopicId, { en: string; 'pt-br': string }> = {
  all: { en: 'ALL', 'pt-br': 'TODOS' },
  'public-science': { en: 'PUBLIC SCIENCE', 'pt-br': 'CIÊNCIA E SOCIEDADE' },
  'clinical-academy': { en: 'CLINICAL & ACADEMY', 'pt-br': 'CLÍNICA E ACADEMIA' },
  'law-forensics': { en: 'LAW & FORENSICS', 'pt-br': 'DIREITO E PERÍCIA' },
  'trade-press': { en: 'TRADE & PRESS', 'pt-br': 'INDÚSTRIA E IMPRENSA' },
  'civic-empire': { en: 'IMPERIAL CIVIC', 'pt-br': 'VIDA CIVIL NO IMPÉRIO' },
};

export const topicIds = Object.keys(periodicalTopics) as PeriodicalTopicId[];

const registry = (pt: boolean): Record<string, PeriodicalMeta> => ({
  'index-theorem': {
    topic: 'public-science',
    outletKey: 'civic-almanac',
    outletName: 'The Civic Almanac',
    deskStamp: pt ? 'THE CIVIC ALMANAC · CIÊNCIA E SOCIEDADE · REPORTAGEM ESPECIAL' : 'THE CIVIC ALMANAC · SCIENCE & SOCIETY · SPECIAL FEATURE',
    redactoryCore: true,
    thread: {
      relation: 'subsequent',
      heading: pt ? 'Cartas em resposta à reportagem' : 'Subsequent Correspondence',
      targetId: 'a-correction-concerning-the-hammer',
      targetTitle: 'A Correction Concerning the Hammer',
      targetAttribution: "Prof. Cor'ven Hale & Odile Fenn · The Civic Almanac",
      note: pt
        ? 'Uma marceneira de Ashgate Lane questiona o que Hale disse sobre o conserto do martelo. E o convence de que consertar o pé de uma cadeira é um teste melhor de reconfiguração estável.'
        : 'An Ashgate Lane joiner challenges Hale’s hammer repair claim—and persuades him that a mended chair leg is the truer test of stable reconfiguration.',
    },
  },
  'a-correction-concerning-the-hammer': {
    topic: 'public-science',
    outletKey: 'civic-almanac',
    outletName: 'The Civic Almanac',
    deskStamp: pt ? 'THE CIVIC ALMANAC · CIÊNCIA E SOCIEDADE · CORRESPONDÊNCIA' : 'THE CIVIC ALMANAC · SCIENCE & SOCIETY · CORRESPONDENCE',
    redactoryCore: true,
    thread: {
      relation: 'preceding',
      heading: pt ? 'Reportagem que deu origem à carta' : 'Original Feature in Correspondence',
      targetId: 'index-theorem',
      targetTitle: 'You Are Living on a Page',
      targetAttribution: "Prof. Cor'ven Hale · The Civic Almanac",
      note: pt
        ? 'A reportagem de 17 de Marten de 1568 CI apresenta o Teorema do Índice, a Página e o exemplo do martelo que levou Odile Fenn a escrever.'
        : 'The 17 Marten 1568 IC feature introducing the Index Theorem, the Page, and the original hammer illustration that prompted Odile Fenn’s letter.',
    },
  },
  'an-eight-in-the-morning-edition': {
    topic: 'trade-press',
    outletKey: 'press-room',
    outletName: 'The Press Room',
    deskStamp: pt ? 'THE PRESS ROOM · COLUNA DE FORMAÇÃO JORNALÍSTICA' : 'THE PRESS ROOM · EDITORIAL TRAINING COLUMN',
    redactoryCore: true,
  },
  'which-way-was-up': {
    topic: 'clinical-academy',
    outletKey: 'dive-medicine',
    outletName: 'Journal of Dive Medicine',
    deskStamp: pt ? 'JOURNAL OF DIVE MEDICINE · REGISTRO DE OBSERVAÇÕES CLÍNICAS' : 'JOURNAL OF DIVE MEDICINE · CLINICAL OBSERVATIONS DOCKET',
    redactoryCore: true,
  },
  'the-fifth-class-nib-who-had-to-start-again': {
    topic: 'clinical-academy',
    outletKey: 'academy-common',
    outletName: 'The Academy Common Room',
    deskStamp: pt ? 'THE ACADEMY COMMON ROOM · RETROSPECTIVA DE ENSINO' : 'THE ACADEMY COMMON ROOM · PEDAGOGICAL RETROSPECTIVE',
    redactoryCore: true,
  },
  'the-space-beneath-the-signature': {
    topic: 'law-forensics',
    outletKey: 'margin-review',
    outletName: 'The Margin Review',
    deskStamp: pt ? 'THE MARGIN REVIEW · CONTRATOS E EXERCÍCIO PROFISSIONAL · REDAÇÃO JURÍDICA' : 'THE MARGIN REVIEW · CONTRACTS & PRACTICE · LEGAL DESK',
    redactoryCore: true,
  },
  'what-the-crystal-saw': {
    topic: 'law-forensics',
    outletKey: 'assay-bench',
    outletName: 'The Assay Bench',
    deskStamp: pt ? 'THE ASSAY BENCH · PROVAS E EXAME PERICIAL' : 'THE ASSAY BENCH · EVIDENCE & FORENSIC EXAMINATION',
    redactoryCore: true,
  },
  'ninety-eight-percent-of-what': {
    topic: 'trade-press',
    outletKey: 'industrial-reader',
    outletName: 'The Industrial Reader',
    deskStamp: pt ? 'THE INDUSTRIAL READER · OFICINA E ESPECIFICAÇÕES TÉCNICAS' : 'THE INDUSTRIAL READER · WORKSHOP & TRADE SPECIFICATION',
    redactoryCore: true,
  },
});

const registries = { en: registry(false), 'pt-br': registry(true) };

export function resolvePeriodicalMeta(id: string, locale: keyof typeof registries): PeriodicalMeta {
  const pt = locale === 'pt-br';
  return (
    registries[locale][id] ?? {
      topic: 'civic-empire',
      outletKey: 'civic-dispatch',
      outletName: pt ? 'Redação de periódicos abertos' : 'Open Periodicals Desk',
      deskStamp: pt ? 'REDAÇÃO DE PERIÓDICOS ABERTOS · NOTÍCIAS DA VIDA CIVIL DE 1568 CI' : 'OPEN PERIODICALS DESK · 1568 IC CIVIC DISPATCH',
      redactoryCore: false,
    }
  );
}

export function libraryEntryHref(id: string) {
  return `#${libraryPath}/${id}`;
}
