import { figureCopy } from './figureCopy';
import { useLocale } from '../site';
import { useId, useState } from 'react';
import { AcademyFigure, DiagramSvg } from '../apocachynthion/illustrations/AcademyFigure';
import { SiNERegistrationMark } from '../chrome/markers';
import { PublicationImage } from '../images/publication';

const sides = [-1, 1];
const radial = (count: number) => Array.from({ length: count }, (_, i) => i * 360 / count);

function Dial({ r, divisions = 48 }: { r: number; divisions?: number }) {
  return <g stroke="currentColor" fill="none" opacity=".62">
    <circle r={r} strokeWidth=".7" />
    {radial(divisions).map((angle, i) => <path key={i} transform={`rotate(${angle})`}
      d={`M0 ${-r-2}v${i % 4 ? -2 : -6}`} strokeWidth={i % 4 ? .7 : 1} />)}
  </g>;
}

export function Firmament() {
  const text = figureCopy[useLocale()];
  return <figure className="dv-crest">
    <SiNERegistrationMark variant="crop" />
    <div>
      <svg viewBox="-250 -174 500 348" aria-hidden="true" fill="none" stroke="currentColor">
        <Dial r={147} divisions={120} />
        <circle r="139" opacity=".42" strokeWidth=".6" />
        {sides.map(side => <g key={side} transform={`scale(${side} 1)`}>
          <path d="M13-166Q165-124 169 0Q165 124 13 166M68-162Q191-68 191 0T68 162" opacity=".38"/>
          <path d="M112-143Q228-60 226 0T112 143" strokeDasharray="1 5" />
          <path d="M133 0H248M211-6 223 0 211 6 199 0Z" />
          <path d="M189-36Q193-7 214 0Q193 7 189 36Q185 7 164 0Q185-7 189-36Z" fill="currentColor" stroke="none" />
          {radial(10).map((_, i) => <path key={i} d={`M${170+i*6} -${i%3+1}v${(i%3+1)*2}`} opacity=".54" />)}
          <path d="M0 -138V-172M-4-154 0-166 4-154 0-146Z" transform={`scale(1 ${side})`} />
        </g>)}
      </svg>
      <PublicationImage asset="church-emblem" alt={text.emblem}
        loading="eager" fetchPriority="high" sizes="(max-width: 720px) 100px, 290px" data-passage-emblem="divination" />
    </div>
    <figcaption>{text.firmament}</figcaption>
  </figure>;
}

// One visual vocabulary across the atlas and the vessel studies. Rays issue
// from a Cynosure. The rim of a Maw-Star closes in on an empty centre.
export function Nexus({ abyssal = false }: { abyssal?: boolean }) {
  return <g fill="none" stroke="currentColor" strokeWidth="1">
    <circle r="29" strokeDasharray="1 3" />
    <circle r="22" fill="var(--dv-field)" />
    {abyssal ? <>
      {radial(10).map(angle => <path key={angle} transform={`rotate(${angle})`} fill="var(--dv-deep)"
        d="M-5-20Q2-25 11-30Q4-19 8-10Q-2-12-5-20Z" />)}
      <circle r="14" fill="var(--dv-field)" stroke="var(--dv-light)" strokeWidth="1.8" />
      <circle r="10" stroke="var(--dv-ancient)" strokeWidth=".7" />
    </> : <>
      {radial(10).map((angle, i) => <path key={angle} transform={`rotate(${angle})`}
        d={i%2 ? 'M-5-7 0-24 5-7' : 'M-5-7 0-33 5-7'} strokeWidth=".6"
        fill={i%2 ? 'currentColor' : 'var(--dv-light)'} />)}
      <circle r="9" fill="var(--dv-ivory)" stroke="var(--dv-field)" />
      <circle r="4" fill="var(--dv-ivory)" className="dv-luminous" />
    </>}
  </g>;
}

