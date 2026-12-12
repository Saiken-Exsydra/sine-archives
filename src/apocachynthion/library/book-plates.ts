import type { AssetId } from '../../images/publication';
import { syncRelations } from '../synchronization';

export type BookPlateId =
  | 'ranks'
  | 'marks'
  | 'depth'
  | 'reach'
  | 'synchronization'
  | 'branches';

export interface BookSymbolCard {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  asset: AssetId;
  secondaryAsset?: AssetId;
  secondaryLabel?: string;
  preserveColor?: boolean;
  accent?: 'pearl' | 'aqua' | 'ivory' | 'lilac' | 'crimson';
  summary: string;
}

export interface DepthComparisonRow {
  band: 'Shallow' | 'Deep' | 'Abyssal';
  code: string;
  accent: 'aqua' | 'lilac' | 'crimson';
  anchorAsset: AssetId;
  anchorTitle: string;
  anchorDetail: string;
  diveAsset: AssetId;
  diveTitle: string;
  diveDetail: string;
}

export interface BookPlateSpec {
  id: BookPlateId;
  numeral: string;
  index: string;
  shortTitle: string;
  title: string;
  note: string;
  cards?: readonly BookSymbolCard[];
  depthRows?: readonly DepthComparisonRow[];
}

export const bookPlatesData: readonly BookPlateSpec[] = [
  {
    id: 'ranks',
    numeral: 'I',
    index: '01',
    shortTitle: 'Ranks',
    title: 'Ranks of Inscription',
    note: 'Rank records training and experience. Even the most powerful student starts as a Nib. A separate Mark sets the limits of what they may do.',
    cards: [
      {
        id: 'nib',
        code: 'RANK 01',
        name: 'Nib',
        subtitle: 'Apprentice',
        asset: 'apocachynthion-rank-nib',
        accent: 'pearl',
        summary: 'Every student begins here. Under supervision, a Nib learns to recognize their Anchor, enter a Dive and find the way back. Training usually takes five Lunar Years.',
      },
      {
        id: 'quill',
        code: 'RANK 02',
        name: 'Quill',
        subtitle: 'Certified practitioner',
        asset: 'apocachynthion-rank-quill',
        accent: 'aqua',
        summary: 'A Nib becomes a Quill by passing the Academy exam. With the appropriate Mark, a Quill can work independently. Most Redactors spend their careers at this rank.',
      },
      {
        id: 'stylus',
        code: 'RANK 03',
        name: 'Stylus',
        subtitle: 'Master of a discipline',
        asset: 'apocachynthion-rank-stylus',
        accent: 'ivory',
        summary: 'The Council of Volumes reviews a Quill’s work and hears from senior colleagues. It awards the rank for years of sound judgment. A Stylus with teaching credentials may lead an Academy program.',
      },
    ],
  },
  {
    id: 'marks',
    numeral: 'II',
    index: '02',
    shortTitle: 'Marks',
    title: 'Marks & Clearance Seals',
    note: 'A Mark tells you what a Redactor may do today. Margins set limits on that permission. The Seal identifies who granted it. A Redactor with no Mark cannot practise independently.',
    cards: [
      {
        id: 'mark-1',
        code: 'MARK I',
        name: 'Mark 1 · Formation',
        subtitle: 'Supervised practice',
        asset: 'apocachynthion-mark-1',
        accent: 'pearl',
        summary: 'A student can use the Common Quire under supervision. The Academy also uses this Mark when a practitioner returns to work after an injury.',
      },
      {
        id: 'mark-2',
        code: 'MARK II',
        name: 'Mark 2 · Civic Practice',
        subtitle: 'Independent work',
        asset: 'apocachynthion-mark-2',
        accent: 'aqua',
        summary: 'A Redactor can accept ordinary civilian contracts and work in a civic institution within the limits on file.',
      },
      {
        id: 'mark-3',
        code: 'MARK III',
        name: 'Mark 3 · Operational Field',
        subtitle: 'Field service',
        asset: 'apocachynthion-mark-3',
        accent: 'aqua',
        summary: 'Covers work in unstable conditions, including emergency response and military support.',
      },
      {
        id: 'mark-4',
        code: 'MARK IV',
        name: 'Mark 4 · Deep & Hazardous',
        subtitle: 'High-risk work',
        asset: 'apocachynthion-mark-4',
        accent: 'ivory',
        summary: 'Covers hazardous Dives, work on dangerous infrastructure and restricted research under review.',
      },
      {
        id: 'mark-5',
        code: 'MARK V',
        name: 'Mark 5 · Extraordinary',
        subtitle: 'Exceptional authority',
        asset: 'apocachynthion-mark-5',
        accent: 'ivory',
        summary: 'Reserved for crises that threaten whole societies. The Council usually has to approve this highest ordinary Mark.',
      },
      {
        id: 'mark-open',
        code: 'EMERGENCY',
        name: 'Open Mark',
        subtitle: 'Temporary permission',
        asset: 'apocachynthion-mark-open',
        accent: 'lilac',
        summary: 'An authority can widen a Redactor’s permission for a particular emergency. Their Rank and Anchor stay the same.',
      },
    ],
  },
  {
    id: 'depth',
    numeral: 'III',
    index: '03',
    shortTitle: 'Depth',
    title: 'Anchor Depth vs. Dive Depth',
    note: 'Anchor Depth describes where a Redactor’s gift begins. Dive Depth describes how far they descend on a particular occasion. A Redactor with a Shallow Anchor can make a Deep Dive.',
    depthRows: [
      {
        band: 'Shallow',
        code: 'BAND 01',
        accent: 'aqua',
        anchorAsset: 'apocachynthion-anchor-shallow',
        anchorTitle: 'Shallow Anchor',
        anchorDetail: 'A specific effect close to the surface, such as the way light bends in glass.',
        diveAsset: 'apocachynthion-depth-shallow',
        diveTitle: 'Shallow Dive',
        diveDetail: 'The Redactor stays near the surface. John’s first exercise takes place here.',
      },
      {
        band: 'Deep',
        code: 'BAND 02',
        accent: 'lilac',
        anchorAsset: 'apocachynthion-anchor-deep',
        anchorTitle: 'Deep Anchor',
        anchorDetail: 'A whole family of effects. Optics, for instance, includes both reflection and refraction.',
        diveAsset: 'apocachynthion-depth-deep',
        diveTitle: 'Deep Dive',
        diveDetail: 'Pressure builds and returning takes more effort. A Redactor can slip below the depth they intended.',
      },
      {
        band: 'Abyssal',
        code: 'BAND 03',
        accent: 'crimson',
        anchorAsset: 'apocachynthion-anchor-abyssal',
        anchorTitle: 'Abyssal Anchor',
        anchorDetail: 'A fundamental concept such as Light itself. A beginner may draw on it without reaching this depth.',
        diveAsset: 'apocachynthion-depth-abyssal',
        diveTitle: 'Abyssal Dive',
        diveDetail: 'At the floor of the Dive, even a Redactor whose Anchor lies here feels the strain.',
      },
    ],
  },
  {
    id: 'reach',
    numeral: 'IV',
    index: '04',
    shortTitle: 'Reach',
    title: 'Reach Notations',
    note: 'Reach measures how far a Redactor can work outside their Anchor. When John makes a chair, he can draw on his feel for metal even though furniture lies outside his specialty.',
    cards: [
      {
        id: 'reach-bound',
        code: 'SPAN 01',
        name: 'Bound Reach',
        subtitle: 'Within the Anchor',
        asset: 'apocachynthion-reach-bound',
        accent: 'pearl',
        summary: 'The Redactor works almost entirely within their specialty. Even a simple unrelated object can be hard to hold together.',
      },
      {
        id: 'reach-near',
        code: 'SPAN 02',
        name: 'Near Reach',
        subtitle: 'One step away',
        asset: 'apocachynthion-reach-near',
        accent: 'pearl',
        summary: 'Familiar tasks just outside the Anchor are possible. A simple object may come out rough or unstable.',
      },
      {
        id: 'reach-working',
        code: 'SPAN 03',
        name: 'Working Reach',
        subtitle: 'Everyday tools',
        asset: 'apocachynthion-reach-working',
        accent: 'aqua',
        summary: 'The Redactor can make useful objects outside their specialty, such as a pen, a cup or a chair.',
      },
      {
        id: 'reach-wide',
        code: 'SPAN 04',
        name: 'Wide Reach',
        subtitle: 'Room to improvise',
        asset: 'apocachynthion-reach-wide',
        accent: 'ivory',
        summary: 'The Redactor can improvise far outside their specialty while keeping a steady connection to their Anchor.',
      },
      {
        id: 'reach-unmoored',
        code: 'SPAN 05',
        name: 'Unmoored Reach',
        subtitle: 'At the limit',
        asset: 'apocachynthion-reach-unmoored',
        accent: 'crimson',
        summary: 'A Redactor may reach so far that the effort becomes difficult to sustain. Instability here can signal Overreach.',
      },
    ],
  },
  {
    id: 'synchronization',
    numeral: 'V',
    index: '05',
    shortTitle: 'Synchronization',
    title: 'Synchronization Notation',
    note: 'These symbols distinguish three ways Dives can be connected. Each records a relationship. Whether the Redactor returned safely is a separate question.',
    cards: syncRelations.map(relation => ({
      ...relation,
      code: 'RELATION ' + relation.code,
    })),
  },
  {
    id: 'branches',
    numeral: 'VI',
    index: '06',
    shortTitle: 'Branches',
    title: 'Institutional Branches',
    note: 'The Margin protects Redactors and oversees their conduct. Three branches share this work. The Rubrics specialize in Academy cases within the Revisors.',
    cards: [
      {
        id: 'branch-margin',
        code: 'FIG. 01',
        name: 'The Margin',
        subtitle: 'Protection and oversight',
        asset: 'apocachynthion-branch-margin',
        accent: 'pearl',
        summary: 'The Keeper of the Margin directs this work. The Margin enforces limits on practice and protects Redactors from coercion.',
      },
      {
        id: 'branch-concordance',
        code: 'FIG. 02',
        name: 'The Concordance',
        subtitle: 'Registration',
        asset: 'apocachynthion-branch-concordance',
        accent: 'aqua',
        summary: 'Receives reports of new abilities, keeps records and arranges a first meeting with the Academy.',
      },
      {
        id: 'branch-penknives',
        code: 'FIG. 03',
        name: 'The Penknives',
        subtitle: 'Field response',
        asset: 'apocachynthion-branch-penknives',
        accent: 'pearl',
        summary: 'May help a frightened Redactor through a first manifestation or stabilize a dangerous situation.',
      },
      {
        id: 'branch-revisors',
        code: 'FIG. 04',
        name: 'The Revisors',
        subtitle: 'Investigation',
        asset: 'apocachynthion-branch-revisors',
        accent: 'ivory',
        summary: 'Reconstruct incidents, gather evidence and report findings to the authority responsible for a decision.',
      },
      {
        id: 'branch-rubrics',
        code: 'FIG. 05',
        name: 'The Rubrics',
        subtitle: 'Academy conduct',
        asset: 'apocachynthion-branch-rubrics-crimson',
        secondaryAsset: 'apocachynthion-branch-rubrics',
        secondaryLabel: 'Monochrome archival stamp',
        preserveColor: true,
        accent: 'crimson',
        summary: 'Students call them the Red Pens. These specialist Revisors handle student discipline and investigate incidents on Academy grounds.',
      },
    ],
  },
];
