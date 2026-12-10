import { memo, useId } from 'react';
import { imageProps } from '../images/publication';

type Point = [number, number];
const { sin, cos, sqrt, PI } = Math;
const tau = 2 * PI;
function rng(seed: number) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}
function seq(count: number, fn: (i: number) => string) {
  return Array.from({ length: count }, (_, i) => fn(i)).join('');
}
function xy(x: number, y: number) { return x.toFixed(2) + ' ' + y.toFixed(2); }
function trace(count: number, fn: (t: number) => Point) {
  return seq(count + 1, i => (i ? 'L' : 'M') + xy(...fn(i / count)));
}
// Planar latitude curves folded across a circular aperture.
function lace(i: number, t: number, inner: boolean): Point {
  const a = t * tau, v = (i + .5) / 119, k = inner ? .62 : 1;
  const u = 2 * v - 1;
  const phase = a + 1.48 * u + .34 * sin(3 * a + .8 * u);
  const x = k * (138 * cos(phase) * sqrt(1 - u * u));
  const y = k * (134 * u + 35 * sin(a * 2 + .8 * u) * (1 - u * u));
  return [x * .93 - y * .36, x * .36 + y * .93];
}

export const NacreWeave = memo(function NacreWeave({ inner }: { inner: boolean }) {
  const count = inner ? 47 : 119;
  return <svg viewBox="-138 -138 276 276" aria-hidden="true" fill="none">
    {!inner && <defs><linearGradient id="nacre-thread" x1=".05" y1=".14" x2=".85" y2=".92">
      <stop stopColor="#f4ede0"/><stop offset=".24" stopColor="#b7c8cf"/><stop offset=".47" stopColor="#887b94"/>
      <stop offset=".66" stopColor="#f8eedc"/><stop offset=".91" stopColor="#bbd5d8"/><stop offset="1" stopColor="#746d7c"/>
    </linearGradient></defs>}
    <g transform={inner ? 'rotate(-64)' : undefined}>{Array.from({ length: count }, (_, i) =>
      <path key={i} d={trace(inner ? 110 : 140, t => lace(inner ? i * 2.4 : i, t, inner))}
        stroke={inner ? '#e6d6c4' : 'url(#nacre-thread)'} strokeWidth={inner ? .46 : i % 11 === 0 ? 1 : .48}
        opacity={inner ? .54 : .46 + .27 * cos(i * .12)}/>)}</g>
  </svg>;
});

export function AcademyEmblem({ active, shared }: { active: boolean; shared?: boolean }) {
  const mask = useId();
  const { src } = imageProps('apocachynthion-emblem', '140px', '');
  return <span className="phenomenon academy-emblem" aria-hidden="true">{active &&
    <svg data-passage-emblem={shared ? 'redactory' : undefined} viewBox="0 0 1024 1024">
    <defs><mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
      <g transform="translate(-110 25)" fill="white">
        <use href={src + '#writing-instrument'}/>
        <use href={src + '#open-book'}/>
        <use className="academy-crescent" href={src + '#crescent'}/>
      </g>
    </mask></defs>
    <image onLoad={event => event.currentTarget.ownerSVGElement?.setAttribute('data-passage-ready', '')} href={src} width="1024" height="1024" mask={`url(#${mask})`}/>
  </svg>}</span>;
}

export function BloomEmblem({ active, shared }: { active: boolean; shared?: boolean }) {
  const mask = useId();
  const { src } = imageProps('bloom-emblem', '140px', '');
  return <span className="phenomenon bloom-emblem" aria-hidden="true">{active &&
    <svg data-passage-emblem={shared ? 'bloom' : undefined} viewBox="0 0 1024 1024">
    <defs><mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
      <g fill="white">
        <use href={src + '#bloom-blossom-ivory'}/>
        <use href={src + '#bloom-rootline'}/>
        <use className="bloom-pollen-reveal" href={src + '#bloom-blossom-gold'}/>
      </g>
    </mask></defs>
    <image onLoad={event => event.currentTarget.ownerSVGElement?.setAttribute('data-passage-ready', '')} href={src} width="1024" height="1024" mask={`url(#${mask})`}/>
    <use className="bloom-pollen-vivid" href={src + '#bloom-blossom-gold'}/>
  </svg>}</span>;
}

