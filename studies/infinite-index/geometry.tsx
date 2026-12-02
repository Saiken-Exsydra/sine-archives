import { memo } from 'react';

export type Study = 'fold' | 'leaves' | 'tide';
type Point = [number, number];
const tau = 2 * Math.PI;
const { cos, sin } = Math;

// All three surfaces are planar curves. Shade and overlap suggest depth.
function fold(t: number, v: number): Point {
  const a = tau * t;
  const radius = 150 + 43 * cos(3 * a + .7) + v * (42 + 33 * sin(2 * a + .5));
  const x = radius * cos(a) + 19 * sin(2 * a);
  const y = radius * sin(a) * .7 + (1 - v * v) * 38 * sin(2 * a) + v * 70 * sin(a * 2 + .8);
  return [x * .86 + y * .52, y * .86 - x * .52];
}
function leaves(t: number, v: number): Point {
  const a = tau * t;
  const taper = 1 - .32 * v * v;
  // A diamond-cut leaf lifts at two corners. Stepped gatherings separate the strata.
  const edge = 137 * taper / (Math.abs(cos(a)) + Math.abs(sin(a)) * .9);
  const twist = .48 * v + .15 * sin(v * 3);
  const u = edge * cos(a), w = edge * sin(a);
  const gathering = Math.floor((v + 1) * 3.49);
  return [u * cos(twist) - w * sin(twist) + 38 * sin(2.3 * v),
    109 * v + gathering * 10 + (u * sin(twist) + w * cos(twist)) * .33
    - 26 * cos(a + v) + 17 * sin(2 * a + v) - 30];
}
function tide(t: number, v: number): Point {
  const x = (t - .5) * 680;
  const swell = Math.exp(-((t - .51) ** 2) / .067);
  const phase = t * tau * 1.33 + v * 1.82;
  return [x + 43 * swell * sin(v * 2.3 + t * 6), v * 24 + swell * (100 * sin(phase) + 57 * cos(2 * phase - 1.6)) + .085 * x];
}
function curve(sample: (t: number) => Point, count: number) {
  return Array.from({length: count + 1}, (_, i) => {
    const [x,y] = sample(i / count);
    return (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2);
  }).join('');
}
function randomSource(seed: number) {
  return () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296);
}

export const Sculpture = memo(function Sculpture({ study }: { study: Study }) {
  const surface = { fold, leaves, tide }[study];
  const random = randomSource(1843);
  const filaments = study === 'leaves' ? 79 : 96;
  const longitudinal = Array.from({ length: filaments }, (_, i) => {
    const v = 2 * i / (filaments - 1) - 1;
    const bright = i % 13 === 0;
    return <path key={i} d={curve(t => surface(t,v), 188)} strokeWidth={bright ? .95 : .55}
      opacity={bright ? .98 : .54 + .3 * sin(i * .1)} />;
  });
  const stitchCount = study === 'leaves' ? 0 : 49;
  const stitches = Array.from({length: stitchCount}, (_, i) => {
    const t = i / stitchCount;
    return <path key={i} d={curve(v => surface(t, 2*v-1), 60)} strokeWidth=".5" opacity=".38"/>;
  });
  const dust = Array.from({ length: 6 }, () => '');
  for (let i = 0; i < 900; i++) {
    const [x, y] = surface(random(), random() * 2 - 1);
    const drift = random() ** 2 * (study === 'tide' ? 65 : 48);
    dust[i % dust.length] += 'M' + (x + drift * (random()-.5)).toFixed(1) + ' ' +
      (y + drift * (random()-.5)).toFixed(1) + 'h.1';
  }
  return <svg className="sculpture" viewBox={study === 'tide' ? '-340 -200 680 400' : '-255 -225 510 450'} aria-hidden="true">
    <defs><linearGradient id="thread" x1="0" y1=".85" x2=".92" y2=".22" gradientUnits="objectBoundingBox">
      <stop stopColor="#899ba8"/><stop offset=".21" stopColor="#bddcdd"/><stop offset=".38" stopColor="#e2cbef"/>
      <stop offset=".57" stopColor="#f8f7f4"/><stop offset=".78" stopColor="#e7ceab"/><stop offset="1" stopColor="#aab7c7"/>
    </linearGradient>
    <linearGradient id="dissolve"><stop stopColor="black"/><stop offset=".17" stopColor="white"/>
      <stop offset=".83" stopColor="white"/><stop offset="1" stopColor="black"/></linearGradient>
    <mask id="shore"><rect x="-340" y="-220" width="680" height="440" fill="url(#dissolve)"/></mask></defs>
    <g mask={study === 'tide' ? 'url(#shore)' : undefined}>
      <g fill="none" stroke="url(#thread)">{longitudinal}{stitches}</g>
      <g stroke="#efe5d9" strokeLinecap="round">{dust.map((d,i) =>
        <path key={i} d={d} strokeWidth={.5+i*.19} opacity={.24+i*.08}/>)}</g>
    </g>
  </svg>;
});

export const Field = memo(function Field({study}: {study: Study}) {
  const random = randomSource(781);
  const marks = Array.from({length: 5}, () => '');
  for (let i=0; i<610; i++) {
    const x = random()*1440, y = random()*900;
    marks[i%5] += 'M'+x.toFixed(1)+' '+y.toFixed(1)+(i%17 === 0 ? 'h4m-2 -2v4' : 'h.1');
  }
  return <svg className="field" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g fill="none" stroke="#a8a1af" strokeWidth=".6">{Array.from({length: 17},(_,i) =>
      <path key={i} opacity={i%5 === 0 ? .18 : .07} d={study === 'fold'
        ? `M-120 ${900-i*8}Q${330+i*15} ${470+i*7} 1610 ${210-i*13}`
        : study === 'leaves' ? `M${95+i*35} -80 Q${560-i*20} 410 ${70+i*31} 950`
        : `M-20 ${430+i*10} C390 ${280+i*16} 845 ${780-i*14} 1500 ${455+i*4}`}/>)}</g>
    {marks.map((d,i) => <path key={i} d={d} stroke="#ded8d1" fill="none" strokeLinecap="round"
      strokeWidth={.6+i*.22} opacity={.21+i*.07}/>)}
  </svg>;
});
