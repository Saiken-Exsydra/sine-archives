import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionProvider, useMotionPreference } from '../../../src/motion/system';
import { SiNEShowcase } from '../../../src/grand-index/SiNEShowcase';
import { BRANCHES, type BranchEntry } from '../../../src/sine/copy';
import { sineRoute } from '../../../src/sine/routes';
import { terminalRoute } from '../../../src/clepsydra/routes';
import CorporateRecord from '../../../src/sine/CorporateRecord';
import TelemetryTerminal from '../../../src/clepsydra/TelemetryTerminal';
import '../../../src/styles.css';
import '../../../src/chrome/tokens.css';
import '../../../src/grand-index/grand-index.css';
import '../../../src/grand-index/pearl-interaction.css';
import { Glasswork } from './Glasswork';
import { play, type Variant } from './score';
import './study.css';

const names = { aperture: 'Aperture', 'six-leaves': 'Six Leaves' };
const variants = Object.keys(names) as Variant[];
const branchAt = (hash: string) => BRANCHES.find(item => item.href === hash);
const route = () => sineRoute(location.hash.slice(1)) || terminalRoute(location.hash.slice(1)) ? location.hash : '';
type Passage = { branch: BranchEntry; variant: Variant; half: boolean; reverse: boolean };
history.scrollRestoration = 'manual';

function Destination({ hash }: { hash: string }) {
  const view = terminalRoute(hash.slice(1));
  if (view) return <TelemetryTerminal view={view}/>;
  const record = sineRoute(hash.slice(1));
  return record ? <CorporateRecord view={record}/> : null;
}

function Study() {
  const reduced = useMotionPreference();
  const [hash, setHash] = useState(route);
  const [choice, setChoice] = useState<Variant>(document.documentElement.dataset.study as Variant);
  const [half, setHalf] = useState(false);
  const [flight, setFlight] = useState<Passage | null>(null);
  const clock = useRef<ReturnType<typeof play> | null>(null);
  const last = useRef<BranchEntry | undefined>(branchAt(hash));
  const arrival = flight?.branch.href ?? hash;
  const target = branchAt(hash);
  const home = !arrival;
  const moving = !!flight;
  const paused = () => reduced || document.querySelector('.sine-exhibit')?.getAttribute('data-paused') === 'true';

  function choose(variant: Variant) {
    if (moving) return;
    setChoice(variant);
    if (target && !paused()) setFlight({ branch: target, variant, half, reverse: false });
  }

  useLayoutEffect(() => {
    function navigate() {
      const next = route();
      if (next === hash) return;
      const branch = branchAt(next || hash);
      setHash(next);
      if (!next || !hash) last.current = branch;
      if (branch && (!next || !hash) && !paused()) {
        if (clock.current && flight?.branch === branch) clock.current.reverse(!next);
        else setFlight({ branch, variant: choice, half, reverse: !next });
      } else setFlight(null);
    }
    function key(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (event.key === 'Escape' || event.key === 'Tab') {
        if (clock.current) clock.current.finish();
        else if (event.key === 'Escape' && hash) location.hash = 'archive-index';
      } else if (event.key === '1' || event.key === '2') choose(variants[Number(event.key) - 1]);
      else if (event.key.toLowerCase() === 'r' && target) choose(choice);
    }
    window.addEventListener('hashchange', navigate);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('hashchange', navigate);
      window.removeEventListener('keydown', key);
    };
  });

  useLayoutEffect(() => {
    document.querySelector('.arrival')?.scrollTo(0, 0);
  }, [arrival, moving]);
  useLayoutEffect(() => {
    if (!flight) return;
    clock.current = play(flight, () => setFlight(null));
    return () => { clock.current?.dispose(); clock.current = null; };
  }, [flight]);
  useLayoutEffect(() => { if (reduced) clock.current?.finish(); }, [reduced]);
  useLayoutEffect(() => {
    if (moving) return;
    const branch = last.current;
    if (home && branch) {
      document.querySelector<HTMLElement>(`.vitrine-register [data-branch="${branch.id}"]`)?.focus({ preventScroll: true });
    } else if (hash) {
      document.querySelector<HTMLElement>('#sine-branch-heading, #sine-record-heading, .cp-terminal main')?.focus({ preventScroll: true });
    }
    document.title = (target ? target.name + ' · ' : '') + names[choice] + ' · SiNE Vitrine';
  }, [hash, moving, choice]);

  // The six destinations are local to the study. Keep other Archive links usable on the dev server.
  function follow(event: MouseEvent) {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a');
    const href = link?.getAttribute('href');
    if (!link || !href?.startsWith('#') || href === '#reading') return;
    if (href === '#/') { event.preventDefault(); location.hash = 'archive-index'; return; }
    if (href !== '#archive-index' && !sineRoute(href.slice(1)) && !terminalRoute(href.slice(1))) {
      link.href = 'http://localhost:5174/?lang=en' + href;
    }
  }
  return <div className="study" data-mode={choice} data-state={moving ? 'moving' : home ? 'index' : 'page'}
    data-branch={flight?.branch.id} onClickCapture={follow}>
    <div className="foyer grand-index" inert={!home}>
      <div className="brackets" aria-hidden="true" />
      <p className="study-title catalog-label">SiNE <span>/</span> Vitrine</p>
      <SiNEShowcase active={home || moving} slideIndex={4} slideCount={4} href="#/sine"/>
    </div>
    {arrival && <div className="arrival" inert={moving}><Destination hash={arrival}/></div>}
    {flight && <Glasswork branch={flight.branch} variant={flight.variant}/>}
    <nav className="options" aria-label="Compare Vitrine transitions" inert={moving}>
      {!home && <a className="return" href="#archive-index" title="Back to Vitrine (Esc)">← Vitrine</a>}
      {variants.map((variant, i) => <button key={variant} aria-label={names[variant]}
        title={names[variant] + ' (' + (i + 1) + ')'} aria-pressed={choice === variant}
        onClick={() => choose(variant)}><b>{i === 0 ? 'I' : 'II'}</b><span>{names[variant]}</span></button>)}
      {!reduced && <button aria-label="Half speed" aria-pressed={half} title="Half speed" onClick={() => setHalf(!half)}>½×</button>}
      {target && !paused() && <button className="replay" aria-label="Replay" title="Replay (R)"
        onClick={() => choose(choice)}>↻ <span>Replay</span></button>}
    </nav>
  </div>;
}

createRoot(document.getElementById('root')!).render(<MotionProvider><Study/></MotionProvider>);
