import { useId } from 'react';
import { DiagramSvg } from '../apocachynthion/illustrations/AcademyFigure';
import { useLocale } from '../site';

export type Focus = 'rootline' | 'zero' | 'gardener' | 'walking';

const ticks = Array.from({ length: 72 }, (_, i) => (
  <path key={i} transform={`rotate(${i * 5})`} d={i % 6 ? 'M0-116v3' : 'M0-121v10'} />
));

function Frame({ active }: { active: boolean }) {
  return <g fill="none" stroke="currentColor" className="bl-orbit" opacity={active ? 1 : .5}>
    <circle r="108" strokeWidth="1.4" />
    <circle r="119" strokeWidth=".6" />
    <g opacity=".7">{ticks}</g>
    {[0, 90, 180, 270].map(angle =>
      <path key={angle} transform={`rotate(${angle})`} d="M0-126 4-119 0-112 -4-119Z" fill="currentColor"/>)}
  </g>;
}

// The tree stands for the network. The point of light is its common centre.
function Arbor({ zero }: { zero: boolean }) {
  return <g fill="none" stroke="currentColor" strokeLinecap="round">
    {[1, -1].map(side => <g key={side} transform={`scale(${side} 1)`}>
      <path d="M0 81C42 81 88 42 87-3M0 83Q43 84 75 55M0 89Q31 89 55 77" opacity=".45" />
      <path d="M0 0C32-30 5-72 0-93C-3-48 18-32 0 0" fill="currentColor" fillOpacity=".18"/>
      <path d="M3 12C11-8 50-17 44-71C37-45 5-44 3 12Z" fill="currentColor" fillOpacity=".24"/>
      <path d="M6 13C25-17 54-10 78-42C76-1 39 21 6 13Z" fill="currentColor" fillOpacity=".12"/>
      <path d="M10 17Q38 41 79 12C62 55 19 44 10 17Z" fill="currentColor" fillOpacity=".2"/>
      <path d="M0 37C0 6 39-22 40-56M0 38C2 6 58 17 72-27M0 37Q2 11 15 17Q50 42 73 20" />
      <path d="M0 38C-2 60 34 36 56 54M0 47C10 60 30 47 44 66M0 41C8 60 5 64 23 74M14 52Q36 56 33 65M0 33V81" />
      <path d="M0 36Q14 48 36 44M0 46Q18 60 16 69M13-43Q19-66 33-76" opacity=".6"/>
      {[0, 1, 2, 3, 4, 5].map(i => <g key={i} transform={`rotate(${i*12+25}) translate(0 -90)`}>
        <path d="M0 5Q-7-3 0-10Q7-3 0 5" fill="currentColor" fillOpacity=".42" strokeWidth=".7"/>
      </g>)}
      <circle cx="58" cy="54" r="2" fill="currentColor" />
      <circle cx="45" cy="67" r="1.5" fill="currentColor" />
    </g>)}
    <g transform="translate(0 12)" className="bl-orbit" opacity={zero ? 1 : .8}>
      <circle r="18" fill="#14261d" />
      <circle r="14" strokeDasharray="1 3"/>
      <path d="M0-12 4-4 10 0 4 4 0 12 -4 4 -10 0 -4-4Z" fill="#fff5cc" className="bl-glint"/>
      {zero && <>
        <circle r="27" strokeDasharray="2 4" strokeWidth="2" className="bl-glint"/>
        <circle r="33" stroke="#fff3c7"/>
      </>}
    </g>
  </g>;
}

function Tide({ clip }: { clip: string }) {
  return <g clipPath={`url(#${clip})`} fill="none" stroke="currentColor">
    {[32, 45, 66, 84].map(r => <circle key={r} cy="-20" r={r} opacity=".3" strokeDasharray={r === 45 ? '1 4' : undefined}/>)}
    <g transform="translate(0 -20)">
      {Array.from({length: 36}, (_, i) =>
        <path key={i} transform={`rotate(${i * 10})`} d={i % 3 ? 'M0-34V-40' : 'M0-34V-60'} opacity=".48"/>)}
      <circle r="24" fill="currentColor" fillOpacity=".08"/>
      <path d="M0-25Q2-3 16 0Q2 3 0 25Q-2 3-16 0Q-2-3 0-25" fill="#d9f9ef" className="bl-glint"/>
    </g>
    {Array.from({length: 19}, (_, i) => <path key={i} transform={`translate(0 ${14+i*5.2})`}
      d={`M-110 0 Q-82 ${-18+i*2} -55 0 T0 0 T55 0 T110 0 V110H-110Z`}
      fill="#122329" strokeOpacity={.9-i*.032}/>)}
    {Array.from({length: 13}, (_, i) => <path key={i} transform={`translate(0 ${15+i*5.2})`}
      d={`M${-4-i%4*4} 0h${8+i%4*8}`} stroke="#e1f9ea" opacity={1-i*.061}/>)}
  </g>;
}

