import { memo, useLayoutEffect, useEffect, useRef, useState } from 'react';
import { animate } from 'motion/react';
import { motionTokens, useMotionPreference } from '../motion/system';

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
    const sync = () => {
      const playing = inView && !document.hidden;
      element.dataset.playing = String(playing);
      if (!playing) stopSurge.current?.();
    };
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); });
    observer.observe(element);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      delete element.dataset.playing;
      stopSurge.current?.();
    };
  }, [active, paused, still]);

  function surge() {
    const element = room.current;
    if (!active || paused || still || element?.dataset.playing !== 'true' || stopSurge.current) return;
    const orbits = Array.from(element.querySelectorAll('.nacre-sphere .nacre-track'))
      .flatMap(track => track.getAnimations());
    if (!orbits.length) return;

    // Changing playback rate keeps the ribbons at their current phase.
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

// Project inclined orbital planes onto the glass. Varying the inclination
// separates each ribbon into a family of individually legible filaments.
function orbitRibbon(inner: boolean) {
  return Array.from({length: 38}, (_, i) => {
    const v = i / 37;
    const radius = (inner ? 101 : 134) - 22 * v;
    const angle = (inner ? -54 : -18) + v * (inner ? 43 : 34);
    return <ellipse key={i} rx={radius} ry={radius * (.1 + .33 * v)}
      transform={`rotate(${angle})`} stroke="url(#orbit-silver)"
      strokeWidth={i % 9 === 0 ? .92 : .53} opacity={.4 + .32 * v}/>;
  });
}

export const NacreSphere = memo(function NacreSphere() {
  return <svg className="nacre-sphere" viewBox="-152 -152 304 304" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="orbit-silver" x1="0" y1="0" x2="1" y2=".85">
        <stop stopColor="#dae9ec"/><stop offset=".25" stopColor="#84788e"/>
        <stop offset=".48" stopColor="#f5e7ca"/><stop offset=".69" stopColor="#c1dadf"/>
        <stop offset="1" stopColor="#a596ac"/>
      </linearGradient>
      <radialGradient id="point-light"><stop stopColor="#fffbea" stopOpacity=".9"/>
        <stop offset=".12" stopColor="#fff0d3" stopOpacity=".44"/>
        <stop offset=".38" stopColor="#bbd1df" stopOpacity=".14"/><stop offset="1" stopColor="#c7bed6" stopOpacity="0"/></radialGradient>
    </defs>
    <g className="nacre-outer nacre-track">{orbitRibbon(false)}</g>
    <g className="nacre-inner nacre-track">{orbitRibbon(true)}</g>
    <circle r="21" fill="url(#point-light)"/>
    <path d="M-17 0 -2 -.7 0 -8 .8 -.8 17 0 1 .7 0 8 -.8 .8Z" fill="#fff1d3" opacity=".87"/>
    <circle r="1.8" fill="#fffef3"/>
  </svg>;
});

export const NacreSky = memo(function NacreSky() {
  let seed = 14827;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const stars = Array.from({length: 5}, () => '');
  for (let i = 0; i < 2600; i++) {
    const x = random() * 1440;
    const y = i % 3 === 0 ? random() * 900 :
      670 - .36*x + 58*Math.sin(x/220) + (random()+random()+random()-1.5)*120;
    stars[i%5] += `M${x.toFixed(1)} ${y.toFixed(1)}h.01`;
  }
  return <svg className="nacre-sky" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {stars.map((d,i)=><path key={i} d={d} className={i===4?'nacre-stars nacre-track':undefined}
      stroke={['#98abb8','#dfc7ab','#aea6c6','#d5dddf','#ede3d3'][i]} strokeLinecap="round" strokeWidth={.6+i*.24} opacity={.27+i*.09}/>)}
  </svg>;
});

// Measure artwork centres so the routes also terminate correctly after a
// viewport or font-size change. The endpoints stay outside the lettering.
export function NacreRoutes() {
  const ref = useRef<SVGSVGElement>(null);
  const [routes, setRoutes] = useState<string[][]>([]);
  useLayoutEffect(() => {
    const room = ref.current?.parentElement;
    if (!room) return;
    const sphere = room.querySelector('.nacre-sphere');
    const doors = Array.from(room.querySelectorAll('.phenomenon'));
    if (!sphere || !doors.length) return;
    const measure = () => {
      const frame = room.getBoundingClientRect();
      const core = sphere.getBoundingClientRect();
      const x = core.left-frame.left+core.width/2, y = core.top-frame.top+core.height/2;
      setRoutes(doors.map((door, i) => {
        const box = door.getBoundingClientRect();
        const dx = box.left-frame.left+box.width/2-x, dy = box.top-frame.top+box.height*.44-y;
        const bend = i === 2 ? -.23 : .20;
        return [-1,0,1].map(strand => {
          const arc = bend + strand*.025;
          return `M${x} ${y} c${dx*.36-dy*arc} ${dy*.36+dx*arc} ${dx*.64+dy*arc} ${dy*.64-dx*arc} ${dx} ${dy}`;
        });
      }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const node of [room,sphere,...doors]) observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <svg ref={ref} className="nacre-routes" aria-hidden="true" fill="none">
    {routes.map((strands,i)=><g key={i} stroke={['#bbd8e1','#e2c9a4','#cfc0d0'][i]}>
      {strands.map((d,j)=><path key={j} d={d} strokeWidth={j===1?.9:.55} opacity={j===1?.43:.24}/>)}
      <path d={strands[1]} className="nacre-signal nacre-track" pathLength="100" strokeDasharray="4 96" strokeDashoffset={-23*i} strokeWidth="1.35"/>
    </g>)}
  </svg>;
}
