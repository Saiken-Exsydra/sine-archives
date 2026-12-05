import type { Locale } from '../content';
import type { AssetId } from '../images/publication';

import english from './library/index-theorem/en.md?raw';
import portuguese from './library/index-theorem/pt-br.md?raw';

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
export const publications: LibraryPublication[] = [{
  id: foundationalId,
  editions: {
    en: {
      title: 'The Index Theorem',
      description: 'On the Page, its Syntax, and the Language of Redactory',
      attribution: 'The Apocachynthion · Foundational Studies',
      markdown: english,
    },
    'pt-br': {
      title: 'O Index Theorem',
      description: 'Sobre a Página, sua Sintaxe e a linguagem de Redactory',
      attribution: 'O Apocachynthion · Estudos fundamentais',
      markdown: portuguese,
    },
  },
}];

export function fold(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function indexCatalog(locale: Locale) {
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

const catalogs = new Map<Locale, ReturnType<typeof indexCatalog>>();

export function catalog(locale: Locale) {
  const indexed = catalogs.get(locale);
  if (indexed) return indexed;
  const entries = indexCatalog(locale);
  catalogs.set(locale, entries);
  return entries;
}
