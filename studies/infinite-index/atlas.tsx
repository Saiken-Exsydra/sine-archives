import { useEffect, useLayoutEffect, useRef } from 'react';
import { ArchiveUtilities, SkipLink, useLocale } from '../../src/site';
import { systemsArchivePath } from '../../src/navigation';
import { SiNEPrincipalLogo } from '../../src/chrome/SiNEPrincipalLogo';
import { loadAcademy } from '../../src/apocachynthion/loadAcademy';
import { loadBloom } from '../../src/bloom/loadBloom';
import { AcademyEmblem, BloomEmblem } from './atlas-art';
import { PublicationImage } from '../../src/images/publication';
import './atlas.css';
import { NacreRoutes, NacreSky, NacreSphere, useNacreClock } from './nacre';

export function Atlas({ published = false, embedded = false, active = true, returnFocus }: {
  published?: boolean;
  embedded?: boolean;
  active?: boolean;
  returnFocus?: 'archive' | 'redactory' | 'divination' | 'bloom';
}) {
  const pt = useLocale() === 'pt-br', base = published || embedded ? '' : '/?lang=' + (pt ? 'pt-br' : 'en');
  const concepts = pt ? ['Indexação · Rota', 'Fusão · Manifestação', 'Flower · Rootline'] : ['Index · Route', 'Fuse · Manifest', 'Flower · Rootline'];
  const { room, still, paused, toggle, surge } = useNacreClock(active);
  const Room = embedded ? 'div' : 'main';
  const Heading = embedded ? 'h2' : 'h1';
  const title = useRef<HTMLHeadingElement>(null);
  const redactory = useRef<HTMLAnchorElement>(null);
  const divination = useRef<HTMLAnchorElement>(null);
  const bloom = useRef<HTMLAnchorElement>(null);
  const archive = useRef<HTMLAnchorElement>(null);
  const archiveName = pt ? 'O Archive' : 'The Archive';
  useEffect(() => {
    if (active && (published || embedded)) {
      void loadAcademy().catch(() => {});
      void loadBloom().catch(() => {});
    }
  }, [active, published, embedded]);
  useLayoutEffect(() => {
    if (published && active) {
      const target = returnFocus === 'archive' ? archive : returnFocus === 'redactory' ? redactory : returnFocus === 'divination' ? divination : returnFocus === 'bloom' ? bloom : title;
      target.current?.focus({ preventScroll: true });
    }
  }, [published, active, returnFocus]);
  useLayoutEffect(() => {
    if (published && active) document.title = (pt ? 'O Índice Infinito' : 'The Infinite Index') + ' · SiNE Archives';
  }, [pt, published, active]);
  return <div ref={room} className="atlas nacre" data-embedded={embedded || undefined} data-ambient={still ? 'still' : 'live'}>
    {published && active && <SkipLink/>}
    {active && <NacreSky/>}
    {!embedded && <header className="masthead"><a className="wordmark" href={base + '#/'} aria-label="SiNE Archives"><SiNEPrincipalLogo decorative /></a><ArchiveUtilities/></header>}
    <Room tabIndex={embedded ? undefined : -1} id={embedded || !active ? undefined : 'reading'} className="atlas-room"><NacreRoutes/>
      <div className="atlas-title">{!embedded && <div className="breadcrumb"><a href={base + '#archive-index'}>{pt ? 'Grande índice' : 'Grand Index'}</a> <span>/</span> {pt ? 'Sistemas' : 'Systems'}</div>}
        <Heading ref={title} tabIndex={embedded ? undefined : -1}>{pt ? 'O Índice' : 'The Infinite'} <em>{pt ? 'Infinito' : 'Index'}</em></Heading></div>
      {published || embedded ? <a ref={archive} className="archive archive-entry pearl-interaction" href={'#' + systemsArchivePath}
        onPointerEnter={event => { if (event.pointerType !== 'touch') surge(); }}
        onFocus={event => { if (event.currentTarget.matches(':focus-visible')) surge(); }}>
        {active && <NacreSphere/>}<span className="archive-label pearl-text">{archiveName}</span>
      </a> : <figure className="archive"><NacreSphere/><figcaption className="archive-label">{archiveName}</figcaption></figure>}
      <nav aria-label={pt ? 'Sistemas' : 'Systems'}>{['Redactory', 'Divination', 'Bloom'].map((name, i) =>
        <a aria-label={name} key={name} ref={i === 0 ? redactory : i === 1 ? divination : bloom} className={'door door-' + i + ' pearl-interaction'} href={base + '#/systems/' + name.toLowerCase() + (i === 1 && (published || embedded) ? '/threshold' : '')}>
          <span className="nacre-seat">
            <Inscription system={i}/>
            {i === 0 ? <AcademyEmblem active={active} shared={published || embedded}/>
            : i === 2 ? <BloomEmblem active={active} shared={published || embedded}/>
            : active && <PublicationImage className="church-emblem" asset="church-emblem" loading="eager" sizes="140px" alt=""/>}
          </span>
          <span className="system-name pearl-text">{name}</span><small>{concepts[i]}</small>
        </a>)}</nav>
      {!still && <button type="button" className="nacre-switch" onClick={toggle}>
        <span aria-hidden="true">{paused ? '▷' : 'Ⅱ'}</span>{pt ? (paused ? 'Retomar movimento' : 'Pausar movimento') : (paused ? 'Resume motion' : 'Pause motion')}
      </button>}
    </Room>
  </div>;
}

function Inscription({ system }: { system: number }) {
  return <svg className="nacre-inscription" viewBox="-100 -100 200 200" fill="none" stroke="currentColor" aria-hidden="true">
    <circle r="92" strokeWidth=".65" opacity=".55"/>
    <circle r="86" strokeWidth="1.4" strokeDasharray=".8 5.2" opacity=".62"/>
    <path d="M-102 0h20M82 0h20M0 -102v20M0 82v20" strokeWidth=".85"/>
    <path d="M0 -99 4 -92 0 -85 -4 -92Z M0 99 4 92 0 85 -4 92Z" fill="currentColor" stroke="none"/>
    {system !== 0 && <g className="nacre-script" strokeWidth=".8">
      {system === 1 && [-1, 1].map(n =>
        <ellipse key={n} style={{ translate: `calc(${n * 32}px * (1 - var(--lit, 0)))` }} rx="98" ry="98"/>)}
      {system === 2 && Array.from({length: 10}, (_, n) =>
        <path key={n} transform={`rotate(${36 * n})`} d="M0 -67 Q-37 -85 0 -123 Q37 -85 0 -67Z"/>)}
    </g>}
  </svg>;
}
