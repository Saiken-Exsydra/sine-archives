import { useLayoutEffect, useRef } from 'react';
import { m } from 'motion/react';
import { PublicationImage } from '../images/publication';
import { reveal, useMotionPreference } from '../motion/system';
import { useLocale } from '../site';

export function ArchiveEntry({ subject }: { subject?: 'divination' }) {
  const pt = useLocale() === 'pt-br';
  const reduced = useMotionPreference();
  const heading = useRef<HTMLHeadingElement>(null);
  const name = subject === 'divination' ? 'Divination' : pt ? 'O Archive' : 'The Archive';

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    heading.current?.focus({ preventScroll: true });
  }, [subject]);
  useLayoutEffect(() => { document.title = `${name} · SiNE Archives`; }, [name]);

  return <main className="archive-entry-page">
    <m.div initial={reduced || document.documentElement.dataset.divinationPassage ? false : 'hidden'} animate="visible" variants={reveal}>
      {subject === 'divination' && <PublicationImage asset="church-emblem" alt="" sizes="196px" loading="eager"
        className="divination-emblem" data-passage-emblem="divination" />}
      <h1 ref={heading} tabIndex={-1}>{pt ? 'Esta página está em construção.' : 'This page is a work in progress.'}</h1>
      <a href="#archive-index" className="archive-entry-link pearl-interaction">
        <span aria-hidden="true">←</span>
        <span className="pearl-text">{pt ? 'Voltar ao Grande Índice' : 'Return to the Grand Index'}</span>
      </a>
    </m.div>
  </main>;
}
