import { memo, useId, useLayoutEffect, useEffect, useRef, useState } from 'react';
import { animate } from 'motion/react';
import { motionTokens, useMotionPreference } from '../motion/system';

import { orbitLights, paintRing, paintSky, sequence } from './starlight';
import './nacre.css';

export function useNacreClock(active: boolean) {
  const room = useRef<HTMLDivElement>(null);
  const stopSurge = useRef<(() => void) | null>(null);
  const reduced = useMotionPreference();
  const [paused, setPaused] = useState(false);
  // Use the poster on first paint and whenever reduced motion is requested.
  const still = reduced || new URLSearchParams(location.search).get('still') === '1';
  useEffect(() => {
    const element = room.current;
    if (!active || !element || still || paused) return;
    let inView = false;
    let stopLights: (() => void) | undefined;
    const sync = () => {
      const playing = inView && !document.hidden;
      element.dataset.playing = String(playing);
      stopLights?.();
      stopLights = playing ? orbitLights(element) : undefined;
      if (!playing) stopSurge.current?.();
    };
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); });
    observer.observe(element);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      delete element.dataset.playing;
      stopLights?.();
      stopSurge.current?.();
    };
  }, [active, paused, still]);

  function surge() {
    const element = room.current;
    if (!active || paused || still || element?.dataset.playing !== 'true' || stopSurge.current) return;
    const orbits = Array.from(element.querySelectorAll('.nacre-sphere .nacre-track'))
      .flatMap(track => track.getAnimations());
    if (!orbits.length) return;

    // Changing playback rate keeps the two orbits at their current phase.
    const setRate = (rate: number) => orbits.forEach(orbit => orbit.updatePlaybackRate(rate));
    const reset = () => { setRate(1); stopSurge.current = null; };
    const pulse = animate(1, [1, 5, 1], {
      duration: motionTokens.settle * 2,
      times: [0, .28, 1],
      ease: motionTokens.ease,
      onUpdate: setRate,
      onComplete: reset,
    });
    stopSurge.current = () => { pulse.stop(); reset(); };
  }

  return { room, still, paused, surge, toggle: () => setPaused(value => !value) };
}


const flare = 'M-1 1 -12 0 -1 -1 0 -14 1 -1 12 0 1 1 0 14Z';

function divisions(count: number, radius: number) {
  return Array.from({ length: count }, (_, i) => {
    const angle = i * 2 * Math.PI / count;
    const length = i % 15 === 0 ? 11 : i % 5 === 0 ? 6 : 2.5;
    const point = (r: number) => [Math.cos(angle) * r, Math.sin(angle) * r].map(n => n.toFixed(2)).join(' ');
    return 'M' + point(radius) + 'L' + point(radius + length);
  }).join('');
}

export const NacreSphere = memo(function NacreSphere() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const id = useId();
  useLayoutEffect(() => { if (canvas.current) paintRing(canvas.current); }, []);
  return <span className="nacre-sphere" aria-hidden="true">
    <svg viewBox="-300 -300 600 600" fill="none" stroke="currentColor">
      <defs>
        <linearGradient id={id} x2="1" y2=".35">
          <stop stopColor="#bdeef0"/><stop offset=".34" stopColor="#9796ad"/>
          <stop offset=".65" stopColor="#f5e9d0"/><stop offset="1" stopColor="#e2cbef"/>
        </linearGradient>
      </defs>
      <g stroke={`url(#${id})`}>
        <path d="M0 -270V242 M-217 0H217" opacity=".32" strokeWidth=".65"/>
        <circle r="204" opacity=".44" strokeWidth=".7"/>
        <circle r="200" opacity=".25" strokeWidth=".7"/>
        <circle r="145" opacity=".38" strokeWidth=".6"/>
        <ellipse rx="250" ry="118" transform="rotate(36)" strokeWidth=".65" opacity=".5"/>
        <ellipse rx="215" ry="61" transform="rotate(-63)" strokeWidth=".7" opacity=".56"/>
        <circle r="96" fill="#050710"/>
      </g>
      <g className="nacre-outer nacre-track">
        <path d={divisions(240, 185)} strokeWidth=".85" opacity=".68"/>
        <circle r="164" strokeDasharray="1 5" opacity=".68"/>
        <circle r="173" strokeDasharray="50 12 145 63" opacity=".45"/>
        {[18, 99, 192, 288].map((a, i) => <g key={a} transform={`rotate(${a}) translate(173 0)`}>
          <circle r={i % 2 ? 3 : 5} fill={i % 2 ? '#f5e9d0' : '#121626'}/>
          {i % 2 === 0 && <circle r="9" opacity=".55" strokeWidth=".6"/>}
        </g>)}
      </g>
      <path d="M0 -251 5 -237 0 -223 -5 -237Z M0 228 4 236 0 244 -4 236Z" fill="#f5e9d0" stroke="none"/>
      <path d={flare} transform="translate(0 -204)" fill="#fff9e5" stroke="none"/>
    </svg>
    <span className="nacre-inner nacre-track">
      <canvas ref={canvas}/>
      <canvas className="nacre-grains" width="600" height="300"/>
    </span>
    <svg viewBox="-300 -300 600 600" fill="none">
      <defs>
        <radialGradient id={id + '-star'}>
          <stop stopColor="white"/><stop offset=".09" stopColor="#fff7da" stopOpacity=".96"/>
          <stop offset=".28" stopColor="#ffdc9c" stopOpacity=".4"/>
          <stop offset=".65" stopColor="#ffcfaa" stopOpacity=".08"/><stop offset="1" stopColor="#ffd9b3" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <circle r="68" fill={`url(#${id}-star)`}/>
      <circle r="40" stroke="#f5e9d0" opacity=".27" strokeWidth=".6"/>
      <path d={flare} transform="rotate(45) scale(1.8)" fill="#ffefc7" opacity=".59"/>
      <path d={flare} transform="scale(4 3.4)" fill="#fff9dd"/>
      <circle r="5" fill="white"/>
    </svg>
  </span>;
});

