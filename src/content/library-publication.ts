import { z } from 'zod/mini';
import type { Locale } from '../content.ts';
import type { AssetId } from '../images/publication.ts';
import {
  contentStatusSchema,
  failContent,
  isContentVisible,
  nonEmptyText,
  parseContentJson,
  slugId,
  type ContentStatus,
} from './status.ts';

export const foundationalId = 'index-theorem';

export interface LibraryEdition {
  title: string;
  description: string;
  attribution: string;
  subjects?: Record<string, string>;
  type?: string;
  keywords?: string[];
  markdown: string;
  illustration?: { asset: AssetId; alt: string };
}

export interface LibraryPublication {
  id: string;
  editions: Partial<Record<Locale, LibraryEdition>>;
  references?: string[];
}

export interface LibraryPublicationRecord extends LibraryPublication {
  status: ContentStatus;
  retiredNote?: string;
  retiredAt?: string;
}

export interface LoadLibraryOptions {
  includeDrafts?: boolean;
  assets?: Record<string, { profile: string }>;
  requireFoundational?: boolean;
}

const editionMetaSchema = z.strictObject({
  title: nonEmptyText,
  description: nonEmptyText,
  attribution: nonEmptyText,
  subjects: z.optional(z.record(nonEmptyText, nonEmptyText)),
  type: z.optional(nonEmptyText),
  keywords: z.optional(z.array(nonEmptyText)),
  illustration: z.optional(z.strictObject({
    asset: z.string().check(z.regex(slugId, 'Use a lowercase hyphenated asset identifier')),
    alt: nonEmptyText,
  })),
});

const libraryRecordSchema = z.strictObject({
  status: z.optional(contentStatusSchema),
  retiredNote: z.optional(nonEmptyText),
  retiredAt: z.optional(nonEmptyText),
  references: z.optional(z.array(nonEmptyText)),
  editions: z.strictObject({
    en: editionMetaSchema,
    'pt-br': z.optional(editionMetaSchema),
  }),
});

function validateEditionAsset(
  meta: z.infer<typeof editionMetaSchema>,
  file: string,
  locale: string,
  assets?: Record<string, { profile: string }>,
) {
  if (meta.illustration && assets && !Object.hasOwn(assets, meta.illustration.asset)) {
    failContent(file, `editions.${locale}.illustration.asset references unknown asset "${meta.illustration.asset}"`);
  }
}

export function loadLibraryPublication(
  files: Record<string, string>,
  options: LoadLibraryOptions = {},
) {
  const entryPattern = /^\.\/library\/([^/]+)\/([^/]+)$/;
  const ids = new Set<string>();
  for (const path of Object.keys(files)) {
    const match = entryPattern.exec(path);
    if (!match) continue;
    if (!slugId.test(match[1])) {
      failContent(path, 'Use a lowercase hyphenated library publication directory name');
    }
    ids.add(match[1]);
  }

  const allPublications: LibraryPublicationRecord[] = [];
  for (const id of [...ids].sort((a, b) => a.localeCompare(b, 'en'))) {
    const folder = `./library/${id}`;
    const recordFile = `${folder}/record.json`;
    const recordRaw = files[recordFile];
    if (recordRaw === undefined) {
      failContent(recordFile, 'Missing required library record.json');
    }

    const parsed = parseContentJson(libraryRecordSchema, recordRaw, recordFile);
    validateEditionAsset(parsed.editions.en, recordFile, 'en', options.assets);
    if (parsed.editions['pt-br']) {
      validateEditionAsset(parsed.editions['pt-br'], recordFile, 'pt-br', options.assets);
    }

    const enFile = `${folder}/en.md`;
    const enMarkdown = files[enFile];
    if (enMarkdown === undefined || !enMarkdown.trim()) {
      failContent(enFile, 'Missing or empty required English library body');
    }

    const ptFile = `${folder}/pt-br.md`;
    const ptMarkdown = files[ptFile];
    const hasPtFile = ptMarkdown !== undefined;
    const hasPtMeta = parsed.editions['pt-br'] !== undefined;

    if (hasPtFile && !ptMarkdown.trim()) {
      failContent(ptFile, 'Portuguese library body cannot be empty');
    }
    if (hasPtFile && !hasPtMeta) {
      failContent(recordFile, 'Found pt-br.md without editions["pt-br"] metadata');
    }
    if (hasPtMeta && !hasPtFile) {
      failContent(ptFile, 'Declared editions["pt-br"] in record.json without pt-br.md');
    }

    const enEdition: LibraryEdition = {
      ...parsed.editions.en,
      illustration: parsed.editions.en.illustration
        ? { ...parsed.editions.en.illustration, asset: parsed.editions.en.illustration.asset as AssetId }
        : undefined,
      markdown: enMarkdown,
    };

    const ptEdition: LibraryEdition = parsed.editions['pt-br'] && ptMarkdown !== undefined
      ? {
          ...parsed.editions['pt-br'],
          illustration: parsed.editions['pt-br'].illustration
            ? { ...parsed.editions['pt-br'].illustration, asset: parsed.editions['pt-br'].illustration.asset as AssetId }
            : undefined,
          markdown: ptMarkdown,
        }
      : enEdition;

    allPublications.push({
      id,
      status: parsed.status ?? 'published',
      retiredNote: parsed.retiredNote,
      retiredAt: parsed.retiredAt,
      references: parsed.references,
      editions: {
        en: enEdition,
        'pt-br': ptEdition,
      },
    });
  }

  if (options.requireFoundational ?? true) {
    const foundational = allPublications.find(pub => pub.id === foundationalId);
    if (!foundational || foundational.status !== 'published') {
      failContent('./library', `Foundational publication "${foundationalId}" must exist with status "published"`);
    }
  }

  const includeDrafts = options.includeDrafts ?? false;
  const publications: LibraryPublication[] = allPublications
    .filter(pub => isContentVisible(pub.status, includeDrafts))
    .map(({ status: _status, retiredNote: _retiredNote, retiredAt: _retiredAt, ...pub }) => pub);

  return { publications, allPublications };
}
