import { memo, useId, useLayoutEffect, useEffect, useRef, useState } from 'react';
import { animate } from 'motion/react';
import { motionTokens, useMotionPreference } from '../../src/motion/system';

import { hasCachedSky, orbitLights, paintRing, paintSky, twinklingStars } from './starlight';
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
      .flatMap(track => track.getAnimations())
      .filter(animation => 'animationName' in animation);
    if (!orbits.length) return;

    // Changing playback rate keeps the two orbits at their current phase.
    let lastRate = 1;
    const setRate = (rate: number) => {
      if (Math.abs(rate - lastRate) < 0.01) return;
      lastRate = rate;
      orbits.forEach(orbit => orbit.updatePlaybackRate(rate));
    };
    const reset = () => {
      orbits.forEach(orbit => orbit.updatePlaybackRate(1));
      stopSurge.current = null;
    };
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

export const NacreSky = memo(function NacreSky() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const plate = canvas.current;
    if (!plate) return;
    let resizeTimer = 0;
    const observer = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      if (!width || !height) return;
      const dimensions = [width, height, devicePixelRatio].join('/');
      if (plate.dataset.size === dimensions) return;
      window.clearTimeout(resizeTimer);
      const apply = () => {
        paintSky(plate, width, height);
        plate.dataset.size = dimensions;
      };
      if (!plate.dataset.size || hasCachedSky(width, height)) apply();
      else resizeTimer = window.setTimeout(apply, 120);
    });
    observer.observe(plate);
    return () => {
      window.clearTimeout(resizeTimer);
      observer.disconnect();
    };
  }, []);
  return <>
    <canvas className="nacre-sky" ref={canvas} aria-hidden="true"/>
    <div className="nacre-stars" aria-hidden="true">
      {twinklingStars.map(({ index, x, y, s }) => <svg key={index} className="nacre-starlight nacre-track"
        style={{ left: x * 100 + '%', top: y * 100 + '%', width: s + 'em', animationDelay: -index * .37 + 's' }}
        viewBox="-14 -14 28 28"><path d={flare}/></svg>)}
    </div>
  </>;
});

// Control points and the star markers share the same cubic. Measure the
// stationary seats of the emblems so their flourishes cannot shift the paths.
interface Route { d: string; stars: [number, number][] }
const round = (n: number) => Math.round(n * 10) / 10;
function trace(x: number, y: number, dx: number, dy: number, bend: number): Route {
  const point = (t: number): [number, number] => {
    const arc = bend * 3 * t * (1 - t);
    return [round(x + dx * t - dy * arc), round(y + dy * t + dx * arc)];
  };
  const c1x = round(dx / 3 - dy * bend), c1y = round(dy / 3 + dx * bend);
  const c2x = round(2 * dx / 3 - dy * bend), c2y = round(2 * dy / 3 + dx * bend);
  return {
    d: `M${round(x)} ${round(y)}c${c1x} ${c1y} ${c2x} ${c2y} ${round(dx)} ${round(dy)}`,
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
    const doors = Array.from(room.querySelectorAll('.door'));
    if (!sphere || !seats.length) return;
    let frame = 0;
    let disposed = false;
    let lastKey = '';
    const measure = () => {
      const box = room.getBoundingClientRect();
      if (!box.width) return;
      const core = sphere.getBoundingClientRect();
      const x = core.left - box.left + core.width / 2, y = core.top - box.top + core.height / 2;
      const embedded = room.parentElement?.hasAttribute('data-embedded') ?? false;
      const portrait = window.innerWidth <= 700 && !(embedded && window.innerHeight <= 490);
      const nextKeyParts = [round(x), round(y), portrait ? 1 : 0];
      const coords = seats.map((seat, i) => {
        const seatBox = seat.getBoundingClientRect();
        const dx = seatBox.left - box.left + seatBox.width / 2 - x;
        const dy = seatBox.top - box.top + seatBox.height / 2 - y;
        nextKeyParts.push(round(dx), round(dy));
        return { dx, dy, i };
      });
      const nextKey = nextKeyParts.join(',');
      if (nextKey === lastKey) return;
      lastKey = nextKey;
      setRoutes(coords.map(({ dx, dy, i }) => {
        const bend = (portrait ? [.21, -.21, -.11] : [.19, -.10, .16])[i];
        return [0, -.045, .045].map(offset => trace(x, y, dx, dy, bend + offset));
      }));
    };
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!disposed) measure();
      });
    };
    measure();
    void document.fonts?.ready.then(() => { if (!disposed) schedule(); });
    const observer = new ResizeObserver(schedule);
    for (const node of [room, sphere, ...seats, ...doors]) observer.observe(node);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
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