export function GardenMap({ focus, description }: { focus: Focus; description: string }) {
  const pt = useLocale() === 'pt-br';
  const id = useId();
  const walking = focus === 'walking';
  const gate = walking || focus === 'gardener';
  return <DiagramSvg className="bl-map" viewBox="0 0 600 424"
    label={pt ? 'O Jardim ao lado das Margens' : 'The Garden beside the Shores'} description={description}>
    <defs>
      <radialGradient id={id+'grove'}>
        <stop stopColor="#465739"/><stop offset="1" stopColor="#10221d"/>
      </radialGradient>
      <radialGradient id={id+'sea'}>
        <stop stopColor="#284850"/><stop offset="1" stopColor="#102025"/>
      </radialGradient>
      <clipPath id={id+'tide'}><circle r="107"/></clipPath>
    </defs>
    <g fill="none" stroke="currentColor" opacity=".32">
      {[0, 6, 14, 25].map(y => <path key={y} transform={`translate(0 ${y})`} d="M0 24 Q300 117 600 24"/>)}
      <path d="M0 256H600M300 101V379" strokeDasharray="2 6"/>
    </g>
    <g fill="#e8e1bd">
      {Array.from({length: 76}, (_, i) => <circle key={i} cx={10+(i*173)%580} cy={73+(i*i*13)%296}
        r={i%5 ? .7 : 1.4} opacity={.18+i%7*.08}/>)}
    </g>
    <text x="300" y="28">{pt ? 'Portador em Terra' : 'Bearer on Terra'}</text>
    <g transform="translate(300 71)" stroke="currentColor" fill="#141f1b">
      <circle r="25" strokeDasharray="1 4"/>
      <circle r="20"/>
      <path d="M0-13Q15 0 0 13Q-15 0 0-13" fill="#d4c383" className="bl-glint"/>
      <path d="M0-6V6" stroke="#40391f"/>
    </g>
    <path d="M300 96C300 158 160 84 160 130" fill="none" stroke="currentColor" strokeDasharray="1 7"
      className={focus === 'rootline' ? 'bl-glint' : undefined}
      opacity={focus === 'rootline' ? 1 : .65} strokeWidth="3" strokeLinecap="round"/>
    {focus === 'rootline' && <text className="bl-bond" x="371" y="133">Rootline</text>}
    <g transform="translate(160 256)">
      <circle r="108" fill={`url(#${id}grove)`}/>
      <Frame active={!walking}/>
      <Arbor zero={focus === 'zero'}/>
    </g>
    <g transform="translate(440 256)" color="#90c3cb">
      <circle r="108" fill={`url(#${id}sea)`}/>
      <Frame active={gate}/>
      <Tide clip={id+'tide'}/>
    </g>
    <g transform="translate(300 256)" stroke="currentColor" fill="none">
      <path d="M0-41 13 0 0 41 -13 0Z" opacity={gate ? 1 : .4}/>
      {walking
        ? <path d="M49 0H-49l11 -7m-11 7 11 7" stroke="#fff8d1" strokeWidth="3" className="bl-glint"/>
        : <path d="M0-11 6 0 0 11 -6 0Z" fill={gate ? '#f4e1a1' : '#15231d'}/>}
    </g>
    {gate && <>
      <text className="bl-bond" x="300" y="149">{walking ? (pt ? 'Entrada' : 'Admission') : (pt ? 'O Jardineiro' : 'The Gardener')}</text>
      <path d="M300 163V213" stroke="currentColor" strokeDasharray="3 4"/>
    </>}
    {focus === 'zero' && <>
      <path d="M185 244L299 163" stroke="#fff6ce" strokeWidth="1.8"/>
      <text className="bl-bond" x="300" y="149">Flower Zero</text>
    </>}
    <text x="160" y="412">{pt ? 'O Jardim' : 'The Garden'}</text>
    <text x="440" y="412">{pt ? 'As Margens' : 'The Shores'}</text>
  </DiagramSvg>;
}
