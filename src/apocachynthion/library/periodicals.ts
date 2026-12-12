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
  topicLabel: string;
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

export const periodicalTopics: readonly { id: PeriodicalTopicId; label: string }[] = [
  { id: 'all', label: 'ALL' },
  { id: 'public-science', label: 'PUBLIC SCIENCE' },
  { id: 'clinical-academy', label: 'CLINICAL & ACADEMY' },
  { id: 'law-forensics', label: 'LAW & FORENSICS' },
  { id: 'trade-press', label: 'TRADE & PRESS' },
  { id: 'civic-empire', label: 'IMPERIAL CIVIC' },
];

export const periodicalRegistry: Record<string, PeriodicalMeta> = {
  'index-theorem': {
    topic: 'public-science',
    topicLabel: 'PUBLIC SCIENCE',
    outletKey: 'civic-almanac',
    outletName: 'The Civic Almanac',
    deskStamp: 'THE CIVIC ALMANAC · SCIENCE & SOCIETY · SPECIAL FEATURE',
    redactoryCore: true,
    thread: {
      relation: 'subsequent',
      heading: 'Subsequent Correspondence',
      targetId: 'a-correction-concerning-the-hammer',
      targetTitle: 'A Correction Concerning the Hammer',
      targetAttribution: "Prof. Cor'ven Hale & Odile Fenn · The Civic Almanac",
      note: 'An Ashgate Lane joiner challenges Hale’s hammer repair claim—and persuades him that a mended chair leg is the truer test of stable reconfiguration.',
    },
  },
  'a-correction-concerning-the-hammer': {
    topic: 'public-science',
    topicLabel: 'PUBLIC SCIENCE',
    outletKey: 'civic-almanac',
    outletName: 'The Civic Almanac',
    deskStamp: 'THE CIVIC ALMANAC · SCIENCE & SOCIETY · CORRESPONDENCE',
    redactoryCore: true,
    thread: {
      relation: 'preceding',
      heading: 'Original Feature in Correspondence',
      targetId: 'index-theorem',
      targetTitle: 'You Are Living on a Page',
      targetAttribution: "Prof. Cor'ven Hale · The Civic Almanac",
      note: 'The 17 Marten 1568 IC feature introducing the Index Theorem, the Page, and the original hammer illustration that prompted Odile Fenn’s letter.',
    },
  },
  'an-eight-in-the-morning-edition': {
    topic: 'trade-press',
    topicLabel: 'TRADE & PRESS',
    outletKey: 'press-room',
    outletName: 'The Press Room',
    deskStamp: 'THE PRESS ROOM · EDITORIAL TRAINING COLUMN',
    redactoryCore: true,
  },
  'which-way-was-up': {
    topic: 'clinical-academy',
    topicLabel: 'CLINICAL & ACADEMY',
    outletKey: 'dive-medicine',
    outletName: 'Journal of Dive Medicine',
    deskStamp: 'JOURNAL OF DIVE MEDICINE · CLINICAL OBSERVATIONS DOCKET',
    redactoryCore: true,
  },
  'the-fifth-class-nib-who-had-to-start-again': {
    topic: 'clinical-academy',
    topicLabel: 'CLINICAL & ACADEMY',
    outletKey: 'academy-common',
    outletName: 'The Academy Common Room',
    deskStamp: 'THE ACADEMY COMMON ROOM · PEDAGOGICAL RETROSPECTIVE',
    redactoryCore: true,
  },
  'the-space-beneath-the-signature': {
    topic: 'law-forensics',
    topicLabel: 'LAW & FORENSICS',
    outletKey: 'margin-review',
    outletName: 'The Margin Review',
    deskStamp: 'THE MARGIN REVIEW · CONTRACTS & PRACTICE · LEGAL DESK',
    redactoryCore: true,
  },
  'what-the-crystal-saw': {
    topic: 'law-forensics',
    topicLabel: 'LAW & FORENSICS',
    outletKey: 'assay-bench',
    outletName: 'The Assay Bench',
    deskStamp: 'THE ASSAY BENCH · EVIDENCE & FORENSIC EXAMINATION',
    redactoryCore: true,
  },
  'ninety-eight-percent-of-what': {
    topic: 'trade-press',
    topicLabel: 'TRADE & PRESS',
    outletKey: 'industrial-reader',
    outletName: 'The Industrial Reader',
    deskStamp: 'THE INDUSTRIAL READER · WORKSHOP & TRADE SPECIFICATION',
    redactoryCore: true,
  },
};

export function resolvePeriodicalMeta(id: string): PeriodicalMeta {
  return (
    periodicalRegistry[id] ?? {
      topic: 'civic-empire',
      topicLabel: 'IMPERIAL CIVIC',
      outletKey: 'civic-dispatch',
      outletName: 'Open Periodicals Desk',
      deskStamp: 'OPEN PERIODICALS DESK · 1568 IC CIVIC DISPATCH',
      redactoryCore: false,
    }
  );
}

export function libraryEntryHref(id: string) {
  return `#${libraryPath}/${id}`;
}