function Flame({ hunger = false }: { hunger?: boolean }) {
  return <g stroke="currentColor" strokeWidth="1.1" fill="var(--dv-deep)">
    {hunger ? <>
      <path d="M0 52C-60 48-35 9-65-12Q-37-7-35 8Q-44-12-31-43Q-35-13-15-6C-22-26 13-42-3-68Q30-49 20-6Q26-25 51-34Q33-10 38 12Q47 0 65-2C42 10 58 54 0 52Z" />
      <path d="M-26 40Q-44 28-46 4Q-29 12-22 28Q-12 18-25-12Q-2 3-5 20C-6-8 16-16 9-38Q27-16 11 10L24 0Q34 22 26 28L44 13Q42 39 22 44" fill="var(--dv-ancient)" />
      <path d="M0 54Q-30 39-10 20Q-16 36-4 32Q3 28 5 8Q33 46 0 54Z" fill="var(--dv-field)" stroke="var(--dv-light)" />
      {sides.map(side => <path key={side} transform={`scale(${side} 1)`} d="M35-38Q49-44 45-55Q30-40 35-38M56 30Q71 21 68 8Q57 14 56 30M61-19l7-12" />)}
    </> : <>
      <path d="M0 52C-39 36-33 10-24-10Q-20 6-12 6C-24-24 7-35 0-72C36-28 3-10 15 13Q24 2 25-18C47 11 26 44 0 52Z" />
      <path d="M0 51Q-24 32-21 12L-7 24C-16-6 13-27 6-50C23-19-1 3 11 24L25 8Q26 33 0 51Z" fill="currentColor"/>
      <path d="M0 49Q-13 34 1 5Q15 31 0 49Z" fill="var(--dv-ivory)" stroke="none" className="dv-luminous"/>
      <path d="M-42 53H42M-26 57H26M-45 29Q-56 2-38-22M43 24Q50 9 42-11" fill="none"/>
    </>}
  </g>;
}

export function Practice() {
  const text = figureCopy[useLocale()];
  const [step, setStep] = useState(0);
  const { practice } = text;
  return <AcademyFigure title={text.practiceTitle} indicator={<small>Fig. 01</small>}
    caption={<span aria-live="polite">{practice[step][1]}</span>}>
    <DiagramSvg viewBox="0 0 420 190" label={practice[step][0]} description={practice[step][1]}>
      <g transform="translate(210 95)" stroke="currentColor" fill="none">
        <path d="M-196 0H196M-196-4V4M196-4V4" opacity=".46"/>
        <g className="dv-state" opacity={step === 0 ? 1 : .45}>
          {[-1, 1].map(s => <g key={s} transform={`scale(1 ${s})`}>
            <path d="M-136 0C-102-100-23 67 0 0M-136 0C-111-76-37 45 0 0" />
            <path d="M-136 0C-92-139-35 91 0 0" strokeDasharray="1 4"/>
          </g>)}
        </g>
        <g transform="translate(-136 0)"><Dial r={49}/><Nexus /></g>
        <Dial r={50}/>
        <circle r="34" fill="var(--dv-field)" />
        <path d="M0-22 15 0 0 22-15 0Z" fill="var(--dv-deep)" stroke="var(--dv-light)" />
        <circle r="5" fill="var(--dv-ivory)" className="dv-luminous" />
        <g className="dv-state" opacity={step >= 1 ? 1 : .18}>
          <path d="M17 0H103M93-6 104 0 93 6M22-6Q61-21 105 0Q61 21 22 6" stroke="var(--dv-light)"/>
        </g>
        <g transform="translate(136 0)" className="dv-state" opacity={step === 2 ? 1 : .25}>
          <Dial r={49}/><g transform="scale(.6)"><Flame /></g>
        </g>
      </g>
      <text x="141" y="26">Pathway</text>
      <text x="74" y="177">{text.presence}</text><text x="210" y="177">{text.vessel}</text><text x="346" y="177">{text.fire}</text>
    </DiagramSvg>
    <div role="group" aria-label={text.practiceGroup} className="dv-options sine-toggles">
      {practice.map(([label], i) => <button key={label} aria-pressed={step === i} onClick={() => setStep(i)}>{label}</button>)}
    </div>
  </AcademyFigure>;
}

