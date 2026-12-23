import { SiNECircularEmblem } from '../../../src/chrome/SiNECircularEmblem';
import { BranchEmblem } from '../../../src/sine/BranchEmblem';
import { BRANCHES, type BranchEntry } from '../../../src/sine/copy';
import type { Variant } from './score';

const numerals = ['I','II','III','IV','V','VI'];

// The optical scale is engraved on two separate rings. Opposite rotations
// align the four cardinal marks as the selected seal comes into focus.
function ticks(n: number, r: number, major: number, minor: number) {
  const point = (v: number, a: number) => (v * Math.cos(a)).toFixed(2) + ' ' + (v * Math.sin(a)).toFixed(2);
  return Array.from({length:n}, (_,i) => {
    const a = i * Math.PI * 2 / n;
    const length = i % 15 === 0 ? major : i % 5 === 0 ? minor * 2.5 : minor;
    return 'M' + point(r,a) + 'L' + point(r - length,a);
  }).join('');
}
const outer = ticks(360, 452, 31, 6);
const inner = ticks(180, 386, 18, 4);
function Diaphragm() {
  return <svg className="iris" viewBox="-500 -500 1000 1000" fill="none" stroke="currentColor">
    <defs>
      <linearGradient id="iris-pearl" x1="0" y1=".2" x2="1" y2=".8">
        <stop stopColor="var(--sine-ivory)"/><stop offset=".42" stopColor="var(--sine-pearl)" stopOpacity=".25"/>
        <stop offset=".7" stopColor="var(--sine-aqua)"/><stop offset="1" stopColor="var(--sine-lilac)"/>
      </linearGradient>
      <path id="lozenge" d="M0 -465 L7 -455 0 -445 -7 -455Z" />
      <path id="arc" d="M-141 -435 A457 457 0 0 1 141 -435"/>
      <linearGradient id="iris-blade" x2=".36" y2="1">
        <stop stopColor="var(--sine-aqua)" stopOpacity=".21"/><stop offset="1" stopColor="var(--sine-lilac)" stopOpacity="0"/>
      </linearGradient>
    </defs>
    <g className="iris-outer" stroke="url(#iris-pearl)">
      <circle r="457" opacity=".64"/><circle r="480" opacity=".32"/>
      <path d={outer} strokeWidth="1.3"/>
      {Array.from({length:4}, (_,i) => <g key={i} transform={`rotate(${90*i})`}>
        <use href="#arc" stroke="var(--tint)" strokeWidth="2.4"/>
        <use href="#lozenge" fill="var(--sine-pearl)" stroke="none"/>
        <path d="M0 -493V-474 M0 -431V-417" stroke="var(--sine-pearl)"/>
      </g>)}
    </g>
    <g className="iris-inner">
      <circle r="396" strokeDasharray="1 5"/><circle r="363" stroke="url(#iris-pearl)" strokeWidth="1.5"/>
      <path d={inner} opacity=".59"/>
      {Array.from({length:12}, (_,i) => <path key={i} transform={`rotate(${30*i})`}
        fill="url(#iris-blade)" stroke="var(--tint)" strokeOpacity=".32"
        d="M0 -363 A363 363 0 0 1 181.5 -314.4 Q-64 -348 -256 -182 Q-177 -332 0 -363Z"/>)}
    </g>
  </svg>;
}

function Plate({ branch, slot }: { branch?: BranchEntry; slot: number }) {
  const index = branch ? BRANCHES.indexOf(branch) : -1;
  return <div className={'leaf ' + (slot ? 'wing' : 'lead')} data-slot={slot} data-identity={branch?.id ?? 'sine'}>
    <div className="vitrine-glass">
      <span className="vitrine-rim"/>
      <span className="vitrine-etch"/>
      <span className="wash"/>
      <div className="label">
        <small>{index < 0 ? 'IY 1026' : numerals[index]}</small>
        <span>{branch?.name ?? 'SiNE'}</span>
      </div>
      <span className="vitrine-shine"/>
    </div>
    <div className="seal">
      {branch ? <BranchEmblem branch={branch.id}/> : <SiNECircularEmblem mode="seal" decorative/>}
    </div>
    <i className="spine"/>
  </div>;
}

export function Glasswork({ branch, variant }: { branch: BranchEntry; variant: Variant }) {
  const index = BRANCHES.indexOf(branch);
  return <div className="crossing" aria-hidden="true">
    <div className="halo"/>
    {variant === 'six-leaves'
      ? [-3,3,-2,2,-1,1].map(slot =>
        <Plate key={slot} slot={slot} branch={BRANCHES[(index + slot + 7) % 7]}/>)
      : <div className="echoes">{[3,2,1].map(i => <span key={i} className="vitrine-sheet"/>)}</div>}
    <Plate slot={0} branch={branch}/>
    {variant === 'aperture' && <Diaphragm/>}
    <div className="glint"><i/><i/></div>
  </div>;
}
