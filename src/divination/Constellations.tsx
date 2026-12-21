import { constellationCopy } from './constellationCopy';
import { useLocale } from '../site';
import { useRef, useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { AcademyFigure, DiagramSvg } from '../apocachynthion/illustrations/AcademyFigure';
import { Nexus } from './Figures';

const points = [[-23,1],[-18,-7],[-12,8],[-9,-2],[-3,-9],[2,4],[6,-4],[14,7],[17,-6],[24,1]];

function Star({ tier, dark = false }: { tier: number; dark?: boolean }) {
  if (tier === 1) return <Nexus abyssal={dark} />;
  if (tier === 5) return <g stroke="currentColor" strokeWidth=".75">
    {points.map(([x,y],i) => <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.65 : 1}
      fill={dark ? 'none' : 'var(--dv-light)'} opacity={i % 2 ? .55 : 1} />)}
  </g>;
  return <g stroke="currentColor" fill={dark ? 'var(--dv-field)' : 'var(--dv-light)'}>
    {tier === 2 && <>
      <circle r="21" fill="none" strokeDasharray="1 4" />
      <circle r="16" fill="var(--dv-field)"/>
    </>}
    {tier === 3 && <circle r="13" fill="none" />}
    <g transform={`scale(${tier === 2 ? 1 : tier === 3 ? .67 : .42})`}>
      {dark ? <>
        <path d="M0-22 6-9 19-11 11 0 19 11 6 9 0 22 -6 9 -19 11 -11 0 -19-11 -6-9Z" fill="var(--dv-deep)" />
        <circle r="10" stroke="var(--dv-light)" strokeWidth="2" />
      </> : <>
        <path d="M0-24 5-8 19-11 9 0 19 11 5 8 0 24 -5 8 -19 11 -9 0 -19-11 -5-8Z" />
        <path d="M0-14 6 0 0 14 -6 0Z" fill="var(--dv-ivory)" stroke="none" />
      </>}
    </g>
  </g>;
}

function SymbolPair({ tier }: { tier: number }) {
  return <svg viewBox="-145 -52 290 104" aria-hidden="true" fill="none" stroke="currentColor">
    {tier === 0 ? <>
      {[15, 25, 37, 42].map(r => <circle key={r} r={r} strokeDasharray={r===37 ? '1 3' : undefined}/>)}
      <circle r="6" fill="var(--dv-ivory)" />
    </> : [-1,1].map(s => <g key={s} transform={`translate(${s*70} 0)`}>
      <circle r="47" strokeOpacity=".35" />
      <circle r="43" strokeDasharray="1 4" strokeOpacity=".7" />
      <g transform={`scale(${tier === 4 ? 2.4 : tier === 3 ? 1.9 : 1.18})`}><Star tier={tier} dark={s>0}/></g>
    </g>)}
    <path d="M-140 0H-123M123 0H140" />
  </svg>;
}

// Nodes occupy 36% and 64% of each row. Only connective lines stretch.
// Small offshoots show families of descent, not a fixed population per tier.
function Branches() {
  const text = constellationCopy[useLocale()];
  return <DiagramSvg className="dv-branches" viewBox="0 0 500 400" preserveAspectRatio="none"
    label={text.branches}
    description={text.branchesDescription}>
    {[-1,1].map(s => <g key={s} transform={`translate(${250+s*70} 50) scale(${s*.68} 1)`}
      stroke="currentColor" strokeWidth=".85" fill="none">
      <path d="M0-50V300" />
      <path d="M0 0 43 78 24 136 46 190 31 263M0 0 -37 94 -27 167 -43 239 -22 307M0 100 24 136 0 200 -43 239" opacity=".65" />
      <path d="M43 78 0 100 -27 167 0 200 31 263 0 300M-37 94 -8 56M46 190 0 200 -27 282M24 136 37 157" opacity=".46" strokeDasharray="2 4" />
      <path d="M0 4Q85 129 0 300Q-84 129 0 4M-43 140Q0 175 43 140" opacity=".27"/>
      {[[43,78,4], [24,136,2.7], [46,190,2.7], [31,263,2], [-37,94,4], [-27,167,2.7], [-43,239,2], [-22,307,1.7],[-27,282,1.7],[37,157,1.7]].map(([x,y,r]) =>
        <path key={y} transform={`translate(${x} ${y}) scale(${r})`} d="M0-1.55 1 0 0 1.55 -1 0Z"
          fill={s > 0 ? 'var(--dv-field)' : 'var(--dv-light)'} strokeWidth=".42" />)}
    </g>)}
  </DiagramSvg>;
}