export function Fire() {
  const text = figureCopy[useLocale()];
  return <AcademyFigure title={text.natures} indicator={<small>Fig. 02</small>}>
    <DiagramSvg viewBox="0 0 420 238" label={text.compareFire}
      description={text.flames}>
      {sides.map(side => <g key={side} transform={`translate(${210+side*105} 101)`}>
        <Dial r={84} divisions={72}/>
        <Flame hunger={side > 0} />
        <text y="124">{side < 0 ? text.angelic : text.demonic}</text>
      </g>)}
    </DiagramSvg>
  </AcademyFigure>;
}

export function Aperture() {
  const text = figureCopy[useLocale()];
  const [wide, setWide] = useState(false);
  const id = useId();
  const { openings } = text;
  const [label, description] = openings[Number(wide)];
  return <AcademyFigure title={text.opening} indicator={<small>Fig. 04</small>}
    caption={<span aria-live="polite">{description}</span>}>
    <DiagramSvg viewBox="0 0 420 192" label={label + text.throughOpening} description={description}>
      <defs>
        <linearGradient id={id}>
          <stop stopColor="currentColor" stopOpacity=".4" />
          <stop offset=".5" stopColor="var(--dv-ivory)" />
          <stop offset="1" stopColor="currentColor" />
        </linearGradient>
      </defs>
      <g transform="translate(210 86)" stroke="currentColor" fill="none">
        <g transform="translate(-137 0)"><Dial r={53} /><Nexus /></g>
        <g transform="translate(137 0)"><Dial r={53} />
          <path d="M0-35 23 0 0 35 -23 0Z" fill="var(--dv-deep)" />
          <circle r="7" fill="var(--dv-ivory)" />
        </g>
        {sides.map(s => <g key={s} transform={`scale(1 ${s})`}>
          <path d="M-112 0Q-73-22 0-5T112 0" stroke={`url(#${id})`} />
          {[13,21,29,37,45,53].map(y => <path key={y} className="dv-state" opacity={wide ? .87 : .12}
            d={`M-112 0C-84-${y} -41-${y} 0-${y}S82-${y} 112 0`} stroke={`url(#${id})`} />)}
          <g className="dv-state" style={{ transform: wide ? 'translateY(-52px) scaleY(.33)' : 'none' }}>
            <path d="M-13-78V-25L0-10 13-25V-78" fill="var(--dv-field)" stroke="none" />
            <path d="M-10-78V-24L0-10 10-24V-78M0-78V-21" stroke="var(--dv-light)" />
          </g>
        </g>)}
      </g>
      <text x="73" y="178">{text.presence}</text><text x="347" y="178">{text.vessel}</text>
    </DiagramSvg>
    <div role="group" aria-label={text.compareOpenings} className="dv-options sine-toggles">
      {openings.map(([name], i) => <button key={name} aria-pressed={name === label} onClick={() => setWide(i === 1)}>{name}</button>)}
    </div>
  </AcademyFigure>;
}

export function Survival() {
  const text = figureCopy[useLocale()];
  return <AcademyFigure title={text.fate} indicator={<small>Fig. 05</small>}
    caption={text.survival}>
    <DiagramSvg viewBox="0 0 420 180" label={text.compareFates} description={text.points}>
      {sides.map(side => <g key={side} transform={`translate(${210+side*105} 90)`} stroke="currentColor" fill="none">
        <Dial r={72} divisions={64}/>
        <circle r="58" opacity=".44"/>
        <g transform="scale(1.6)"><Nexus /></g>
        <circle r="16" fill="var(--dv-field)" />
        {side < 0 && <>
          <path d="M0-49 33 0 0 49 -33 0Z" stroke="var(--dv-ivory)" fill="var(--dv-field)"/>
          <path d="M0-35 23 0 0 35 -23 0Z" fill="var(--dv-deep)" />
          <circle r="7" fill="var(--dv-ivory)" className="dv-luminous" />
        </>}
      </g>)}
    </DiagramSvg>
    <div className="dv-voices">
      <div>{text.theophany}</div>
      <div>{text.possession}</div>
    </div>
  </AcademyFigure>;
}
