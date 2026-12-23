import { memo, useEffect, useRef, type CSSProperties, type PointerEvent, type RefObject } from 'react';
import { endpoints, useCamera, type OrbitClock } from './camera';
import { blackGlass, crimson } from './drafting';
import { bindOrbit, contacts, leads, radius, rail, tracks } from './orbits';
import type { ExchangeStep, Priority } from './doctrine';
import { Graduations, Materials, Phase, steps, Threader, Watcher } from './Instruments';
import { ExchangeDiagram, Pair, Sink } from './Sink';
import { terminalHref, type TerminalView } from './routes';
import { createTerra, surfaceSite } from './terra';
import './scene.css';

const Stars = memo(function Stars() {
  return <svg className="cp-stars" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {steps(650).map(i => {
      const x = Math.abs(Math.sin(317 * i) * 17897) % 1200;
      const y = Math.abs(Math.cos(271 * i) * 7339) % 800;
      return i % 57 === 0
        ? <path key={i} d={`M${x - 4} ${y}h8m-4-4v8`} stroke="currentColor" opacity=".55"/>
        : <circle key={i} cx={x} cy={y} r={i % 9 === 0 ? 1.22 : .78} opacity={.11 + i % 7 * .085} fill="currentColor"/>;
    })}
  </svg>;
});

function useTerra(view: TerminalView, still: boolean) {
  const surface = view === 'glass-sink';
  const active = view !== 'glass-sink/crystallink';
  const running = !still && view !== 'crystallink';
  const canvas = useRef<HTMLCanvasElement>(null);
  const fleet = useRef<SVGGElement>(null);
  const clock = useRef<OrbitClock>({ elapsed: 0, speed: 0, bearing: .69, follow: null });
  const marker = useRef<SVGGElement>(null);
  const leader = useRef<SVGPathElement>(null);
  const site = useRef(surfaceSite(0));
  const longitude = useRef(0);
  const render = useRef<ReturnType<typeof createTerra>>(undefined);
  const drag = useRef<{ start: number; angle: number; id: number } | null>(null);

  function draw() {
    render.current?.(longitude.current);
    const { x, y, opacity } = site.current = surfaceSite(longitude.current);
    marker.current?.setAttribute('transform', `translate(${x} ${y})`);
    marker.current?.setAttribute('opacity', String(opacity));
    leader.current?.setAttribute('d', `M${x-18} ${y}H${Math.min(x-32, -146)}L-358-176H-486`);
    leader.current?.setAttribute('opacity', String(opacity));
  }

  useEffect(() => {
    if (!active) return;
    const element = canvas.current!;
    const plate = element.closest<HTMLDivElement>('.cp-plate')!;
    const paths = plate.querySelector<SVGGElement>('[data-layer="tracks"]')!;
    const orbit = bindOrbit(fleet.current!);
    let request = 0, last = 0, lastMap = 0, exposed = true;
    const paint = (time: number) => {
      const delta = last ? Math.min(100, time - last) : 0;
      const state = clock.current;
      if (surface) {
        if (!drag.current && running) state.follow?.(delta);
        last = time;
        if (running) request = requestAnimationFrame(paint);
        return;
      }
      if (!render.current) render.current = createTerra(element);
      if (!drag.current && state.speed) {
        state.elapsed += delta;
        if (!last || !paths.hasAttribute('data-hidden')) orbit(state.elapsed);
        state.follow?.(delta);
        if (!last || time - lastMap >= 32) {
          if (last) longitude.current += Math.min(100, time - lastMap) * state.speed;
          lastMap = time;
          draw();
        }
      } else {
        if (!last) { draw(); orbit(state.elapsed); }
        lastMap = time;
      }
      last = time;
      if (running) request = requestAnimationFrame(paint);
    };
    const resume = () => {
      cancelAnimationFrame(request);
      last = 0;
      if (!document.hidden && exposed) request = requestAnimationFrame(paint);
    };
    const observer = new IntersectionObserver(([entry]) => {
      exposed = entry.isIntersecting;
      resume();
    });
    observer.observe(plate);
    document.addEventListener('visibilitychange', resume);
    resume();
    return () => {
      cancelAnimationFrame(request);
      document.removeEventListener('visibilitychange', resume);
      observer.disconnect();
      drag.current = null;
    };
  }, [running, active, view, surface]);

  function begin(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0 || (e.target as Element).closest('a,button')) return;
    if (surface && !clock.current.follow) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { start: e.clientX, angle: surface ? clock.current.bearing : longitude.current, id: e.pointerId };
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== e.pointerId) return;
    const delta = (e.clientX - drag.current.start) * 5 / e.currentTarget.clientWidth;
    if (surface) {
      clock.current.bearing = drag.current.angle - delta;
      clock.current.follow?.(0);
    } else {
      longitude.current = drag.current.angle + delta;
      draw();
    }
  }
  return { canvas, clock, fleet, marker, leader, site, handlers: { onPointerDown: begin, onPointerMove: move, onLostPointerCapture: () => { drag.current = null; } } };
}

