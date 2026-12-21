import { useLayoutEffect, useRef, useState } from 'react';
import { m } from 'motion/react';
import { reveal, useMotionPreference } from '../motion/system';
import { ArchiveUtilities, SkipLink, useLocale } from '../site';
import { ArchiveMark } from './ArchiveMark';
import { ArchiveReader } from './ArchiveReader';
import { archivePath, archiveTopics, type ArchiveView } from './archiveRoutes';
import { cosmology } from './cosmology';
import { Singularity } from './Singularity.tsx';
import './archive.css';

export default function ArchiveEntry({ view }: { view: ArchiveView }) {
  const locale = useLocale();
  const pt = locale === 'pt-br';
  const entries = cosmology[locale];
  const reduced = useMotionPreference();
  const [viaParallax] = useState(() => document.documentElement.dataset.archivePassage === 'enter');
  const [paused, setPaused] = useState(false);
  const [directory, setDirectory] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const point = useRef<HTMLButtonElement>(null);
  const map = useRef<HTMLElement>(null);
  const previous = useRef<ArchiveView>(undefined);
  const expanded = view !== 'singularity';
  const topic = view === 'singularity' || view === 'map' ? undefined : view;
  const modal = directory || !!topic;
  const action = pt ? (expanded ? 'Fechar mapa' : 'Abrir o Archive') : expanded ? 'Fold the map' : 'Unfold the Archive';
  const destination = archivePath(expanded ? 'singularity' : 'map');

  useLayoutEffect(() => {
    document.title = (topic && topic !== 'archive' ? entries[topic].title + ' · ' : '') + entries.archive.title + ' · SiNE Archives';
    const from = previous.current;
    if (from === view) return;
    previous.current = view;
    setDirectory(false);
    if (!from) window.scrollTo({ top: 0, behavior: 'instant' });
    if (topic) return;
    const target = view === 'map'
      ? map.current?.querySelector<HTMLAnchorElement>(from && from !== 'singularity' ? `[data-topic="${from}"]` : 'a')
      : from ? point.current : heading.current;
    target?.focus({ preventScroll: true });
    if (from) target?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [view, topic, entries]);

  return <div className="arc-sky" lang={locale} data-expanded={expanded} data-paused={paused} onKeyDown={event => {
    if (event.key === 'Escape' && expanded && !modal && !event.defaultPrevented) location.hash = archivePath('singularity');
  }}>
    <SkipLink />
    <a className="arc-back character-return catalog-label pearl-interaction sine-glass--smoked"
      lang={pt ? 'pt-BR' : 'en'} href="#archive-index">
      <span aria-hidden="true">←</span>
      <span className="pearl-text">{pt ? 'Voltar' : 'Back'}</span>
    </a>
    <ArchiveUtilities />
    <main id="reading" tabIndex={-1} className="arc-main">
      <Singularity playing={!reduced && !paused && !modal} />
      <div className="arc-intro">
        <m.div initial={reduced || viaParallax ? false : 'hidden'} animate="visible" variants={reveal}>
          <h1 ref={heading} tabIndex={-1}>{pt ? 'O' : 'The'} <em>Archive</em></h1>
        </m.div>
      </div>
      <button type="button" className="arc-point" ref={point} aria-label={action} aria-expanded={expanded}
        aria-controls="arc-map" onClick={() => { location.hash = destination; }}><span /></button>
      <nav ref={map} id="arc-map" aria-label={pt ? 'Mapa do Archive' : 'Map of the Archive'} hidden={!expanded}>
        {archiveTopics.map(key => <a key={key} data-topic={key} href={'#' + archivePath(key)}
          className="arc-node pearl-interaction" aria-label={entries[key].title}>
          <ArchiveMark topic={key} />
          <strong className="pearl-text">{entries[key].title}</strong>
          <span className="arc-micro">{entries[key].tag}</span>
        </a>)}
      </nav>
      <div className="arc-caption">
        {!expanded && <p>{pt ? 'Todas as formas possíveis de organizar a informação, de um pensamento a um universo inteiro.' : 'Every possible arrangement of information, from a single thought to an entire universe.'}</p>}
        <a className="arc-unfold arc-micro" href={'#' + destination}><span />{action}<span /></a>
      </div>
    </main>
    {expanded && <button type="button" className="arc-search arc-micro" aria-haspopup="dialog"
      onClick={() => setDirectory(true)}>{pt ? 'Buscar' : 'Search'}</button>}
    {!reduced && <button type="button" className="arc-motion arc-micro" onClick={() => setPaused(value => !value)}>
      <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d={paused ? 'M7 4v16l13-8z' : 'M8 5v14M16 5v14'} />
      </svg>
      {pt ? (paused ? 'Retomar movimento' : 'Pausar movimento') : paused ? 'Resume motion' : 'Pause motion'}
    </button>}
    {modal && <ArchiveReader topic={topic} close={() => {
      if (topic) location.hash = archivePath('map');
      else setDirectory(false);
    }} />}
  </div>;
}