const random = sequence(734);
const stars = Array.from({length: 108}, () => [random(), random(), .15 + random() ** 4 * .63]);

export const NacreSky = memo(function NacreSky() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const plate = canvas.current;
    if (!plate) return;
    const observer = new ResizeObserver(([{contentRect: {width, height}}]) => {
      const dimensions = [width, height, devicePixelRatio].join('/');
      if (width && height && plate.dataset.size !== dimensions) {
        paintSky(plate, width, height);
        plate.dataset.size = dimensions;
      }
    });
    observer.observe(plate);
    return () => observer.disconnect();
  }, []);
  return <>
    <canvas className="nacre-sky" ref={canvas} aria-hidden="true"/>
    <div className="nacre-stars" aria-hidden="true">
      {stars.map(([x,y,s], i) => <svg key={i} className={x > .25 && x < .68 && y > .28 && y < .72 && s > .25 ? 'nacre-starlight nacre-track' : undefined}
        style={{ left: x * 100 + '%', top: y * 100 + '%', width: s + 'em', animationDelay: -i * .37 + 's' }}
        viewBox="-14 -14 28 28"><path d={flare}/></svg>)}
    </div>
  </>;
});

// Control points and the star markers share the same cubic. Measure the
// stationary seats of the emblems so their flourishes cannot shift the paths.
interface Route { d: string; stars: [number, number][] }
function trace(x: number, y: number, dx: number, dy: number, bend: number): Route {
  const point = (t: number): [number, number] => {
    const arc = bend * 3 * t * (1 - t);
    return [x + dx * t - dy * arc, y + dy * t + dx * arc];
  };
  return {
    d: `M${x} ${y}c${dx / 3 - dy * bend} ${dy / 3 + dx * bend} ${2 * dx / 3 - dy * bend} ${2 * dy / 3 + dx * bend} ${dx} ${dy}`,
    stars: [.49, .64, .81].map(point),
  };
}

export function NacreRoutes() {
  const ref = useRef<SVGSVGElement>(null);
  const [routes, setRoutes] = useState<Route[][]>([]);
  useLayoutEffect(() => {
    const room = ref.current?.parentElement;
    if (!room) return;
    const sphere = room.querySelector('.archive');
    const seats = Array.from(room.querySelectorAll('.nacre-seat'));
    if (!sphere || !seats.length) return;
    const measure = () => {
      const frame = room.getBoundingClientRect();
      if (!frame.width) return;
      const core = sphere.getBoundingClientRect();
      const x = core.left - frame.left + core.width / 2, y = core.top - frame.top + core.height / 2;
      setRoutes(seats.map((seat, i) => {
        const box = seat.getBoundingClientRect();
        const dx = box.left - frame.left + box.width / 2 - x, dy = box.top - frame.top + box.height / 2 - y;
        const bend = (frame.width <= 700 && frame.height > 490 ? [.21, -.21, -.11] : [.19, -.10, .16])[i];
        return [0, -.045, .045].map(offset => trace(x, y, dx, dy, bend + offset));
      }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const node of [room, sphere, ...seats]) observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <>
    <svg ref={ref} className="nacre-routes" aria-hidden="true" fill="none">
    {routes.map(([spine, ...echoes], i) => <g key={i} className={'nacre-route route-' + i}
      color={['#bdeef0','#f4cd93','#dce4bf'][i]} stroke="currentColor">
      {echoes.map(({d},j) => <path key={j} d={d} opacity=".27" strokeWidth=".6"/>)}
      <path d={spine.d} opacity=".67" strokeWidth=".9"/>
      <path d={spine.d} className="nacre-response" pathLength="1" strokeDasharray="1" strokeWidth="1.3"/>
      {spine.stars.map(([x,y], j) => <g key={j} transform={`translate(${x} ${y})`}>
        <circle r={j === 1 ? 6 : 2} fill="#0b0e16" strokeWidth=".8"/>
        {j === 1 && <path d={flare} stroke="none" fill="#fffae9"/>}
      </g>)}
    </g>)}
    </svg>
    {routes.map(([{d}], i) => <span key={i} aria-hidden="true" className={'nacre-signal nacre-track route-' + i}
      style={{ offsetPath: `path('${d}')` }}/>)}
  </>;
}
