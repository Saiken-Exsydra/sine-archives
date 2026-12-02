import { useLayoutEffect, useRef } from 'react';
import { LanguageSelector, SkipLink, useLocale } from '../site';
import logo from '../art/SiNE-Principal-Logo.svg';
import { AcademyEmblem, ArchiveSeal, ManuscriptField, Phenomenon, type Edition } from './atlas-art';
import './atlas.css';
import { NacreRoutes, NacreSky, NacreSphere, useNacreClock } from './nacre';

export function Atlas({edition, published = false, embedded = false, active = true, returningToRedactory = false}:{edition:Edition; published?:boolean; embedded?:boolean; active?:boolean; returningToRedactory?:boolean}) {
  const pt = useLocale()==='pt-br', base=published || embedded ? '' : '/?lang='+(pt?'pt-br':'en');
  const concepts=pt?['Indexação · Rota','Fusão · Manifestação','Flower · Rootline']:['Index · Route','Fuse · Manifest','Flower · Rootline'];
  const nacre = edition === 'nacre';
  const { room, still, paused, toggle } = useNacreClock(nacre && active);
  const Room = embedded ? 'div' : 'main';
  const Heading = embedded ? 'h2' : 'h1';
  const title = useRef<HTMLHeadingElement>(null);
  const redactory = useRef<HTMLAnchorElement>(null);
  useLayoutEffect(() => {
    if (published && active) (returningToRedactory ? redactory.current : title.current)?.focus({preventScroll:true});
  }, [published, active, returningToRedactory]);
  useLayoutEffect(() => {
    if (published && active) document.title = (pt ? 'O Índice Infinito' : 'The Infinite Index') + ' · SiNE Archives';
  }, [pt, published, active]);
  return <div ref={room} className={'atlas '+edition} data-embedded={embedded || undefined} data-ambient={nacre ? still ? 'still' : 'live' : undefined}>
    {published && active && <SkipLink/>}
    {nacre ? <NacreSky/> : <ManuscriptField/>}
    {!embedded && <header className="masthead"><a className="wordmark" href={base+'#/'} aria-label="SiNE Archives"><img src={logo} alt=""/></a><LanguageSelector/></header>}
    <Room tabIndex={embedded ? undefined : -1} id={embedded || !active ? undefined : "reading"} className="atlas-room">{nacre && <NacreRoutes/>}
      <div className="atlas-title">{!embedded && <div className="breadcrumb"><a href={base+'#archive-index'}>{pt?'Grande índice':'Grand Index'}</a> <span>/</span> {pt?'Sistemas':'Systems'}</div>}
        <Heading ref={title} tabIndex={embedded ? undefined : -1}>{pt?'O Índice':'The Infinite'} <em>{pt?'Infinito':'Index'}</em></Heading></div>
      <figure className="archive">{nacre ? <NacreSphere/> : <ArchiveSeal edition={edition}/>}<figcaption>{pt?'O Archive':'The Archive'}</figcaption></figure>
      <nav aria-label={pt?'Sistemas':'Systems'}>{['Redactory','Divination','Bloom'].map((name,i)=>
        <a aria-label={name} key={name} ref={i === 0 ? redactory : undefined} className={'door door-'+i+' pearl-interaction'} href={base+'#/systems/'+name.toLowerCase()}>
          {nacre && i === 0 ? <AcademyEmblem active={active} shared={published}/> : <Phenomenon kind={i}/>}<span className="system-name pearl-text">{name}</span><small>{concepts[i]}</small>
        </a>)}</nav>
      {nacre && !still && <button type="button" className="nacre-switch" onClick={toggle}>
        <span aria-hidden="true">{paused?'▷':'Ⅱ'}</span>{pt ? (paused?'Retomar movimento':'Pausar movimento') : (paused?'Resume motion':'Pause motion')}
      </button>}
    </Room>
  </div>;
}
