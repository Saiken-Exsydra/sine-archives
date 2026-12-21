import { bloomCopy } from './bloomCopy';
import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { AnimatePresence, m, useIsPresent } from 'motion/react';
import { PublicationImage } from '../images/publication';
import { motionTokens, useMotionPreference } from '../motion/system';
import { bloomPath, type BloomView } from '../navigation';
import { ArchiveUtilities, SkipLink, useLocale } from '../site';
import { Inbreath, Succession } from './Figures';
import { Garden } from './Garden';
import './bloom.css';

const base = '#' + bloomPath;
const chapters = [
  { id: 'threshold', href: base },
  { id: 'garden', href: base + '/garden' },
  { id: 'flowers', href: base + '/flowers' },
] as const;
type Chapter = typeof chapters[number]['id'];

function Spring() {
  const text = bloomCopy[useLocale()];
  return <>
    <div className="bloom-identity">
      <div>
        <small>{text.spring}</small>
        <h1 tabIndex={-1}>Bloom</h1>
        <p>{text.nature}</p>
        <p>{text.domain}</p>
        <p>{text.inheritance}</p>
      </div>
      <div className="bloom-crest">
        <PublicationImage asset="bloom-emblem" alt="" sizes="(max-width: 760px) 128px, 260px"
          loading="eager" fetchPriority="high" data-passage-emblem="bloom" />
        <small>{text.crest}</small>
      </div>
    </div>
    <nav className="bl-contents" aria-label={text.explore}>
      {chapters.map(({ id, href }, i) =>
        <a key={id} href={i ? href : base + '/elementals'}>
          <small>0{i+1} <span aria-hidden="true">{i ? '↗' : '↓'}</span></small>
          <b>{text[id].title}</b>{text[id].hint}
        </a>)}
    </nav>
    <section id="elementals" className="bl-pair">
      <div>
        <small>{text.life}</small>
        <h2 tabIndex={-1}>{text.elementals}</h2>
        <p>{text.touch}</p>
        <p>{text.river}</p>
        <p>{text.bridge}</p>
      </div>
      <div className="bl-note">
        <small>{text.before}</small>
        <h3>{text.recognize}</h3>
        <p>{text.forms}</p>
        <p>{text.elves}</p>
      </div>
    </section>
    <section className="bl-pair">
      <div>
        <small>{text.years}</small>
        <h2>{text.inbreath}</h2>
        <p>{text.fracture}</p>
        <p>{text.withdrawal}</p>
        <p>{text.losses}</p>
        <p>{text.survivors}</p>
      </div>
      <Inbreath />
    </section>
    <section className="bl-pair">
      <div>
        <small>{text.accord}</small>
        <h2>{text.spring}</h2>
        <p>{text.gathering}</p>
        <p>{text.pact}</p>
        <p>{text.choice}</p>
      </div>
      <div className="bl-note">
        <small>{text.role}</small>
        <h3>{text.outlive}</h3>
        <p>{text.flower}</p>
        <p>{text.founding}</p>
        <p>{text.legacy}</p>
      </div>
    </section>
    <section className="bl-pair">
      <div>
        <small>{text.gift}</small>
        <h2>{text.system}</h2>
        <p>{text.origin}</p>
        <p>{text.syntax}</p>
        <p>{text.bearer}</p>
      </div>
      <div className="bl-note">
        <small>{text.abyssal}</small>
        <h3>{text.example}</h3>
        <p>{text.ancient}</p>
        <p>{text.hisui}</p>
        <p>{text.changes}</p>
      </div>
    </section>
    <section id="lineages" className="bl-pair">
      <div>
        <small>{text.succession}</small>
        <h2 tabIndex={-1}>{text.oneBearer}</h2>
        <p>{text.rootline}</p>
        <p>{text.reroot}</p>
        <details><summary>{text.family}</summary>
          <p>{text.registry}</p>
          <p>{text.descent}</p>
        </details>
      </div>
      <Succession />
    </section>
  </>;
}

