import { memo } from 'react';
import type { Priority } from './doctrine';
import { doctrine } from './doctrine';
import { crimson, glassRim } from './drafting';
import { casing, facets, spars } from './hardware';

export const steps = (n: number) => Array.from({ length: n }, (_, i) => i);

export function Materials() {
  return <defs>
    <linearGradient id="cp-pearl" x2="1" y2=".5">
      <stop stopColor="var(--sine-ivory)" />
      <stop offset=".25" stopColor="var(--sine-pearl)" />
      <stop offset=".56" stopColor="var(--sine-platinum)" />
      <stop offset=".78" stopColor="var(--sine-aqua)" />
      <stop offset="1" stopColor="var(--sine-lilac)" />
    </linearGradient>
    <linearGradient id="cp-glass-rim" x2=".9" y2=".35">
      {glassRim.map(([offset, color]) => <stop key={offset} offset={offset} stopColor={color}/>)}
    </linearGradient>
    <linearGradient id="cp-reflection" x1=".12" x2=".92" y2=".4">
      <stop stopColor="#0e080b" stopOpacity=".35"/>
      <stop offset=".39" stopColor="#781329" stopOpacity=".48"/>
      <stop offset=".405" stopColor={crimson} stopOpacity=".55"/>
      <stop offset=".418" stopColor="#661022" stopOpacity=".5"/>
      <stop offset=".46" stopColor="#13090c" stopOpacity=".22"/>
      <stop offset=".67" stopColor="#10090b" stopOpacity=".06"/>
      <stop offset="1" stopColor="#781027" stopOpacity=".65"/>
    </linearGradient>
    <linearGradient id="cp-obsidian" x2=".92" y2=".27">
      <stop stopColor="#272939"/><stop offset=".24" stopColor="#090a10"/>
      <stop offset=".54" stopColor="#030407"/><stop offset=".88" stopColor="#2d3141"/>
      <stop offset="1" stopColor="#0c0e17"/>
    </linearGradient>
    <linearGradient id="cp-plate" x2=".4" y2="1">
      <stop stopColor="var(--sine-pearl)"/><stop offset=".28" stopColor="#9faab8"/>
      <stop offset=".7" stopColor="#525d70"/><stop offset="1" stopColor="#242832"/>
    </linearGradient>
    <linearGradient id="cp-field" x2="0" y2="1">
      <stop stopColor="var(--sine-aqua)" stopOpacity=".04"/><stop offset="1" stopColor="var(--sine-aqua)" stopOpacity=".22"/>
    </linearGradient>
    <radialGradient id="cp-optic" cx=".37" cy=".26" r=".8">
      <stop stopColor="#49606a"/><stop offset=".46" stopColor="#0a101a"/>
      <stop offset=".87" stopColor="#0a0a12"/><stop offset="1" stopColor="#8594ab"/>
    </radialGradient>
    <pattern id="cp-hatch" width="6" height="6" patternUnits="userSpaceOnUse">
      <path d="M0 6 6 0" stroke="currentColor" strokeWidth=".75" opacity=".38"/>
    </pattern>
    <path id="cp-flare" d="M0-13Q1-1 11 0Q1 1 0 13Q-1 1-11 0Q-1-1 0-13Z" fill="currentColor" stroke="none"/>
  </defs>;
}

export const Graduations = memo(function Graduations({ radius, count = 180 }: { radius: number; count?: number }) {
  const marks = steps(count).map(i => {
    const a = i * 2 * Math.PI / count, length = i % 15 === 0 ? 13 : i % 5 === 0 ? 7 : 3;
    const x = Math.cos(a), y = Math.sin(a);
    return `M${radius * x} ${radius * y}l${length * x} ${length * y}`;
  }).join('');
  return <path d={marks} fill="none" stroke="currentColor" strokeWidth="1.2"/>;
});

export function Phase({ priority }: { priority: Priority }) {
  return <g className="cp-phase" stroke="currentColor" fill="none">
    <circle r="86" strokeDasharray={doctrine[priority].pattern} strokeWidth="3" pathLength="360"/>
    <circle r="75" opacity=".65"/>
    {steps(priority === 'GoldenGlass' ? 8 : priority === 'WhiteGlass' ? 6 : 4).map(i =>
      <path key={i} transform={`rotate(${i * (priority === 'GoldenGlass' ? 45 : priority === 'WhiteGlass' ? 60 : 90)})`}
        d="M-4-75 0-81 4-75 0-69Z" fill="currentColor" />)}
    {priority === 'SaintGlass' && <circle r="66" strokeWidth="3"/>}
  </g>;
}

function InstrumentScale({ priority }: { priority: Priority }) {
  return <>
    <g opacity=".42" stroke="currentColor" fill="none">
      <circle r="203" strokeDasharray="2 6"/>
      <circle r="199" opacity=".45"/>
      <Graduations radius={186} />
      <path d="M-435 0H435M0-243V245" strokeDasharray="19 6 1 6"/>
      {steps(4).map(i => <path key={i} transform={`rotate(${i * 90})`} d="M-4-214 0-206 4-214Z" fill="currentColor"/>)}
    </g>
    <g transform="scale(2.08)" opacity=".68"><Phase priority={priority}/></g>
  </>;
}

