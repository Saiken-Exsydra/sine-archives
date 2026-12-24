import { memo, useEffect, useId, useRef, useState } from 'react';
import { useMotionPreference } from '../motion/system';
import { useLocale } from '../site';
import { tide } from './tide';
import './coast.css';

const zonas = [
  { id: 'archive', feature: 'Oceano', name: 'O Archive',
    detail: 'Imagine um oceano que contém todas as formas possíveis de organizar a informação. Até o chão que você pisa faz parte dele.' },
  { id: 'shores', feature: 'Beira da água', name: 'As Margens',
    detail: 'Viu onde a água molha a areia? É nessa faixa estreita que a mente consegue sentir as regras que mantêm a realidade de pé.' },
  { id: 'page', feature: 'Terra firme', name: 'A Página',
    detail: 'Este é o nosso universo. Seus padrões são tão estáveis que dá para deixar uma pegada, ir embora e encontrar a mesma marca na volta.' },
] as const;

const englishZones = [
  { id: 'archive', feature: 'Ocean', name: 'The Archive',
    detail: 'Imagine an ocean that holds every possible pattern of information. Even the ground under your feet belongs to it.' },
  { id: 'shores', feature: 'Waterline', name: 'The Shores',
    detail: 'See where the tide soaks into the sand? That thin margin is where a mind can feel the rules that hold reality together.' },
  { id: 'page', feature: 'Solid ground', name: 'The Page',
    detail: 'This is our universe. Its patterns hold together so well that you can leave a footprint and come back to find it.' },
] as const;

function Strokes({ paths, ink }: { paths: string[]; ink: string }) {
  return <g fill="none" stroke={ink} strokeLinecap="round">
    {paths.map((d, i) => <path key={i} d={d} opacity={[.22, .52, 1][i]} strokeWidth={.65 + .28 * i} />)}
  </g>;
}

const Landscape = memo(function Landscape() {
  const id = useId();
  const paint = (name: string) => 'url(#' + id + name + ')';
  const edge = '#' + id + 'edge';
  return <div className="sh-landscape" aria-hidden="true">
    <svg className="sh-land" viewBox="0 0 1440 360" preserveAspectRatio="none">
      <defs>
        <path id={id + 'edge'} d={tide.wash} />
        <pattern id={id + 'sand'} width="192" height="120" patternUnits="userSpaceOnUse">
          <Strokes paths={tide.sand} ink="var(--sand-grain)" />
        </pattern>
        <linearGradient id={id + 'ground'} x2="0" y2="1">
          <stop stopColor="var(--wet)" />
          <stop offset=".74" stopColor="var(--sand)" />
          <stop offset="1" stopColor="var(--sand)" />
        </linearGradient>
      </defs>
      {tide.ridges.map((d, i) => <path key={i} d={d + 'V2H-48Z'} fill="#060810" opacity={.26 + i * .24} />)}
      <path fill={paint('ground')} d="M0 0H1440V360H0Z" />
      <path fill={paint('sand')} opacity=".36" d="M0 0H1440V360H0Z" />
      <g fill="none" stroke="var(--wet)">
        <use href={edge} strokeWidth="76" opacity=".21" />
        <use href={edge} strokeWidth="47" opacity=".26" />
        <use href={edge} strokeWidth="22" opacity=".44" />
        <use href={edge} stroke="var(--tide-ink)" transform="translate(0 26)" opacity=".36" strokeDasharray="4 2 24 9 7 4" />
      </g>
    </svg>
    <div className="sh-swell">
      <svg className="sh-water" viewBox="0 0 1440 360" preserveAspectRatio="none">
        <defs>
          <clipPath id={id + 'water'}>
            <path d={tide.edges[0] + 'V0H-48Z'} />
          </clipPath>
          <linearGradient id={id + 'depth'} gradientUnits="userSpaceOnUse" x2="0" y2="255">
            <stop stopColor="var(--distance)" />
            <stop offset=".08" stopColor="#282739" />
            <stop offset=".28" stopColor="#111625" />
            <stop offset=".65" stopColor="#090c15" />
            <stop offset="1" stopColor="#12131c" />
          </linearGradient>
          <linearGradient id={id + 'light'} gradientUnits="userSpaceOnUse" x2="0" y2="220">
            <stop stopColor="var(--sine-ivory)" />
            <stop offset=".32" stopColor="var(--sine-platinum)" stopOpacity=".44" />
            <stop offset="1" stopColor="var(--sine-lilac)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g clipPath={paint('water')}>
          <rect x="-48" width="1536" height="340" fill={paint('depth')} />
          <g opacity=".24"><Strokes paths={tide.flecks} ink="#02030a" /></g>
          <g transform="translate(4 1)" opacity=".14"><Strokes paths={tide.flecks} ink="var(--sine-platinum)" /></g>
          <g stroke="var(--tide-color)" fill="none">
            {[100, 82, 66, 52, 40, 30, 20].map((width, i) =>
              <use key={width} href={edge} strokeWidth={width} opacity={.04 + i * .036} />)}
          </g>
        </g>
        <g className="sh-glitter"><Strokes paths={tide.reflection} ink={paint('light')} /></g>
      </svg>
      <svg className="sh-break" viewBox="0 100 1440 200" preserveAspectRatio="none">
        <defs>
          <linearGradient id={id + 'rim'}>
            <stop stopColor="var(--tide-ink)" />
            <stop offset=".28" stopColor="var(--sine-ivory)" />
            <stop offset=".52" stopColor="var(--sine-pearl)" />
            <stop offset=".81" stopColor="var(--tide-ink)" />
            <stop offset="1" stopColor="var(--sine-ivory)" />
          </linearGradient>
        </defs>
        <g className="sh-backwash" fill="none" stroke="var(--tide-ink)">
          {tide.edges.slice(4).map((d, i) =>
            <path key={i} d={d} transform={'translate(0 ' + (-10 - i * 3) + ')'} opacity=".17" strokeWidth=".8" strokeDasharray="16 9 36 4 10 5" />)}
        </g>
        <g fill="none" stroke={paint('rim')}>
          <use href={edge} strokeWidth="16" opacity=".09" />
          <use href={edge} strokeWidth="6" opacity=".18" />
          {tide.edges.map((d, i) => <path key={i} d={d} opacity={1 / (1 + i * .52)} strokeWidth={i ? .85 : 1.65} />)}
        </g>
        <Strokes paths={tide.foam} ink="var(--sine-pearl)" />
      </svg>
    </div>
    <div className="sh-horizon"><i /></div>
  </div>;
});

