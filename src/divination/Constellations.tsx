import { useRef, useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { AcademyFigure, DiagramSvg } from '../apocachynthion/illustrations/AcademyFigure';
import { Nexus } from './Figures';

const tiers = [
  {
    name: 'Parent identity',
    text: 'Both lines begin with the Sovereign. The Abyssal Inverse is an expression of that same identity. A demon shares this ancestry with an angel without ever having been one.',
  },
  {
    name: 'Progenitors',
    radiant: 'Seraphim', abyssal: 'Abyssarchs',
    text: 'A Seraphim is the Cynosure, or Nexus Star, of many Seraphic Constellations. An Abyssarch is the Black Nexus, or Maw-Star, of many Abyssal Constellations. Each line has ten progenitors.',
  },
  {
    name: 'Full celestial persons',
    radiant: 'Cardinal Stars', abyssal: 'Black Stars',
    text: 'A Cardinal Star is a full angel. A Black Star is a full demon. Each has a will of their own and can disagree with the very being they descend from.',
  },
  {
    name: 'Greater Lesser Fragments',
    radiant: 'Stellates', abyssal: 'Cinders',
    text: 'A Stellate descends from a Cardinal Star, a Cinder from a Black Star. Each carries a narrower part of the family domain. Each can still choose a vessel and make a Covenant.',
  },
  {
    name: 'Minor Lesser Fragments',
    radiant: 'Sparks', abyssal: 'Ashes',
    text: 'A Spark or an Ash is the smallest fragment that can answer you. Even here, a vessel asking for more can be refused. This is the last tier with an independent will.',
  },
  {
    name: 'Vestiges',
    text: 'Radiant and abyssal Vestiges are residue. Without a recursive singularity, there is no independent will to choose a vessel, sustain Communion or make a Covenant. A trace can still change a person or a place passively.',
  },
];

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
  return <DiagramSvg className="dv-branches" viewBox="0 0 500 400" preserveAspectRatio="none"
    label="Seraphic and Abyssal lines of descent"
    description="From a Seraphim descend Cardinal Stars, Stellates and Sparks. From an Abyssarch descend Black Stars, Cinders and Ashes. Both lines end at the sentience boundary.">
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
  const [selected, setSelected] = useState(1);
  const detail = useRef<HTMLDivElement>(null);
  function select(event: MouseEvent<HTMLButtonElement>, index: number) {
    // Reveal the updated reading, keeping the keyboard target in sight even in landscape.
    flushSync(() => setSelected(index));
    detail.current?.scrollIntoView({ block: 'nearest' });
    if (event.currentTarget.matches(':focus-visible')) event.currentTarget.scrollIntoView({ block: 'nearest' });
  }
  const tier = tiers[selected];
  return <AcademyFigure className="dv-atlas" title="Ordered Fragment Constellations" indicator={<small>Fig. 03</small>}
    caption="At each step down, the domain narrows and coherence density falls. The branches trace a few examples. The number of descendants varies by family.">
    <div className="dv-study">
      <div className="dv-chart" role="group" aria-label="Inspect a tier">
        <button className="dv-root" aria-controls="dv-tier-reading" aria-pressed={selected === 0} onClick={event => select(event, 0)}>
          <small>Tier 0 &nbsp; / &nbsp; Parent identity</small>The Sovereign
        </button>
        <svg className="dv-split" viewBox="0 0 500 44" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="currentColor">
          <path d="M250 4C250 25 180 11 180 44M250 4C250 25 320 11 320 44M250 4Q180 4 160 40M250 4Q320 4 340 40" />
          <path d="M250 1 255 6 250 11 245 6Z" fill="var(--dv-ivory)" />
        </svg>
        <div className="dv-lines"><span>Seraphic Constellations</span><span>Abyssal Constellations</span></div>
        <div className="dv-tree">
          <Branches />
          {tiers.map(({ radiant, abyssal, name }, i) => radiant && <button key={name} className="dv-tier"
            aria-controls="dv-tier-reading" aria-pressed={selected === i} onClick={event => select(event, i)}>
            <span>{radiant}</span>
            <svg viewBox="-36 -36 72 72" aria-hidden="true"><Star tier={i} /></svg>
            <small>Tier <span>{i}</span></small>
            <svg viewBox="-36 -36 72 72" aria-hidden="true"><Star tier={i} dark /></svg>
            <span>{abyssal}</span>
          </button>)}
        </div>
        <div className="dv-boundary">Sentience boundary</div>
        <button className="dv-floor" aria-controls="dv-tier-reading" aria-pressed={selected === 5} onClick={event => select(event, 5)}>
          <svg viewBox="-30 -14 60 28" aria-hidden="true"><Star tier={5} /></svg>
          <span>Vestiges<small>Non-sentient residue</small></span>
          <svg viewBox="-30 -14 60 28" aria-hidden="true"><Star tier={5} dark /></svg>
        </button>
      </div>
      <div ref={detail} id="dv-tier-reading" className="dv-detail" aria-live="polite" aria-atomic="true">
        <small>{selected === 5 ? 'Below the boundary' : 'Tier ' + selected}</small>
        <h3>{tier.name}</h3>
        <SymbolPair tier={selected} />
        <p>{tier.text}</p>
      </div>
    </div>
  </AcademyFigure>;
}

