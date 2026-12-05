import { useEffect, useLayoutEffect, useRef } from 'react';
import { ArchiveUtilities, SkipLink, useLocale } from '../site';
import { systemsArchivePath } from '../navigation';
import logo from '../art/SiNE-Principal-Logo.svg';
import { loadAcademy } from '../apocachynthion/loadAcademy';
import { AcademyEmblem, ArchiveSeal, ManuscriptField, Phenomenon, type Edition } from './atlas-art';
import './atlas.css';
import { NacreRoutes, NacreSky, NacreSphere, useNacreClock } from './nacre';

export function Atlas({edition, published = false, embedded = false, active = true, returnFocus}:{edition:Edition; published?:boolean; embedded?:boolean; active?:boolean; returnFocus?:'archive'|'redactory'|'divination'|'bloom'}) {
  const pt = useLocale()==='pt-br', base=published || embedded ? '' : '/?lang='+(pt?'pt-br':'en');
  const concepts=pt?['Indexação · Rota','Fusão · Manifestação','Flower · Rootline']:['Index · Route','Fuse · Manifest','Flower · Rootline'];
  const nacre = edition === 'nacre';
  const { room, still, paused, toggle, surge } = useNacreClock(nacre && active);
  const Room = embedded ? 'div' : 'main';
  const Heading = embedded ? 'h2' : 'h1';
  const title = useRef<HTMLHeadingElement>(null);
  const redactory = useRef<HTMLAnchorElement>(null);
  const divination = useRef<HTMLAnchorElement>(null);
  const bloom = useRef<HTMLAnchorElement>(null);
  const archive = useRef<HTMLAnchorElement>(null);
  const archiveName = pt ? 'O Archive' : 'The Archive';
  useEffect(() => {
    if (active && (published || embedded)) void loadAcademy().catch(() => {});
  }, [active, published, embedded]);
  useLayoutEffect(() => {
    if (published && active) {
      const target = returnFocus === 'archive' ? archive : returnFocus === 'redactory' ? redactory : returnFocus === 'divination' ? divination : returnFocus === 'bloom' ? bloom : title;
      target.current?.focus({preventScroll:true});
    }
  }, [published, active, returnFocus]);
  useLayoutEffect(() => {
    if (published && active) document.title = (pt ? 'O Índice Infinito' : 'The Infinite Index') + ' · SiNE Archives';
  }, [pt, published, active]);
  return <div ref={room} className={'atlas '+edition} data-embedded={embedded || undefined} data-ambient={nacre ? still ? 'still' : 'live' : undefined}>
    {published && active && <SkipLink/>}
    {nacre ? <NacreSky/> : <ManuscriptField/>}
    {!embedded && <header className="masthead"><a className="wordmark" href={base+'#/'} aria-label="SiNE Archives"><img src={logo} alt=""/></a><ArchiveUtilities/></header>}
    <Room tabIndex={embedded ? undefined : -1} id={embedded || !active ? undefined : "reading"} className="atlas-room">{nacre && <NacreRoutes/>}
      <div className="atlas-title">{!embedded && <div className="breadcrumb"><a href={base+'#archive-index'}>{pt?'Grande índice':'Grand Index'}</a> <span>/</span> {pt?'Sistemas':'Systems'}</div>}
        <Heading ref={title} tabIndex={embedded ? undefined : -1}>{pt?'O Índice':'The Infinite'} <em>{pt?'Infinito':'Index'}</em></Heading></div>
      {nacre && (published || embedded) ? <a ref={archive} className="archive archive-entry pearl-interaction" href={'#' + systemsArchivePath}
        onPointerEnter={event => { if (event.pointerType !== 'touch') surge(); }}
        onFocus={event => { if (event.currentTarget.matches(':focus-visible')) surge(); }}>
        <NacreSphere/><span className="archive-label pearl-text">{archiveName}</span>
      </a> : <figure className="archive">{nacre ? <NacreSphere/> : <ArchiveSeal edition={edition}/>}<figcaption className="archive-label">{archiveName}</figcaption></figure>}
      <nav aria-label={pt?'Sistemas':'Systems'}>{['Redactory','Divination','Bloom'].map((name,i)=>
        <a aria-label={name} key={name} ref={i === 0 ? redactory : i === 1 ? divination : bloom} className={'door door-'+i+' pearl-interaction'} href={base+'#/systems/'+name.toLowerCase() + (i > 0 && (published || embedded) ? '/threshold' : '')}>
          {nacre && i === 0 ? <AcademyEmblem active={active} shared={published || embedded}/> : <Phenomenon kind={i}/>}<span className="system-name pearl-text">{name}</span><small>{concepts[i]}</small>
        </a>)}</nav>
      {nacre && !still && <button type="button" className="nacre-switch" onClick={toggle}>
        <span aria-hidden="true">{paused?'▷':'Ⅱ'}</span>{pt ? (paused?'Retomar movimento':'Pausar movimento') : (paused?'Resume motion':'Pause motion')}
      </button>}
    </Room>
  </div>;
}
