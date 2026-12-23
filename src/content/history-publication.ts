import { z } from 'zod/mini';
import type { AssetId } from '../images/publication.ts';
import { archivePath, archiveTopics } from '../infinite-index/archiveRoutes.ts';
import {
  contentStatusSchema,
  failContent,
  isContentVisible,
  nonEmptyText,
  parseContentJson,
  slugSchema,
  type ContentStatus,
} from './status.ts';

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
  'pt-BR'?: Pick<HistoryEra, 'label' | 'span' | 'summary'>;
}

export interface HistoryImage {
  asset: AssetId;
  'pt-BR'?: Pick<HistoryImage, 'alt' | 'caption'>;
  alt: string;
  caption: string;
  fit: 'cover' | 'contain';
  focalPoint?: string;
}

export interface HistoryLink {
  'pt-BR'?: string;
  label: string;
  href: string;
}

interface HistoryEventCopy {
  year: string;
  title: string;
  category: string;
  teaser: string;
  summary: string[];
  significance: string;
}

export interface HistoryEvent extends HistoryEventCopy {
  id: string;
  era: EraId;
  shortYear: string;
  'pt-BR'?: HistoryEventCopy & { shortYear?: string };
  image?: HistoryImage;
  links?: HistoryLink[];
}

export interface HistoryEventRecord extends HistoryEvent {
  status: ContentStatus;
  retiredNote?: string;
  retiredAt?: string;
}

export interface HistoryKnownTargets {
  characterIds?: ReadonlySet<string>;
  libraryIds?: ReadonlySet<string>;
}

export interface LoadHistoryOptions {
  includeDrafts?: boolean;
  assets?: Record<string, { profile: string }>;
  knownTargets?: HistoryKnownTargets;
  erasFile?: string;
  eventsFile?: string;
}