function Symbols() {
  return <defs>
    <clipPath id="cp-limb">
      <path clipRule="evenodd" d={`M-600-400H600V400H-600Z M-${radius} 0a${radius} ${radius} 0 1 0 ${radius*2} 0a${radius} ${radius} 0 1 0 -${radius*2} 0Z`}/>
    </clipPath>
    <clipPath id="cp-surface"><circle/></clipPath>
    <g id="cp-watch-mark" stroke="var(--sine-aqua)" fill="var(--bg)">
      <circle r="20" strokeDasharray="1 5" opacity=".75" fill="none"/>
      <path d="M-34 0-21-6-10-3H10L21-6 34 0 21 6 10 3H-10L-21 6Z" fill="url(#cp-pearl)"/>
      <path d="M-33 0-19 2-14 0-21 6ZM33 0 19-2 14 0 21-6Z" fill="#303d52" stroke="none"/>
      <circle r="13.5" strokeWidth="1.5"/>
      <circle r="10" stroke="url(#cp-pearl)" strokeWidth="4"/>
      <circle r="5" fill="url(#cp-optic)"/>
      <circle r="2.5" cx="-1" cy="-1" fill="var(--sine-pearl)"/>
    </g>
    <g id="cp-thread-mark" stroke={crimson} strokeWidth="1.8" fill={blackGlass}>
      {[0, 180].map(a => <g key={a} transform={`rotate(${a})`}>
        <path d="M0-24 16-14 0-1-16-14Z"/>
        <path d="M-16-14-4-11 0-1Z" fill="#630d20"/>
        <path d="M0-24-4-11 10-15Z" fill="#181417"/>
        <path d="M0-24 16-14 10-15Z" fill={crimson}/>
      </g>)}
    </g>
  </defs>;
}

const Rails = memo(function Rails() {
  return <>{[true, false].map(rear => <g key={String(rear)} fill="none" stroke="currentColor"
    clipPath={rear ? 'url(#cp-limb)' : undefined} opacity={rear ? .46 : 1}>
    {tracks.map(track => <g key={track.family} className={`cp-${track.family}`}>
      <path d={rail(track, rear, -7)} opacity=".42" strokeDasharray="2 5"/>
      <path d={rail(track, rear)} strokeWidth={rear ? 1 : 1.45} opacity=".85"/>
      <path d={rail(track, rear, 6)} opacity=".25"/>
    </g>)}
  </g>)}</>;
});

