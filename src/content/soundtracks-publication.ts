import { z } from 'zod/mini';
import type { Locale } from '../content.ts';
import type { AssetId } from '../images/publication.ts';
import {
  contentStatusSchema,
  failContent,
  isContentVisible,
  nonEmptyText,
  parseContentJson,
  slugSchema,
  type ContentStatus,
} from './status.ts';

export type LocalizedText = Record<Locale, string>;
type LocalizedInput = string | LocalizedText;

export interface Recording {
  id: string;
  title: string;
  artist: string | null;
  album: string | null;
  duration: number;
  cover: AssetId;
  subtitle: LocalizedText;
  mood: LocalizedText;
  summary: LocalizedText;
  year: string;
}

export interface RecordingRecord extends Recording {
  status: ContentStatus;
  retiredNote?: string;
  retiredAt?: string;
}

export interface LoadSoundtracksOptions {
  includeDrafts?: boolean;
  assets?: Record<string, { profile: string }>;
  audioFiles?: ReadonlySet<string>;
  catalogFile?: string;
}

const localizedTextSchema = z.union([
  nonEmptyText,
  z.strictObject({ en: nonEmptyText, 'pt-br': nonEmptyText }),
]);

const recordingSchema = z.strictObject({
  id: slugSchema,
  status: z.optional(contentStatusSchema),
  retiredNote: z.optional(nonEmptyText),
  retiredAt: z.optional(nonEmptyText),
  title: nonEmptyText,
  artist: z.nullable(nonEmptyText),
  album: z.nullable(nonEmptyText),
  duration: z.number().check(z.positive()),
  cover: slugSchema,
  subtitle: localizedTextSchema,
  mood: localizedTextSchema,
  summary: localizedTextSchema,
  year: nonEmptyText,
});

const catalogListSchema = z.array(recordingSchema);

function normalizeLocalized(value: LocalizedInput): LocalizedText {
  return typeof value === 'string' ? { en: value, 'pt-br': value } : value;
}

export function loadSoundtracksPublication(
  raw: string,
  options: LoadSoundtracksOptions = {},
) {
  const catalogFile = options.catalogFile ?? './soundtracks/catalog.json';
  const parsed = parseContentJson(catalogListSchema, raw, catalogFile);

  const ids = new Set<string>();
  const allRecordings: RecordingRecord[] = [];
  for (const item of parsed) {
    if (ids.has(item.id)) {
      failContent(catalogFile, `Duplicate recording id "${item.id}"`);
    }
    ids.add(item.id);

    const status = item.status ?? 'published';
    if (options.assets && !Object.hasOwn(options.assets, item.cover)) {
      failContent(catalogFile, `${item.id}: unknown cover asset "${item.cover}"`);
    }
    if (status !== 'retired' && options.audioFiles && !options.audioFiles.has(`${item.id}.mp3`)) {
      failContent(catalogFile, `${item.id}: missing audio file "public/music/tracks/${item.id}.mp3"`);
    }

    allRecordings.push({
      id: item.id,
      status,
      retiredNote: item.retiredNote,
      retiredAt: item.retiredAt,
      title: item.title,
      artist: item.artist,
      album: item.album,
      duration: item.duration,
      cover: item.cover as AssetId,
      subtitle: normalizeLocalized(item.subtitle),
      mood: normalizeLocalized(item.mood),
      summary: normalizeLocalized(item.summary),
      year: item.year,
    });
  }

  const includeDrafts = options.includeDrafts ?? false;
  const recordings: Recording[] = allRecordings
    .filter(item => isContentVisible(item.status, includeDrafts))
    .map(({ status: _status, retiredNote: _retiredNote, retiredAt: _retiredAt, ...recording }) => recording);

  return { recordings, allRecordings };
}
