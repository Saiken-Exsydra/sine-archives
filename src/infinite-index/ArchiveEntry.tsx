import { useLayoutEffect, useRef } from 'react';
import { m } from 'motion/react';
import { reveal, useMotionPreference } from '../motion/system';
import { HeaderContents, SkipLink, useLocale } from '../site';

export function ArchiveEntry({ subject }: { subject?: 'divination' | 'bloom' }) {
  const pt = useLocale() === 'pt-br';
  const reduced = useMotionPreference();
  const heading = useRef<HTMLHeadingElement>(null);
  const name = subject === 'divination' ? 'Divination' : subject === 'bloom' ? 'Bloom' : pt ? 'O Archive' : 'The Archive';
  const destination = subject ? `#/systems/${subject}` : '#archive-index';
  const open = subject ? (pt ? 'Ler o registro' : 'Read the record') : (pt ? 'Abrir o Grande Índice' : 'Open the Grand Index');

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    heading.current?.focus({ preventScroll: true });
  }, []);
  useLayoutEffect(() => { document.title = `${name} · SiNE Archives`; }, [name]);

  return <div className="atlas archive-entry-page">
    <SkipLink />
    <header className="masthead"><HeaderContents /></header>
    <main id="reading" tabIndex={-1} className="archive-entry-main">
      <m.div initial={reduced ? false : 'hidden'} animate="visible" variants={reveal}>
        <h1 ref={heading} tabIndex={-1}>{name}</h1>
        <nav className="archive-entry-links" aria-label={pt ? 'Navegação' : 'Navigation'}>
          <a href={destination} className="archive-entry-link pearl-interaction">
            <span className="pearl-text">{open}</span>
            <span aria-hidden="true">→</span>
          </a>
          <a href="#/systems" className="archive-entry-link pearl-interaction">
            <span aria-hidden="true">←</span>
            <span className="pearl-text">{pt ? 'Voltar ao Índice Infinito' : 'Return to the Infinite Index'}</span>
          </a>
        </nav>
      </m.div>
    </main>
  </div>;
}