export const Phenomenon = memo(function Phenomenon({ kind }: { kind: number }) {
  const rand = rng(590 + kind);
  const glints: string[] = [];
  const paths: string[] = [];
  if (kind === 0) {
    // A fan of candidate paths repeatedly resolves against three sharp registration points.
    for (let i = 0; i < 46; i++) {
      const v = i / 45, x = 44 * v - 22;
      paths.push('M' + xy(-108, 20 + 19 * sin(v * 4)) + 'Q' + xy(-60, 29 - v * 64) + ' ' + xy(-27 + x * .4, -14 - v * 13) + 'L' + xy(6 + x * .42, -48 + v * 49) + 'L' + xy(47 + x * .4, 8 - v * 13) + 'L' + xy(9 + x * .24, 36 - v * 11) + 'L' + xy(-27 + x * .4, -14 - v * 13));
    }
    for (let i = 0; i < 36; i++) glints.push('M' + xy(rand() * 100 - 65, rand() * 70 - 37) + 'h1.4');
  } else if (kind === 1) {
    // Two distinct engraved bodies share a lens.
    for (let i = 0; i < 45; i++) {
      const v = i / 44;
      for (const side of [-1, 1]) paths.push(trace(84, t => {
        const a = t * tau, r = side === 1 ? 41 : 30;
        const x = side * 21 + r * cos(a), y = r * sin(a) * (v * .89 + .1);
        return [x * cos(.65) - side * y * sin(.65), side * x * sin(.65) + y * cos(.65) - 10];
      }));
    }
    for (let i = 0; i < 85; i++) glints.push('M' + xy((rand() - .5) * 19, (rand() - .5) * 33) + 'h.01');
  } else {
    // One inherited contour recurs at three scales along a single fine rootline.
    for (const [cx, cy, s] of [[-8, -9, 1], [32, 4, .42]]) {
      for (let petal = 0; petal < 9; petal++) {
        const angle = petal * tau / 9 + .3;
        for (let vein = 0; vein < 12; vein++) {
          const v = vein / 11;
          paths.push(trace(48, t => {
            const length = (31 + 9 * cos(2 * angle)) * t;
            const breadth = sin(PI * t) ** .76 * (15 * (2 * v - 1) + 11 * t);
            return [cx + s * (length * cos(angle) - breadth * sin(angle)),
              cy + s * .76 * (length * sin(angle) + breadth * cos(angle)) - s * 6 * sin(PI * t)];
          }));
        }
      }
    }
    paths.push('M-10 0Q-26 23 4 30T43 46', 'M3 30Q24 26 32 4');
    for (let i = 0; i < 33; i++) {
      const t = i / 32, side = i % 2 === 0 ? 1 : -1;
      const x = -12 + 52 * t, y = 17 + 24 * t + 4 * sin(t * 9);
      paths.push('M' + xy(x, y) + 'q' + xy(5 * side, 5) + ' ' + xy(17 * side, 5 + 12 * t) + 'l' + xy(7 * side, 3));
    }
  }
  return <svg viewBox="-112 -58 224 116" className={'phenomenon p' + kind} aria-hidden="true" fill="none">
    {paths.map((d, i) => <path key={i} d={d}
      stroke="currentColor" strokeWidth={i % 11 === 0 ? 1.05 : .52} opacity={i % 11 === 0 ? .91 : .55}/>)}
    <path d={glints.join('')} stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
    <g className="attention-plate">
      {kind === 0 && <g stroke="#f8f7f4"><path d="M-100 24 Q-62 20 -27 -22L7 -44 48 1 10 31-27 -22" strokeWidth="1.55"/>
        {[[7, -44], [48, 1], [10, 31], [-27, -22]].map(([x, y]) => <rect key={x} x={x - 2} y={y - 2} width="4" height="4" fill="#f8f7f4"/>)}</g>}
      {kind === 1 && <g transform="translate(0 2)" stroke="#f7e5c8">{Array.from({ length: 21 }, (_, i) =>
        <path key={i} d={trace(55, t => [7 * sin(t * tau * 3 + i * .22) * sin(PI * t), -17 + t * 34])} strokeWidth=".65"/>)}</g>}
      {kind === 2 && <g stroke="#f5e9d0"><path d="M-8 -9 Q-25 17 3 30 Q24 26 32 4" strokeWidth="1.25"/>
        <g transform="translate(32 4)">{Array.from({ length: 11 }, (_, i) => <path key={i} strokeWidth=".7" d={trace(96, t => {
          const a = t * tau, r = 4 + (8 + i * .6) * (.5 + .5 * cos(9 * a)) ** 1.1; return [r * cos(a), .8 * r * sin(a)];
        })}/>)}</g></g>}
    </g>
  </svg>;
});