function Atlas() {
  const text = constellationCopy[useLocale()];
  const [selected, setSelected] = useState(1);
  const detail = useRef<HTMLDivElement>(null);
  function select(event: MouseEvent<HTMLButtonElement>, index: number) {
    // Reveal the updated reading, keeping the keyboard target in sight even in landscape.
    flushSync(() => setSelected(index));
    detail.current?.scrollIntoView({ block: 'nearest' });
    if (event.currentTarget.matches(':focus-visible')) event.currentTarget.scrollIntoView({ block: 'nearest' });
  }
  const tier = text.tiers[selected];
  return <AcademyFigure className="dv-atlas" title={text.chart} indicator={<small>Fig. 03</small>}
    caption={text.chartDescription}>
    <div className="dv-study">
      <div className="dv-chart" role="group" aria-label={text.inspect}>
        <button className="dv-root" aria-controls="dv-tier-reading" aria-pressed={selected === 0} onClick={event => select(event, 0)}>
          <small>{text.level} 0 &nbsp; / &nbsp; {text.tiers[0].name}</small>{text.sovereign}
        </button>
        <svg className="dv-split" viewBox="0 0 500 44" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="currentColor">
          <path d="M250 4C250 25 180 11 180 44M250 4C250 25 320 11 320 44M250 4Q180 4 160 40M250 4Q320 4 340 40" />
          <path d="M250 1 255 6 250 11 245 6Z" fill="var(--dv-ivory)" />
        </svg>
        <div className="dv-lines"><span>{text.seraphic}</span><span>{text.abyssal}</span></div>
        <div className="dv-tree">
          <Branches />
          {text.tiers.map(({ radiant, abyssal, name }, i) => radiant && <button key={name} className="dv-tier"
            aria-controls="dv-tier-reading" aria-pressed={selected === i} onClick={event => select(event, i)}>
            <span>{radiant}</span>
            <svg viewBox="-36 -36 72 72" aria-hidden="true"><Star tier={i} /></svg>
            <small>{text.level} <span>{i}</span></small>
            <svg viewBox="-36 -36 72 72" aria-hidden="true"><Star tier={i} dark /></svg>
            <span>{abyssal}</span>
          </button>)}
        </div>
        <div className="dv-boundary">{text.boundary}</div>
        <button className="dv-floor" aria-controls="dv-tier-reading" aria-pressed={selected === 5} onClick={event => select(event, 5)}>
          <svg viewBox="-30 -14 60 28" aria-hidden="true"><Star tier={5} /></svg>
          <span>{text.tiers[5].name}<small>{text.residue}</small></span>
          <svg viewBox="-30 -14 60 28" aria-hidden="true"><Star tier={5} dark /></svg>
        </button>
      </div>
      <div ref={detail} id="dv-tier-reading" className="dv-detail" aria-live="polite" aria-atomic="true">
        <small>{selected === 5 ? text.below : text.level + ' ' + selected}</small>
        <h3>{tier.name}</h3>
        <SymbolPair tier={selected} />
        <p>{tier.text}</p>
      </div>
    </div>
  </AcademyFigure>;
}

function Descent({ dark = false }: { dark?: boolean }) {
  const text = constellationCopy[useLocale()];
  return <DiagramSvg viewBox="0 0 400 128" label={dark ? text.predation : text.order}
    description={dark ? text.predationDetails : text.orderDetails}>
    <g transform="translate(200 64)" stroke="currentColor" fill="none">
      <circle r="41" strokeDasharray="1 4"/>
      <circle r="46" opacity=".44" />
      {[-1,1].map(s => <g key={s} transform={`scale(${s} 1)`}>
        {dark ? <>
          <path d="M176-37 119 12 72-14 38 0M171 36 119 12M124-36 72-14" />
          <path d="M44-10 36 1 48 2M140-14 130 3 148 1" fill="currentColor" />
          <g transform="translate(119 12) scale(.55)"><Star tier={2} dark /></g>
          <g transform="translate(72 -14) scale(.5)"><Star tier={3} dark /></g>
          <g transform="translate(171 36) scale(.5)"><Star tier={4} dark /></g>
        </> : <>
          {[-1,1].map(y => <g key={y} transform={`scale(1 ${y})`}>
            <path d="M174 0Q113-88 36-12M133-7Q82-35 36-12" />
            <g transform="translate(114 -42) scale(.48)"><Star tier={3} /></g>
          </g>)}
          <path d="M181 0H36M48-5 36 0 48 5" />
          <g transform="translate(155 0) scale(.63)"><Star tier={2} /></g>
          <g transform="translate(83 0) scale(.65)"><Star tier={4} /></g>
        </>}
      </g>)}
      <Nexus abyssal={dark} />
    </g>
  </DiagramSvg>;
}

export function Constellations() {
  const text = constellationCopy[useLocale()];
  return <section className="dv-chapter" data-chapter="constellations" aria-labelledby="dv-constellations">
    <div className="dv-heading">
      <div><small>{text.descent}</small>
        <h2 tabIndex={-1} id="dv-constellations">{text.title}</h2>
      </div>
      <p>{text.introduction}</p>
    </div>
    <Atlas />
    <div className="dv-columns dv-notes">
      <div>
        <h3>{text.double}</h3>
        <p>{text.scale}</p>
        <p>{text.fallen}</p>
      </div>
      <div>
        <h3>{text.choose}</h3>
        <p>{text.trace}</p>
        <p>{text.saturation}</p>
      </div>
    </div>
    <div className="dv-columns dv-lineages">
      <div>
        <small>{text.nexus}</small>
        <h3>Seraphim</h3>
        <Descent />
        <p>{text.radiantFamily}</p>
        <h4>{text.angelic}</h4>
        <p>{text.mercy}</p>
      </div>
      <div>
        <small>{text.maw}</small>
        <h3>Abyssarchs</h3>
        <Descent dark />
        <p>{text.abyssalFamily}</p>
        <h4>{text.demonic}</h4>
        <p>{text.hunger}</p>
      </div>
    </div>
    <div className="dv-firmament">
      <div>
        <small>{text.firmament}</small>
        <h3>{text.silence}</h3>
        <p>{text.missing}</p>
        <p>{text.names}</p>
      </div>
      <div className="dv-count" aria-hidden="true">
        <svg viewBox="0 0 328 44" fill="none" stroke="currentColor">
          {Array.from({ length: 10 }, (_, i) => <g key={i} transform={`translate(${16+i*33} 22)`}>
            <circle r="14" strokeOpacity=".28" />
            <circle r="8" fill={i < 7 ? 'var(--dv-light)' : 'none'} />
          </g>)}
        </svg>
        <small>{text.contact}</small><small>{text.absent}</small>
      </div>
    </div>
  </section>;
}
