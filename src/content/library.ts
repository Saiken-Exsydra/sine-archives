import type { Locale } from '../content';
import type { AssetId } from '../images/publication';

export const libraryPath = '/systems/redactory/library';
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

// Explicit publication boundary. Import only approved public Markdown editions as ?raw.
export const publications: LibraryPublication[] = [];

export function fold(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export function catalog(locale: Locale) {
  return publications
    .flatMap((publication) => {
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
      return [{ id: publication.id, edition, search }];
    })
    .sort((a, b) => a.edition.title.localeCompare(b.edition.title, locale));
}