function Descent({ dark = false }: { dark?: boolean }) {
  return <DiagramSvg viewBox="0 0 400 128" label={dark ? 'Predatory consolidation' : 'Ordered reintegration'}
    description={dark ? 'Larger fragments draw smaller ones into the Maw-Star.' : 'Separate fragments return in an ordered arc toward the Nexus Star.'}>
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
  return <section className="dv-chapter" data-chapter="constellations" aria-labelledby="dv-constellations">
    <div className="dv-heading">
      <div><small>02 &nbsp; / &nbsp; Celestial descent</small>
        <h2 tabIndex={-1} id="dv-constellations">Constellations</h2>
      </div>
      <p>Angels descend from <strong>the Sovereign</strong>. Demons descend from that same Sovereign’s <strong>Abyssal Inverse</strong>. Both lines branch into families of fragments. Select a tier to compare their descendants.</p>
    </div>
    <Atlas />
    <div className="dv-columns dv-notes">
      <div>
        <h3>Does every angel have a double?</h3>
        <p>No. A tier measures the scale of fragmentation. It tells you nothing about a matching soul on the other side. The two lines share one parent, and there is no second, rival god.</p>
        <p><strong>Fallen Angels</strong> are a rare historical exception. Demons have their own line of descent.</p>
      </div>
      <div>
        <h3>Can a trace choose you?</h3>
        <p>Even a Spark or an Ash has a will. Below that boundary, a <strong>Vestige</strong> has no self, or recursive singularity, to answer you. It cannot choose a vessel or make a Covenant.</p>
        <p>Radiant or abyssal residue can still passively change a place or a person. Rare cases of feral-cycle (werewolf) or ghoul saturation can begin this way.</p>
      </div>
    </div>
    <div className="dv-columns dv-lineages">
      <div>
        <small>10 &nbsp; / &nbsp; Cynosure · Nexus Star</small>
        <h3>Seraphim</h3>
        <Descent />
        <p>The ten Seraphim form the <strong>Tenfold Firmament</strong>. Each anchors many Seraphic Constellations. Their fragments tend toward <strong>ordered reintegration</strong>. One may willingly give up its strength to another.</p>
        <h4>Angelic saturation</h4>
        <p>In a vessel, <strong>coherent integration</strong> can feel like calm certainty. A person given wholly to mercy might lose the ability to restrain someone who is hurting others. What looks like holiness can cost a person their balance.</p>
      </div>
      <div>
        <small>10 &nbsp; / &nbsp; Black Nexus · Maw-Star</small>
        <h3>Abyssarchs</h3>
        <Descent dark />
        <p>Each of the ten Abyssarchs anchors many Abyssal Constellations. Their fragments tend toward <strong>predatory consolidation</strong>. A stronger fragment may hunt and absorb a weaker one.</p>
        <h4>Demonic saturation</h4>
        <p>In a vessel, <strong>aggressive integration</strong> can make hunger feel like a command. Repeated contact can reshape the body. Someone you barely recognize may still be able to resist, choose and remain themselves.</p>
      </div>
    </div>
    <div className="dv-firmament">
      <div>
        <small>The Tenfold Firmament</small>
        <h3>Seven answers, three silences</h3>
        <p>The Church can still reach seven Seraphim. Their living vessels are the <strong>Seven Answers</strong>. The other three Seraphim form the <strong>Missing Firmament</strong>. Silence alone gives no reason to call them fallen or evil.</p>
        <p>Two names appear in the record. <strong>Aequoriel</strong> is the Seraphim of Just Measure. <strong>Auctoriel</strong> is the Seraphim of Dominion.</p>
      </div>
      <div className="dv-count" aria-hidden="true">
        <svg viewBox="0 0 328 44" fill="none" stroke="currentColor">
          {Array.from({ length: 10 }, (_, i) => <g key={i} transform={`translate(${16+i*33} 22)`}>
            <circle r="14" strokeOpacity=".28" />
            <circle r="8" fill={i < 7 ? 'var(--dv-light)' : 'none'} />
          </g>)}
        </svg>
        <small>07 in contact</small><small>03 missing</small>
      </div>
    </div>
  </section>;
}
