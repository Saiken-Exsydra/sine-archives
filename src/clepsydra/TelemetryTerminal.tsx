import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { m } from 'motion/react';
import { usePublishFrameState } from '../chrome/frameState';
import { useMotionPreference, reveal } from '../motion/system';
import { ArchiveUtilities, SkipLink, useLocale } from '../site';
import { brief, doctrine, exchange, inventory, labels, priorities, type Priority } from './doctrine';
import { nodes, terminalHref, type NodeId, type TerminalView } from './routes';
import { Scene } from './Scene';
import './terminal.css';

const marks = {
  orbit: 'M12 3a9 9 0 1 0 .01 0M3 12h18M12 3q-9 9 0 18 9-9 0-18',
  glasswatchers: 'M1 12Q12-3 23 12 12 27 1 12ZM12 8a4 4 0 1 0 .01 0M12 10v4M10 12h4',
  glassthreaders: 'M5 2h14L5 22h14ZM12 2v5M12 17v5',
  'glass-sink': 'M2 5h20M5 8h14M8 11h8M2 13h4l6 8 6-8h4M9 15h6',
  crystallink: 'M9 10 5 6M15 10l4-4M9 14l-4 4M15 14l4 4M9 9h6v6H9ZM2 2h4v4H2ZM18 2h4v4h-4ZM2 18h4v4H2ZM18 18h4v4h-4Z',
  pause: 'M8 5v14M16 5v14',
  play: 'M7 4 19 12 7 20Z',
  arrow: 'M3 12h17M14 6l6 6-6 6',
  back: 'M21 12H4M10 6l-6 6 6 6',
  rotate: 'M6 8Q-6 14 12 17 29 14 18 8M6 14l1 3-4 1M12 3a5 5 0 1 0 .01 0',
};

function Icon({ name }: { name: keyof typeof marks }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={name === 'pause' ? 2.7 : 1.4} aria-hidden="true"><path d={marks[name]}/></svg>;
}

function PriorityPanel({ priority, set }: { priority: Priority; set: (p: Priority) => void }) {
  const entry = doctrine[priority];
  return <section className="cp-priority" aria-labelledby="cp-access">
    <div>
      <div className="cp-panel-heading">
        <h2 className="cp-meta" id="cp-access">Access levels</h2>
        <span>Used for every Watcher scan and Threader link.</span>
      </div>
      <div className="cp-switches sine-toggles" role="group" aria-labelledby="cp-access">
        {priorities.map(name => <button key={name} type="button" aria-pressed={priority === name}
          onClick={() => set(name)} className="pearl-interaction">
          <span className="pearl-text">{name}</span><small>{doctrine[name].mode}</small>
        </button>)}
      </div>
    </div>
    <div className="cp-doctrine" aria-live="polite" aria-atomic="true">
      <div><strong className="cp-meta">White-glass Watchers</strong><p>{entry.lens}</p></div>
      <div><strong className="cp-meta">Black-glass Threaders</strong><p>{entry.thread}</p></div>
    </div>
  </section>;
}

function ExchangePanel({ index, select, still }: {
  index: number; select: (step: number) => void; still: boolean;
}) {
  const [playing, setPlaying] = useState(false);
  const current = exchange[index];
  useEffect(() => {
    if (!playing || still) return;
    const timer = window.setTimeout(() => select((index + 1) % exchange.length), 5500);
    return () => window.clearTimeout(timer);
  }, [playing, still, index, select]);

  return <section className="cp-priority cp-example" aria-labelledby="cp-example">
    <div>
      <div className="cp-panel-heading">
        <h2 className="cp-meta" id="cp-example">South to north and back</h2>
        {!still && <button type="button" onClick={() => setPlaying(value => !value)}>
          <Icon name={playing ? 'pause' : 'play'}/>{playing ? 'Pause example' : 'Play example'}
        </button>}
      </div>
      <div className="cp-switches sine-toggles" role="group" aria-label="Message timeline">
        {exchange.map((step, i) => <button key={step.time} type="button" aria-pressed={i === index}
          onClick={() => { setPlaying(false); select(i); }} className="pearl-interaction">
          <span className="pearl-text">{step.time}</span><small>{step.label}</small>
        </button>)}
      </div>
    </div>
    <div className="cp-doctrine" aria-live={playing && !still ? 'off' : 'polite'} aria-atomic="true">
      <div><strong>{current.message}</strong><p>{current.note}</p></div>
    </div>
  </section>;
}

function Register() {
  return <div className="cp-register">
    {inventory.map(item => <a key={item.id} data-target={item.id} href={terminalHref(item.id)} className="pearl-interaction">
      <span><span className="pearl-text">{item.name}</span><small>{item.summary}</small></span>
      <span className="cp-count">{String(item.total).padStart(2, '0')}</span>
      <Icon name="arrow"/>
    </a>)}
  </div>;
}

