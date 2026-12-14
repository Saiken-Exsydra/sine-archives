import { useState } from 'react';
import { AcademyFigure, DiagramSvg } from '../apocachynthion/illustrations/AcademyFigure';

export function Inbreath() {
  const [step, setStep] = useState(1);
  const phases = ['Before the Fracture', 'The Long Inbreath', 'By IY 117'];
  return <AcademyFigure title="Terra draws inward" caption="The lights represent Elemental activity across Terra. Their number is illustrative.">
    <DiagramSvg viewBox="0 0 360 200" label={phases[step]} description="As Terra draws inward, fewer Elementals remain active.">
      <g transform="translate(180 100)" fill="none" stroke="currentColor">
        {[38, 60, 81, 95].map(r => <circle key={r} r={r} opacity=".25" strokeDasharray={r === 95 ? '2 4' : undefined}/>)}
        {Array.from({ length: 36 }, (_, i) =>
          <g key={i} transform={`rotate(${i * 10})`}>
            <path d="M0 -40 Q12 -58 0 -90" opacity=".16"/>
            <circle className="bl-light" cy={-(82 - (i * 17 % 33) - step * 13)} r={i % 3 ? 2 : 3}
              opacity={i % 7 < step * 3 ? .08 : 1} fill="currentColor"/>
          </g>)}
        <circle r={10 + step * 4} fill="currentColor" opacity=".7"/>
      </g>
    </DiagramSvg>
    <label className="bl-range">{phases[step]}
      <input aria-label="Stage of the Long Inbreath" type="range" min="0" max="2" value={step}
        aria-valuetext={phases[step]} onChange={e => setStep(Number(e.target.value))} />
    </label>
  </AcademyFigure>;
}

export function Succession() {
  const [ended, setEnded] = useState(false);
  return <AcademyFigure title="Who inherits next?" caption={<span aria-live="polite">{ended
    ? 'The family line has ended. The same Flower continues with an unrelated bearer.'
    : 'Three children share an ancestor. The gold diamond marks the one successor.'}</span>}>
    <DiagramSvg viewBox="0 0 360 198" label="Flower succession" description={ended ? 'The Flower reroots outside the family.' : 'Only the middle child inherits the Flower.'}>
      <text x="114" y="25">Previous bearer</text>
      <circle cx="114" cy="48" r="7" fill="currentColor"/>
      <path d="M114 55V127 M38 127V88H190V127" fill="none" stroke="currentColor" opacity=".6"/>
      <path d="M237 16V184" className="figure-guide"/>
      {[38,114,190,296].map(x => <circle key={x} cx={x} cy="136" r="10" fill="none" stroke="currentColor"/>)}
      <path className="bl-diamond" transform={`translate(${ended ? 296 : 114} 136)`} d="M0 -16L15 0 0 16 -15 0Z" fill="currentColor"/>
      <text x="114" y="178">Family</text><text x="296" y="178">Unrelated</text>
    </DiagramSvg>
    <button onClick={() => setEnded(!ended)}>{ended ? 'Reset succession' : 'End the family line'}</button>
  </AcademyFigure>;
}