export function Coast() {
  const pt = useLocale() === 'pt-br';
  const zones = pt ? zonas : englishZones;
  const reduced = useMotionPreference();
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [luminant, setLuminant] = useState(false);
  const [selected, select] = useState<typeof zones[number]['id']>('shores');
  const scene = useRef<HTMLElement>(null);
  const gloss = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced || paused) return;
    let inView = true;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(scene.current!);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [reduced, paused]);

  return <section className="sh-coast" ref={scene} data-shore={luminant ? 'luminant' : 'abyssal'}
    data-playing={!reduced && !paused && visible} data-paused={paused} data-chapter="coast" aria-labelledby="sh-title">
    <header className="sh-sky">
      <div className="sh-planes" aria-hidden="true"><i /><i /><i /></div>
      <small>{pt ? 'Fólio Terra' : 'Folio Terra'} <span>·</span> {pt ? 'A borda' : 'The margin'}</small>
      <h1 tabIndex={-1} id="sh-title">{pt ? 'As' : 'The'} <em>{pt ? 'Margens' : 'Shores'}</em></h1>
      <p>{pt ? 'Imagine uma praia onde só a mente consegue chegar. Em Terra, a gente chama esse limite da realidade do dia a dia de Margem.' : 'Picture a beach you can only reach with your mind. On Terra, we call that edge of everyday reality a Shore.'}</p>
    </header>
    <figure aria-label={pt ? 'Modelo da costa' : 'A model of the coastline'}>
      <div className="sh-scene">
        <Landscape />
        {zones.map(zone => <button key={zone.id} type="button" className={'sh-pin sh-pin-' + zone.id}
          onClick={() => {
            select(zone.id);
            gloss.current?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'instant' : 'smooth' });
          }} aria-pressed={selected === zone.id} aria-controls="sh-gloss">
          <small>{zone.feature}</small>
          <span>{zone.name}</span>
          <i aria-hidden="true" />
        </button>)}
      </div>
      <figcaption>
        <div className="sh-gloss" id="sh-gloss" role="status" ref={gloss}>
          {zones.map(zone => <p key={zone.id} aria-hidden={selected !== zone.id}>{zone.detail}</p>)}
        </div>
        <div className="sh-controls">
          <div className="sine-toggles" role="group" aria-label={pt ? 'Comparar as Margens conhecidas' : 'Compare known Shores'}>
            {(pt ? ['Abissal', 'Luminosa'] : ['Abyssal', 'Luminant']).map((label, i) => <button type="button" key={label}
              onClick={() => setLuminant(i === 1)} aria-pressed={luminant === (i === 1)}>
              <i aria-hidden="true" />{label}
            </button>)}
          </div>
          {!reduced && <button type="button" className="sh-pause" onClick={() => setPaused(!paused)}>
            <span aria-hidden="true">{paused ? '▷' : 'Ⅱ'}</span>{pt ? (paused ? 'Retomar maré' : 'Pausar maré') : paused ? 'Resume tide' : 'Pause tide'}
          </button>}
        </div>
      </figcaption>
    </figure>
  </section>;
}