function Orbit({ priority, pick, marker, leader, fleet }: {
  fleet: RefObject<SVGGElement | null>;
  priority: Priority; pick: (id: number) => void;
  marker: RefObject<SVGGElement | null>; leader: RefObject<SVGPathElement | null>;
}) {
  return <>
    <g className="cp-reticle" fill="none" stroke="currentColor">
      <path d="M-481 0H481M0-322V322" strokeDasharray="20 5 2 5" opacity=".25"/>
      <circle r="228" opacity=".4"/>
      <circle r="303" opacity=".19"/>
      <circle r="295" opacity=".36" strokeDasharray="1 7" strokeWidth="2"/>
      <Graduations count={240} radius={232}/>
      <g transform="rotate(18)">
        <path d="M0-313V-200M0 200V313" opacity=".8"/>
        <circle cy="-304" r="4"/><circle cy="304" r="4"/>
      </g>
      <g transform="scale(2.95)" opacity=".46"><Phase priority={priority}/></g>
      {steps(4).map(i => <path key={i} transform={`rotate(${90*i})`} d="M-5-311 0-302 5-311Z" fill="currentColor"/>)}
    </g>
    <Rails/>
    <g ref={fleet}>
      {contacts.map(({ track, index }, id) => {
        const watcher = track.family === 'glasswatchers';
        return <g key={id} data-body={id} className={`cp-${track.family}`}>
          <a className="cp-target cp-platform" href={terminalHref(track.family)} tabIndex={-1}
            aria-label={`${watcher ? 'GlassWatcher' : 'GlassThreader'} ${index + 1}`}
            onClick={() => pick(id)}>
            <circle r="32" fill="transparent"/>
            <g className="cp-attitude"><g className="cp-glyph">
              <use href={watcher ? '#cp-watch-mark' : '#cp-thread-mark'}/>
            </g></g>
          </a>
        </g>;
      })}
    </g>
    <g className="cp-caption">
      <a href={terminalHref('glassthreaders')} tabIndex={-1} className="cp-target">
        <path d={`M${leads[1].x} ${leads[1].y}L-331-283H-476`}/><text x="-476" y="-295">GLASSTHREADER</text>
      </a>
      <a href={terminalHref('glasswatchers')} tabIndex={-1} className="cp-target">
        <path d={`M${leads[0].x} ${leads[0].y}L383-278H488`}/><text x="488" textAnchor="end" y="-290">GLASSWATCHER</text>
      </a>
      <a href={terminalHref('glass-sink')} tabIndex={-1} className="cp-target">
        <path ref={leader} d="M-80 38H-146L-358-176H-486"/>
        <text x="-486" y="-189">GLASS SINK</text>
        <g ref={marker} transform="translate(-62 38)" className="cp-site">
          <circle r="34" fill="transparent"/>
          <path d="M-17-6V-17H-6M6-17H17V-6M17 6V17H6M-6 17H-17V6" strokeWidth="2.6"/>
          <circle r="8" stroke="currentColor" fill="var(--bg)"/><circle r="4" fill="currentColor"/>
        </g>
      </a>
    </g>
  </>;
}

export function Scene({ view, priority, still, lens, trace, action, step }: {
  view: TerminalView; priority: Priority; still: boolean; lens: boolean; trace: boolean; action: () => void; step: ExchangeStep;
}) {
  const { canvas, clock, fleet, handlers, site, marker, leader } = useTerra(view, still);
  const { stage, pick, target } = useCamera(view, still, site, clock);
  const interactive = (visible: boolean) => visible ? 'cp-selectable' : undefined;
  return <div className="cp-field" data-view={view} style={{ '--cp-crimson': crimson } as CSSProperties}>
    <Stars/>
    <div className="cp-plate" ref={stage} {...(view === 'orbit' || view === 'glass-sink' ? handlers : {})}>
      <div className="cp-horizon" aria-hidden="true">
        <div data-layer="world"><div className="cp-globe"><canvas ref={canvas}/></div></div>
      </div>
      <canvas aria-hidden="true" className="cp-section-canvas" hidden/>
      <svg viewBox="-500 -340 1000 680" className="cp-drawing" aria-hidden="true">
        <Materials/><Symbols/>
        <g data-layer="tracks" className={interactive(view === 'orbit')}>
          <Orbit fleet={fleet} priority={priority} pick={id => { pick.current = id; }}
            marker={marker} leader={leader}/>
        </g>
        <g data-layer="glasswatchers" className={interactive(view === 'glasswatchers')}>
          <Watcher priority={priority} open={lens}/>
          <circle className="cp-target" r="144" fill="transparent" onClick={action}/>
        </g>
        <g data-layer="glassthreaders" className={interactive(view === 'glassthreaders')}>
          <Threader priority={priority} trace={trace}/>
          <circle className="cp-target" r="181" fill="transparent" onClick={action}/>
        </g>
        <g data-layer="section"><Sink priority={priority} labels={view !== 'glass-sink/crystallink'}/></g>
        <g data-layer="pair" className={interactive(view === 'glassthreaders')}>
          <Pair priority={priority} trace={trace} select={i => { target.current = endpoints[i]; }}/>
        </g>
        <g data-layer="network"><ExchangeDiagram step={step}/></g>
        <g data-layer="groundLink"><ExchangeDiagram step={step} ground/></g>
      </svg>
    </div>
  </div>;
}