const rgbTriplet = z.string().check(
  z.regex(/^\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*$/, 'Use an RGB triplet like "226, 203, 239"'),
);
const hexColor = z.string().check(z.regex(/^#[0-9a-fA-F]{6}$/, 'Use a 6-digit hex color like "#E2CBEF"'));

const eraSchema = z.strictObject({
  id: slugSchema,
  roman: nonEmptyText,
  label: nonEmptyText,
  span: nonEmptyText,
  summary: nonEmptyText,
  'pt-BR': z.optional(z.strictObject({ label: nonEmptyText, span: nonEmptyText, summary: nonEmptyText })),
  atmosphere: z.strictObject({
    primary: rgbTriplet,
    secondary: rgbTriplet,
    deep: rgbTriplet,
    accent: hexColor,
    anchorX: z.number(),
    anchorY: z.number(),
  }),
});

const eventCopy = {
  year: nonEmptyText,
  title: nonEmptyText,
  category: nonEmptyText,
  teaser: nonEmptyText,
  summary: z.array(nonEmptyText).check(z.minLength(1)),
  significance: nonEmptyText,
};

const eventSchema = z.strictObject({
  id: slugSchema,
  status: z.optional(contentStatusSchema),
  retiredNote: z.optional(nonEmptyText),
  retiredAt: z.optional(nonEmptyText),
  era: slugSchema,
  shortYear: nonEmptyText,
  ...eventCopy,
  'pt-BR': z.optional(z.strictObject({ ...eventCopy, shortYear: z.optional(nonEmptyText) })),
  image: z.optional(z.strictObject({
    asset: slugSchema,
    alt: nonEmptyText,
    caption: nonEmptyText,
    'pt-BR': z.optional(z.strictObject({ alt: nonEmptyText, caption: nonEmptyText })),
    fit: z.enum(['cover', 'contain']),
    focalPoint: z.optional(nonEmptyText),
  })),
  links: z.optional(z.array(z.strictObject({
    label: nonEmptyText,
    href: nonEmptyText,
    'pt-BR': z.optional(nonEmptyText),
  }))),
});

const erasListSchema = z.array(eraSchema).check(z.minLength(1));
const eventsListSchema = z.array(eventSchema).check(z.minLength(1));

const staticHashRoutes = new Set([
  '#/history/clepsydra',
  '#/history/wvs-fleet',
  '#/',
  '#archive-index',
  '#/soundtracks',
  '#/characters',
  '#/history',
  '#/systems',
  '#' + archivePath('singularity'),
  '#' + archivePath('map'),
  ...archiveTopics.map(topic => '#' + archivePath(topic)),
  '#/systems/shores',
  '#/systems/shores/margin',
  '#/systems/shores/crossing',
  '#/systems/shores/paths',
  '#/systems/redactory',
  '#/systems/redactory?section=dive',
  '#/systems/redactory/instruments',
  '#/systems/redactory/library',
  '#/systems/redactory/book',
  '#/systems/redactory/anchor',
  '#/systems/divination',
  '#/systems/divination/threshold',
  '#/systems/divination/vessel',
  '#/systems/divination/constellations',
  '#/systems/divination/covenant',
  '#/systems/bloom',
  '#/systems/bloom/threshold',
  '#/systems/bloom/garden',
  '#/systems/bloom/flowers',
  '#/systems/bloom?section=flowers',
  '#/systems/bloom/elementals',
  '#/systems/bloom/lineages',
]);

function validateInternalHref(
  href: string,
  eventId: string,
  file: string,
  publishedEventIds: ReadonlySet<string>,
  knownTargets: HistoryKnownTargets,
) {
  if (!href.startsWith('#')) return;
  const normalized = href.replace(/(\/dossier)\?heading=[^#]*$/, '$1').replace(/\/$/, '') || '#/';
  if (staticHashRoutes.has(normalized)) return;

  const characterMatch = normalized.match(/^#\/characters\/([a-z0-9-]+)(?:\/[a-z]+)?$/);
  if (characterMatch) {
    if (knownTargets.characterIds && !knownTargets.characterIds.has(characterMatch[1])) {
      failContent(file, `${eventId}: link "${href}" references unknown character "${characterMatch[1]}"`);
    }
    return;
  }

  const libraryMatch = normalized.match(/^#\/systems\/redactory\/library\/([a-z0-9-]+)(?:\?heading=[^#]*)?$/);
  if (libraryMatch) {
    if (knownTargets.libraryIds && !knownTargets.libraryIds.has(libraryMatch[1])) {
      failContent(file, `${eventId}: link "${href}" references unknown or non-published library entry "${libraryMatch[1]}"`);
    }
    return;
  }

  const historyMatch = normalized.match(/^#\/history\/([a-z0-9-]+)(?:\?era=[a-z0-9-]+)?$/);
  if (historyMatch) {
    if (!publishedEventIds.has(historyMatch[1])) {
      failContent(file, `${eventId}: link "${href}" references unknown or non-published history event "${historyMatch[1]}"`);
    }
    return;
  }

  if (normalized.startsWith('#/history?era=')) return;
  if (normalized.startsWith('#/systems/redactory?section=dive&lesson=')) return;

  failContent(file, `${eventId}: link "${href}" does not match a known site route`);
}

export function loadHistoryPublication(
  erasRaw: string,
  eventsRaw: string,
  options: LoadHistoryOptions = {},
) {
  const erasFile = options.erasFile ?? './history/eras.json';
  const eventsFile = options.eventsFile ?? './history/events.json';
  const parsedEras = parseContentJson(erasListSchema, erasRaw, erasFile);
  const parsedEvents = parseContentJson(eventsListSchema, eventsRaw, eventsFile);

  const eraIds = new Set<string>();
  const eras: HistoryEra[] = [];
  for (const era of parsedEras) {
    if (eraIds.has(era.id)) failContent(erasFile, `Duplicate era id "${era.id}"`);
    eraIds.add(era.id);
    eras.push({ ...era, id: era.id as EraId });
  }

  const eventIds = new Set<string>();
  const allEvents: HistoryEventRecord[] = [];
  for (const rawEvent of parsedEvents) {
    if (eventIds.has(rawEvent.id)) failContent(eventsFile, `Duplicate event id "${rawEvent.id}"`);
    eventIds.add(rawEvent.id);

    if (!eraIds.has(rawEvent.era)) {
      failContent(eventsFile, `${rawEvent.id}: unknown era "${rawEvent.era}"`);
    }

    if (rawEvent.image && options.assets && !Object.hasOwn(options.assets, rawEvent.image.asset)) {
      failContent(eventsFile, `${rawEvent.id}: unknown image asset "${rawEvent.image.asset}"`);
    }

    const status = rawEvent.status ?? 'published';
    const record: HistoryEventRecord = {
      ...rawEvent,
      status,
      era: rawEvent.era as EraId,
      image: rawEvent.image
        ? { ...rawEvent.image, asset: rawEvent.image.asset as AssetId }
        : undefined,
    };
    allEvents.push(record);
  }

  if (options.knownTargets) {
    const publishedEventIds = new Set(
      allEvents.filter(event => event.status === 'published').map(event => event.id),
    );
    for (const event of allEvents) {
      if (event.status !== 'published') continue;
      for (const link of event.links ?? []) {
        validateInternalHref(link.href, event.id, eventsFile, publishedEventIds, options.knownTargets);
      }
    }
  }

  const includeDrafts = options.includeDrafts ?? false;
  const events: HistoryEvent[] = allEvents
    .filter(event => isContentVisible(event.status, includeDrafts))
    .map(({ status: _status, retiredNote: _retiredNote, retiredAt: _retiredAt, ...event }) => event);

  return { eras, events, allEvents };
}
