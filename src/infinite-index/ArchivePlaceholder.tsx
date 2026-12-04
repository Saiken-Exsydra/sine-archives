import { useLayoutEffect, useRef } from 'react';
import { m } from 'motion/react';
import { reveal, useMotionPreference } from '../motion/system';
import { HeaderContents, SkipLink, useLocale } from '../site';

export function ArchivePlaceholder() {
  const pt = useLocale() === 'pt-br';
  const reduced = useMotionPreference();
  const heading = useRef<HTMLHeadingElement>(null);
  const name = pt ? 'O Archive' : 'The Archive';

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    heading.current?.focus({ preventScroll: true });
  }, []);
  useLayoutEffect(() => { document.title = `${name} · SiNE Archives`; }, [name]);

  return <div className="atlas archive-placeholder">
    <SkipLink />
    <header className="masthead"><HeaderContents /></header>
    <main id="reading" tabIndex={-1} className="archive-placeholder-main">
      <m.div initial={reduced ? false : 'hidden'} animate="visible" variants={reveal}>
        <p className="catalog-label">{name}</p>
        <h1 ref={heading} tabIndex={-1}>{pt ? 'Em desenvolvimento' : 'Work in Progress'}</h1>
        <a href="#/systems" className="archive-placeholder-back pearl-interaction">
          <span aria-hidden="true">←</span>
          <span className="pearl-text">{pt ? 'Voltar ao Índice Infinito' : 'Return to the Infinite Index'}</span>
        </a>
      </m.div>
    </main>
  </div>;
}
