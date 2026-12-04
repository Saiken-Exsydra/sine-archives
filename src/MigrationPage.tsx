import { useLayoutEffect, useRef } from 'react';
import { HeaderContents, SkipLink, useLocale } from './site';
import './migration.css';

const sections = {
  apparatus: ['Apparatus', 'Aparatos'],
  characters: ['Characters', 'Personagens'],
  cosmology: ['Cosmology', 'Cosmologia'],
  organizations: ['Organizations', 'Organizações'],
  places: ['Places', 'Lugares'],
  search: ['Search', 'Busca'],
  sine: ['SiNE', 'SiNE'],
  soundtracks: ['Soundtracks', 'Trilhas Sonoras'],
  systems: ['Systems', 'Sistemas'],
} as const;

type PendingSection = keyof typeof sections;

export function pendingSection(hash: string): PendingSection | undefined {
  const section = /^#\/pending\/([a-z]+)\/?$/.exec(hash)?.[1];
  return section && Object.hasOwn(sections, section) ? section as PendingSection : undefined;
}

export function MigrationPage({ section }: { section: PendingSection }) {
  const pt = useLocale() === 'pt-br';
  const name = sections[section][pt ? 1 : 0];
  const heading = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    heading.current?.focus({ preventScroll: true });
  }, [section]);

  useLayoutEffect(() => { document.title = name + ' · SiNE Archives'; }, [name]);

  const back = section === 'characters'
    ? { href: '#/characters', text: pt ? 'Abrir Personagens' : 'Open Characters' }
    : section === 'systems'
      ? { href: '#/systems', text: pt ? 'Abrir Sistemas' : 'Open Systems' }
      : { href: '#archive-index', text: pt ? 'Voltar ao Grande Índice' : 'Return to the Grand Index' };

  return <div className="archive-app">
    <SkipLink />
    <header className="masthead"><HeaderContents /></header>
    <main id="reading" tabIndex={-1} className="migration-page">
      <div>
        <p className="catalog-label">{name}</p>
        <h1 ref={heading} tabIndex={-1}>{pt ? 'Em desenvolvimento' : 'Work in Progress'}</h1>
        <p className="migration-note">{pt
          ? 'A edição deste conteúdo para o novo arquivo está em preparação.'
          : 'This page is awaiting publication in the new archive.'}</p>
        <a href={back.href} className="migration-back pearl-interaction">
          <span aria-hidden="true">←</span>
          <span className="pearl-text">{back.text}</span>
        </a>
      </div>
    </main>
  </div>;
}
