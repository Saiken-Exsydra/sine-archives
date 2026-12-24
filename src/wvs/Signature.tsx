import { useEffect, useState } from 'react';
import { useMotionPreference } from '../motion/system';
import { repeat } from './drawings/Shipwright';

const call = [
  [
    'Call posture',
    'In favorable conditions the formation has about five minutes to tune protection to the Call. Choir prepares thermal isolation. Unprotected ships and marine life face the full force of the pulse.',
  ],
  [
    'Discharge',
    'Cold fusion feeds a sacrificial BrightCrystal array. It breaks as it shapes the Call. The allied rings hold the agreed waveform.',
  ],
  [
    'Resonance',
    'The first return maps relations across the water. A single apparent body resolves into distinct expressions. The Resonance map precedes precise acoustic confirmation.',
  ],
  [
    'Acoustic return',
    'Sound travels out through the water. Its echoes refine the earlier map. Large coherent bodies can resolve to metric scale within about 900 kilometres. Precision falls beyond that volume.',
  ],
  [
    'Winterwake',
    'The Quench pulls heat from the overloaded systems. Choir isolates the spent array and restores combat functions. Another Call requires a fresh array.',
  ],
];

export function Antiphon() {
  const [phase, setPhase] = useState(0);
  const [running, setRunning] = useState(false);
  const reduced = useMotionPreference();
  useEffect(() => {
    if (!running || reduced) return;
    const handle = window.setTimeout(() => {
      if (phase === 3) setRunning(false);
      setPhase(phase + 1);
    }, [3100, 1400, 3300, 5000][phase]);
    return () => clearTimeout(handle);
  }, [running, phase, reduced]);
  const sounding = phase === 3;
  return (
    <section className="w-instrument">
      <svg className="w-map" viewBox="0 0 540 290" role="img" aria-label={'Leviathan Call · ' + call[phase][0]}>
        <g className="w-grid-lines">
          {repeat(10, (i) => (
            <circle key={i} cx="137" cy="147" r={i * 36 + 15} />
          ))}
          <path d="M0 147H540M137 0V290M0 50 540 269M0 245 540 30" />
        </g>
        {[70, 147, 224].map((y, i) => (
          <g key={y} transform={'translate(' + (i === 1 ? 137 : 85) + ' ' + y + ')'}>
            <g className="w-gold">
              <circle r="23" />
              <circle
                className="w-allied"
                r="15"
                strokeWidth="3"
                strokeDasharray="19 4.56"
                style={{ transform: `rotate(${phase ? 0 : i * 32}deg)` }}
              />
              <path d="M-8-4 10 0-8 4Z" fill="currentColor" />
            </g>
          </g>
        ))}
        {phase === 1 &&
          repeat(9, (i) => (
            <circle className="w-gold" key={i} cx="137" cy="147" r={25 + i * 6} strokeDasharray="13 9" />
          ))}
        {phase >= 2 && (
          <g className="w-gold">
            {[
              [355, 86],
              [420, 155],
              [358, 203],
            ].map(([x, y]) => (
              <path key={y} className="w-strike" pathLength="1" d={'M137 147L' + x + ' ' + y} />
            ))}
          </g>
        )}
        {sounding && (
          <g transform="translate(137 147)" className="w-cold">
            {repeat(4, (i) => (
              <circle key={i} className="w-wave" r={305 - 7 * i} strokeWidth={i === 0 ? 2 : 1} />
            ))}
          </g>
        )}
        {phase < 2 ? (
          <path d="M313 197Q272 94 365 57T476 141Q451 261 313 197Z" strokeDasharray="6 5" />
        ) : (
          [
            [355, 86],
            [420, 155],
            [358, 203],
          ].map(([x, y], i) => (
            <g key={y} transform={'translate(' + x + ' ' + y + ')'}>
              <ellipse rx={45 - i * 6} ry={30 + i * 3} strokeDasharray="5 4" />
              <circle className="w-cold" r={phase === 2 ? 19 : 8} />
              {phase > 2 && <path className="w-cold" d="M-16-7V-16H-7M7-16H16V-7M16 7V16H7M-7 16H-16V7" />}
            </g>
          ))
        )}
        {phase === 4 && (
          <g className="w-cold">
            {repeat(9, (i) => (
              <path key={i} d={'M10 ' + (127 + i * 5) + 'h86l18 ' + (i - 4) * 4} />
            ))}
          </g>
        )}
      </svg>
      <div>
        <small>Antiphon · The Leviathan Call</small>
        <h2>{call[phase][0]}</h2>
        <p aria-live="polite">{call[phase][1]}</p>
        <div className="w-row sine-toggles">
          {call.map(([label], i) => (
            <button
              type="button"
              key={label}
              aria-label={label}
              aria-pressed={phase === i}
              onClick={() => {
                setRunning(false);
                setPhase(i);
              }}
            >
              0{i + 1}
            </button>
          ))}
          {!reduced && (
            <button
              type="button"
              onClick={() => {
                if (phase === 4) setPhase(0);
                setRunning(!running);
              }}
            >
              {running ? 'Pause' : phase === 4 ? 'Replay' : 'Play'}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

const observations = ['Optical watch', 'Antiphon', 'Submerged extent'];
export function Concordance({ open }: { open: boolean }) {
  const [sources, setSources] = useState([true, true, true]);
  const complete = sources.every(Boolean);
  const canon = open && complete;
  return (
    <section className="w-instrument">
      <svg
        className="w-map"
        viewBox="0 0 540 290"
        role="img"
        aria-label="Independent observations define a common envelope. Possible outcomes branch to the right."
      >
        <g className="w-grid-lines">
          {repeat(8, (i) => (
            <circle key={i} cx="233" cy="145" r={18 + i * 19} />
          ))}
          <path d="M0 145H540M233 0V290" />
        </g>
        {sources.map((active, i) => (
          <g key={observations[i]} opacity={active ? 1 : 0.14} className={i === 1 ? 'w-gold' : 'w-cold'}>
            <circle cx="40" cy={45 + i * 100} r="12" />
            <circle cx="40" cy={45 + i * 100} r="6" />
            <path d={'M52 ' + (45 + i * 100) + ' 233 145'} strokeDasharray="3 3" />
            <ellipse cx="233" cy="145" rx="38" ry="101" transform={'rotate(' + i * 60 + ' 233 145)'} />
          </g>
        ))}
        {complete && (
          <g className="w-gold">
            <circle cx="233" cy="145" r="19" strokeWidth="2" />
            <path d="M221 145l12-12 12 12-12 12Z" fill="currentColor" />
          </g>
        )}
        {repeat(7, (i) => (
          <g key={i} opacity={canon && i !== 3 ? 0.13 : 0.7}>
            <path
              d={'M255 145C380 145 345 ' + (31 + i * 38) + ' 494 ' + (31 + i * 38)}
              strokeDasharray={canon ? '3 5' : undefined}
            />
            <circle cx="500" cy={31 + i * 38} r="6" />
          </g>
        ))}
        {canon && (
          <g className="w-gold" strokeWidth="2">
            {repeat(5, (i) => (
              <path
                className="w-strike"
                pathLength="1"
                key={i}
                d={'M255 145C358 ' + (35 + 55 * i) + ' 403 145 494 145'}
              />
            ))}
            <circle cx="500" cy="145" r="14" />
          </g>
        )}
      </svg>
      <div>
        <small>Concordance · {open ? 'Core Open' : 'Core Closed'}</small>
        <h2>{!complete ? 'Unresolved extent' : canon ? 'Canonization' : 'The Concord Picture'}</h2>
        <p aria-live="polite">
          {!complete
            ? 'The surviving records retain their origins. This contact lacks the evidence to establish its full extent. A Canon loses force when its basis fails.'
            : canon
              ? 'Knowledge gives Weight to valid causal paths toward the established outcome. An unreachable outcome cannot become a Canon.'
              : 'Optical, Resonance and submerged observations agree on the envelope. Each contributing ship keeps its portion of the record if the link breaks. Canonization requires Opening.'}
        </p>
        <div className="w-row sine-toggles">
          {observations.map((label, i) => (
            <button
              type="button"
              key={label}
              aria-pressed={sources[i]}
              onClick={() => setSources((prev) => prev.map((on, j) => (j === i ? !on : on)))}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
