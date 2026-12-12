import type { Locale } from '../content';
import {
  foundationalId,
  loadLibraryPublication,
  type LibraryEdition,
  type LibraryPublication,
} from './library-publication';

export const libraryPath = '/systems/redactory/library';
export { foundationalId };
export type { LibraryEdition, LibraryPublication };

const rawFiles = import.meta.glob<string>([
  './library/*/record.json',
  './library/*/{en,pt-br}.md',
], { query: '?raw', import: 'default', eager: true });

export const { publications } = loadLibraryPublication(rawFiles, {
  includeDrafts: Boolean(import.meta.env.DEV),
});

export function fold(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function indexCatalog(locale: Locale) {
  return publications
    .flatMap((publication, index) => {
      const edition = publication.editions[locale];
      if (!edition) return [];
      const search = fold(
        [
          edition.title,
          edition.description,
          edition.attribution,
          edition.type,
          ...Object.values(edition.subjects ?? {}),
          ...(edition.keywords ?? []),
          edition.markdown,
        ].join(' '),
      );
      return [{ id: publication.id, serial: String(index + 1).padStart(2, '0'), edition, search }];
    })
    .sort((a, b) => a.edition.title.localeCompare(b.edition.title, locale));
}

const catalogs = new Map<Locale, ReturnType<typeof indexCatalog>>();

export function catalog(locale: Locale) {
  const indexed = catalogs.get(locale);
  if (indexed) return indexed;
  const entries = indexCatalog(locale);
  catalogs.set(locale, entries);
  return entries;
}