function searchKey(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

function Flowers() {
  const text = bloomCopy[useLocale()];
  const [query, setQuery] = useState('');
  const flowers = text.catalog;
  const needle = searchKey(query);
  const matches = flowers.filter(entry => searchKey(Object.values(entry).join(' ')).includes(needle));
  return <>
    <small>{text.open}</small>
    <h1 tabIndex={-1}>{text.flowers.title}</h1>
    <p>{text.collection}</p>
    <label className="bl-search">{text.search}
      <input type="search" value={query} onChange={e => setQuery(e.target.value)} />
    </label>
    <small role="status">{text.results(matches.length, flowers.length)}</small>
    {matches.map(entry => <article key={entry.name} className="bl-pair">
      <div><small>{entry.kind}</small><h2>{entry.name}</h2></div>
      <div><strong>{text.bearerLabel} · {entry.bearer}</strong><p>{entry.text}</p></div>
    </article>)}
  </>;
}

function returnToTop(event: MouseEvent, sameView: boolean, reduced: boolean) {
  if (!sameView || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const area = document.getElementById('reading');
  area?.querySelector('h1')?.focus({ preventScroll: true });
  area?.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
}

function Reading({ view, chapter, reduced }: { view: BloomView; chapter: Chapter; reduced: boolean }) {
  const text = bloomCopy[useLocale()];
  const active = useIsPresent();
  const surface = useRef<HTMLDivElement>(null);
  const previous = useRef(view);
  useLayoutEffect(() => {
    const area = surface.current;
    if (!area || !active) return;
    const section = area.querySelector<HTMLElement>('#' + view);
    (section ?? area).querySelector<HTMLElement>(section ? 'h2' : 'h1')?.focus({ preventScroll: true });
    area.scrollTo({ top: section?.offsetTop ?? 0, behavior: previous.current !== view && !reduced ? 'smooth' : 'instant' });
    previous.current = view;
  }, [view, active, reduced]);

  const next = chapters[chapter === 'threshold' ? 1 : chapter === 'garden' ? 2 : 0];
  return <m.div ref={surface} className="bloom-room" id={active ? 'reading' : undefined} tabIndex={-1}
    data-active={active} inert={!active}
    initial={reduced ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
    exit={reduced ? undefined : { opacity: 0 }}
    transition={{ duration: motionTokens.settle, ease: motionTokens.ease }}>
    <div className="bl-page" data-chapter={chapter}>
      {chapter === 'threshold' ? <Spring /> : chapter === 'garden' ? <Garden /> : <Flowers />}
      <footer>
        <a href={base} onClick={event => returnToTop(event, view === 'threshold', reduced)}>↑ {text.returnLink}</a>
        {chapter !== 'flowers' && <a href={next.href}>{text[next.id].title} →</a>}
      </footer>
    </div>
  </m.div>;
}

export function Bloom({ view }: { view: BloomView }) {
  const locale = useLocale();
  const text = bloomCopy[locale];
  const reduced = useMotionPreference();
  const chapter = view === 'elementals' || view === 'lineages' ? 'threshold' : view;
  useLayoutEffect(() => {
    document.title = chapter === 'threshold' ? 'Bloom · ' + text.spring : text[chapter].title + ' · Bloom';
  }, [chapter, text]);
  return <div className="bloom" data-system="bloom">
    <SkipLink />
    <div className="bloom-utilities">
      <div className="bl-crumbs">
        <a className="bloom-systems pearl-interaction" href="#archive-index">
          <span aria-hidden="true">←</span>
          <span className="pearl-text">{locale === 'pt-br' ? 'Grande índice' : 'Grand Index'}</span>
        </a>
        <span aria-hidden="true">/</span>
        <a className="pearl-interaction" href={base} aria-current={view === 'threshold' ? 'page' : undefined}
          onClick={event => returnToTop(event, view === 'threshold', reduced)}>
          <span className="pearl-text">Bloom</span>
        </a>
      </div>
      <nav className="bl-nav" aria-label="Bloom" lang={locale}>
        {chapters.map(({ id, href }, i) =>
          <a key={id} href={href} aria-current={id === chapter ? 'page' : undefined}
            onClick={event => returnToTop(event, view === id, reduced)}><span>0{i+1} </span>{text[id].title}</a>)}
      </nav>
      <ArchiveUtilities />
    </div>
    <main className="bloom-stage" lang={locale}>
      <AnimatePresence initial={false}>
        <Reading key={chapter} view={view} chapter={chapter} reduced={reduced} />
      </AnimatePresence>
    </main>
  </div>;
}