export default function TelemetryTerminal({ view }: { view: TerminalView }) {
  const pt = useLocale() === 'pt-br';
  const [paused, setPaused] = useState(false);
  const reduced = useMotionPreference();
  const still = reduced || paused;
  const [priority, setPriority] = useState<Priority>('BlackGlass');
  const [trace, setTrace] = useState(false);
  const [lens, setLens] = useState(true);
  const [step, setStep] = useState(0);
  const ground = view.startsWith('glass-sink');
  const node: NodeId = view === 'glass-sink/crystallink' ? 'crystallink' : view;
  const overlay = node === 'crystallink';
  const network: TerminalView = ground ? 'glass-sink/crystallink' : 'crystallink';
  const orbitalReturn = useRef<NodeId>('orbit');
  const detail = brief[node];
  const reading = useRef<HTMLElement>(null);
  const header = useRef<HTMLElement>(null);
  const canTrace = node === 'glassthreaders';
  const canObserve = node === 'glasswatchers';
  const action = () => {
    if (canTrace) setTrace(value => !value);
    if (canObserve) setLens(value => !value);
  };
  usePublishFrameState({ folio: `0${nodes.indexOf(node) + 1} / 0${nodes.length}`, statusOverride: 'RESTRICTED  //  GLASS LATTICE' });
  useLayoutEffect(() => {
    document.title = labels[node] + ' · Clepsydra · SiNE Archives';
    if (!overlay) {
      setStep(0);
      orbitalReturn.current = ground ? 'orbit' : node;
      if (!canTrace && !ground) setTrace(false);
      if (!canObserve) setLens(true);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (!header.current?.contains(document.activeElement) && !document.activeElement?.matches('.cp-network')) {
      reading.current?.focus({ preventScroll: true });
    }
  }, [view, node, canTrace, canObserve, overlay, ground]);

  return <div className="cp-terminal" lang="en" data-still={still} data-priority={priority}>
    <SkipLink/>
    <header ref={header} className="cp-header">
      <div className="cp-brand">
        <a className="cp-return cp-meta pearl-interaction" href="#archive-index" lang={pt ? 'pt-BR' : 'en'}>
          <Icon name="back"/>
          <span className="pearl-text">{pt ? 'Grande índice' : 'Grand Index'}</span>
        </a>
      </div>
      <nav aria-label="Orbital & Lattice Telemetry">
        {nodes.map(id => <a key={id} className="pearl-interaction" href={terminalHref(id === 'crystallink' ? network : id)}
          aria-current={id === node ? 'page' : undefined}>
          <Icon name={id}/><span className="pearl-text">{labels[id]}</span>
        </a>)}
      </nav>
      <div className="cp-tools">
        {!reduced && <button type="button" aria-label={paused ? 'Resume motion' : 'Pause motion'}
          title={paused ? 'Resume motion' : 'Pause motion'} onClick={() => setPaused(value => !value)}>
          <Icon name={paused ? 'play' : 'pause'}/>
        </button>}
        <ArchiveUtilities/>
      </div>
    </header>
    <main id="reading" ref={reading} tabIndex={-1} aria-label="Clepsydra">
      <div className="cp-workspace">
        <m.section key={view} className="cp-readout" variants={reveal} initial={still ? false : 'hidden'} animate="visible">
          <div className="cp-meta cp-overline">{detail.role}</div>
          <h1 className={node === 'orbit' ? 'cp-title' : ''}>{detail.title}</h1>
          <p>{detail.lead}</p>
          {node === 'orbit' && <Register/>}
          {detail.facts && <dl className="cp-facts">
            {detail.facts.map(([label, value]) => <div key={label}><dt className="cp-meta">{label}</dt><dd>{value}</dd></div>)}
          </dl>}
          {detail.notes.map(([title, text]) => <div className="cp-note" key={title}>
            <h2>{title}</h2><p>{text}</p>
          </div>)}
          {(canObserve || canTrace) && <a className="cp-dive pearl-interaction" href={terminalHref(canObserve ? 'glassthreaders' : 'glass-sink')}>
            <span className="pearl-text">{canObserve ? 'Relay the warning via GlassThreaders' : 'Step inside a Glass Sink'}</span><Icon name="arrow"/>
          </a>}
          {node === 'glass-sink' && <a className="cp-dive pearl-interaction" href={terminalHref(network)}>
            <span className="pearl-text">See how CrystalLink uses Sinks</span><Icon name="arrow"/>
          </a>}
        </m.section>
        <div className="cp-viewport" role="figure" aria-label={detail.diagram}>
          <Scene view={view} priority={priority} still={still} lens={lens} trace={trace} action={action} step={exchange[step]}/>
          <div className="cp-instruments">
            {canObserve || canTrace ? <>
              <button type="button" className="cp-action" onClick={action}>
                <Icon name={node}/>
                {canObserve ? (lens ? 'Close Lens' : 'Open Lens') : trace ? 'Close Thread' : 'Open Thread'}
              </button>
              <span className="cp-feedback" role="status">
                {canObserve
                  ? (lens ? 'The lens blinks at irregular intervals so its scans stay unpredictable.' : 'Lens closed. The Watcher is no longer scanning the surface.')
                  : (trace ? 'Both Glass Sinks show “Storm warning” at the exact same instant.' : 'A Watcher spots a storm. Open a Thread to alert both Glass Sinks.')}
              </span>
            </> : overlay ? <a className="cp-action" href={terminalHref(ground ? 'crystallink' : 'glass-sink/crystallink')}>
              <Icon name={ground ? 'orbit' : 'glass-sink'}/>{ground ? 'View from orbit' : 'View ground section'}
            </a> : <span className="cp-meta">
              <Icon name="rotate"/>{ground ? 'Drag to rotate' : 'Drag to rotate · Select to zoom'}
            </span>}
            <button type="button" role="switch" aria-checked={overlay} aria-label="CrystalLink Network" className="cp-network sine-toggle"
              onClick={() => {
                const base = ground ? 'glass-sink' : orbitalReturn.current;
                window.location.hash = terminalHref(overlay ? base : network);
              }}>
              <Icon name="crystallink"/><span>CrystalLink<span> Network</span></span><span className="cp-toggle" aria-hidden="true"/>
            </button>
          </div>
        </div>
      </div>
      {overlay ? <ExchangePanel index={step} select={setStep} still={still}/>
        : <PriorityPanel priority={priority} set={setPriority}/>}
    </main>
  </div>;
}