function Wing() {
  return <g stroke="var(--sine-platinum)" strokeWidth="1.2">
    <path d="M118-34 192-28 244-54 363-9 395 0 363 9 244 54 192 28 118 34Z" fill="url(#cp-obsidian)"/>
    <path d="M152 0 248-47 380 0 248 47Z" fill="url(#cp-plate)"/>
    <path d="M152 0 248-47 218-3 253 21 360 0 248 47Z" fill="url(#cp-pearl)" />
    <path d="M248-47 260-11 380 0 248 47 273 7 218-3Z" fill="#283241"/>
    <path d="M260-11 302-23 282-10 380 0ZM218-3 248-47 246-7Z" fill="var(--sine-pearl)"/>
    <path d="M150-6H202V6H150ZM253 0H391M248-47 253 21M248-47 328 0 248 47" fill="none"/>
    {steps(6).map(i => <rect key={i} x={155 + i * 6} y="-13" width="3" height="26" fill="#222534"/>)}
    <circle cx="244" r="12" fill="#101115"/><circle cx="244" r="5" fill="var(--sine-aqua)"/>
  </g>;
}

export const Watcher = memo(function Watcher({ priority, open }: { priority: Priority; open: boolean }) {
  return <g data-open={open}>
    <g className="cp-instrument">
      <InstrumentScale priority={priority}/>
      <g className="cp-observation" stroke="var(--sine-aqua)" fill="none">
        <path d="M-27 15-144 307Q0 367 144 307L27 15Z" fill="url(#cp-field)" strokeWidth="1.4"/>
        {steps(9).map(i => <path key={i} d={`M0 0L${(i - 4) * 30} 307`} opacity=".25"/>)}
        <ellipse cy="307" rx="144" ry="30" fill="#bdeef01a"/>
        <ellipse cy="307" rx="128" ry="24" strokeDasharray="3 5"/>
        <path d="M-171 307H171M0 266V347"/>
      </g>
    </g>
    <g className="cp-hardware">
      <g data-plane="-42" fill="url(#cp-obsidian)" stroke="var(--sine-platinum)">
        <path d="M-395 0-244-54-192-28H192L244-54 395 0 244 54 192 28H-192L-244 54Z"/>
      </g>
      <g className="cp-spars" stroke="#9296a7" strokeWidth=".85">
        {spars.map((_, i) => <path key={i}/>)}
      </g>
      <g data-plane="-16"><Wing/><g transform="scale(-1 1)"><Wing/></g></g>
      <g data-plane="-54">
        <circle r="151" fill="#0b1017" stroke="url(#cp-pearl)" strokeWidth="4"/>
      </g>
      <g className="cp-barrel" stroke="#080c14" strokeWidth=".85">
        {casing.map((_, i) => <path key={i}/>)}
      </g>
      {[-42, -32, 14].map(z => <g key={z} data-plane={z}>
        <circle r="151" stroke="url(#cp-pearl)" strokeWidth={z === -32 ? 1 : 2} fill="none"/>
      </g>)}
      <g data-plane="24" fill="none" stroke="url(#cp-pearl)">
        <circle r="151" fill="url(#cp-obsidian)" strokeWidth="3"/>
        <circle r="145" strokeDasharray="34 2" strokeWidth="6"/>
        <circle r="136" strokeWidth="2"/>
        {steps(12).map(i => <g key={i} transform={`rotate(${i*30})`}>
          <path d="M-32-130-16-141H16L32-130 22-117H-22Z" fill="url(#cp-plate)"/>
          <path d="M-32-130-16-141 22-117H-22Z" fill="url(#cp-pearl)" fillOpacity=".8"/>
          <circle cy="-131" r="3" fill="var(--bg)"/>
        </g>)}
        <circle r="116" strokeWidth="3"/><circle r="108" fill="url(#cp-optic)"/>
        <g className="cp-iris">
          {steps(12).map(i => <g key={i} transform={`rotate(${i*30})`}>
            <path className="cp-blade" d="M0-108Q39-105 56-92L4 5Q-30-43 0-108Z"
              fill="url(#cp-plate)" strokeWidth=".85"/>
          </g>)}
        </g>
        <g className="cp-pupil">
          <circle r="52" strokeWidth="4"/><circle r="45" stroke="var(--sine-aqua)" strokeDasharray="1 3" strokeWidth="6"/>
          <circle r="36" fill="url(#cp-optic)"/><circle r="21"/>
          <use href="#cp-flare" color="var(--sine-pearl)" transform="scale(1.25)"/>
        </g>
      </g>
    </g>
    <g className="cp-caption">
      <path d="M103-115 209-192H394"/><text x="209" y="-204">WHITE GLASS</text>
      <path d="M-110 91-201 165H-394"/><text x="-394" y="153">{open ? 'LENS OPEN' : 'LENS CLOSED'}</text>
    </g>
  </g>;
});

function Facets() {
  return <g className="cp-facet" stroke="url(#cp-glass-rim)" strokeWidth="1.65" strokeLinejoin="bevel">
    {facets.map(({ finish }, i) => <path key={i} strokeWidth={finish === 'edge' ? 1 : undefined}/>)}
    {facets.map((_, i) => <path key={i} className="cp-sheen" fill="url(#cp-reflection)" stroke="none"/>)}
  </g>;
}

export const Threader = memo(function Threader({ priority, trace }: { priority: Priority; trace: boolean }) {
  return <g data-aligned={trace}>
    <g className="cp-instrument"><InstrumentScale priority={priority}/></g>
    <g className="cp-hardware">
      <Facets/>
      <g transform="rotate(180)"><Facets/></g>
      <g className="cp-match" transform="scale(.29)"><Phase priority={priority}/></g>
      <use href="#cp-flare" color="var(--sine-pearl)" transform="scale(.64)"/>
    </g>
    <g className="cp-caption">
      <path d="M134-114 214-173H389"/><text x="214" y="-185">BLACK GLASS</text>
      <path d="M-100 97-244 141H-389"/><text x="-389" y="129">PRECURSOR</text>
    </g>
  </g>;
});
