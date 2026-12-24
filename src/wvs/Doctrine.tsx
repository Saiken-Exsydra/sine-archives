import { useState } from 'react';
import { activeCount } from './fleet';
import { repeat, ringPoint } from './drawings/Shipwright';

const protocol = [
  [
    'Detection',
    'Imperial patrols cover the approaches. Victorian crews interpret the disturbance. Two readings from one dependent array count as a single witness.',
  ],
  [
    'Civil response',
    'The Imperial Cold Fleet clears channels, reroutes convoys and places hospitals and rescue ships behind a fallback line. Safeguard retains civil responsibility.',
  ],
  [
    'Formation',
    'Imperial screens cover the surface, the water below and the evacuation corridor. Victorian ships gather around the Black Line and specialist cruisers. The formations interlock. Each captain answers to the same flag as before.',
  ],
  [
    'Separation',
    'Black Choir, Transept cruisers, Redactors and the Imperial screens separate Fog expressions that appear to be one organism. Imperial fire can reach them individually.',
  ],
  [
    'Fixation',
    'Against a manifested Drowned, Reliquary defines the envelope. Sepulcher finds its submerged extent, Choir holds the formation and Basilica prepares the killing line.',
  ],
  [
    'Commitment',
    'The first objective is commitment without GlassNeedles. Positional containment, Redactory, coherence pressure and massed fire can compel a target to hold a local state.',
  ],
  [
    'Needlefall',
    'If fixation fails, the lawful commander petitions. Reliquary supplies the record. Clepsydra may refuse. On validation, Corridor Command shapes descent while the Crown and civil authorities clear the consequence zone. Even a successful pin may be brief.',
  ],
  [
    'Destruction',
    'Basilica, Imperial guns, submarines, shore batteries, aircraft and coastal forces act on a shared clock. Each firing order passes through its own command chain.',
  ],
  [
    'Recovery',
    'Imperial authorities account for survivors, wrecks and losses. The joint record preserves shared facts. The Rite, SiNE, HourGlass and Clepsydra retain protected records under their own mandates.',
  ],
];

function Screen({ imperial, step }: { imperial: boolean; step: number }) {
  const n = imperial ? 18 : 8;
  return (
    <g className={imperial ? 'w-cold' : 'w-gold'}>
      <path
        d={imperial ? 'M335 33C98 20 102 339 335 327' : 'M114 180Q248 29 400 128M114 180Q248 331 400 232'}
        strokeDasharray="4 6"
        opacity=".6"
      />
      {repeat(n, (i) => {
        const arc = imperial ? 82 + (i * 196) / (n - 1) : 125 + (i * 110) / (n - 1);
        const r = imperial ? (i % 3 === 0 ? 129 : 153) : i % 2 === 0 ? 78 : 101;
        const [x, y] = ringPoint(326, 180, r, arc);
        const [cx, cy] =
          step < 2
            ? [
                imperial ? 105 + (i % 3) * 34 : 40 + (i % 2) * 33,
                (imperial ? 50 : 86) + Math.floor(i / (imperial ? 3 : 2)) * 52,
              ]
            : step === 8
              ? [64 + (i % 5) * 45, (imperial ? 40 : 244) + Math.floor(i / 5) * 49]
              : [x, y];
        return (
          <g
            key={i}
            className="w-formation"
            style={{
              transform:
                'translate(' + cx + 'px,' + cy + 'px) rotate(' + (step < 2 || step === 8 ? 0 : arc - 180) + 'deg)',
            }}
          >
            <path
              fill="var(--bg)"
              strokeWidth="2"
              d={imperial ? 'M-11-4H4L13 0 4 4H-11Z' : 'M-13-5H3L15 0 3 5H-13L-8 0Z'}
            />
            <path d="M-6 0H5" strokeWidth="2" />
            {step === 7 && <path className="w-strike" pathLength="1" d={'M15 0H' + (r - 12)} />}
          </g>
        );
      })}
    </g>
  );
}

export function Convergence() {
  const [step, setStep] = useState(2);
  const [flag, setFlag] = useState(0);
  return (
    <>
      <div className="w-row w-tabs sine-toggles">
        {['Combined screens', 'WVS · ' + activeCount, 'IVS · 288'].map((item, i) => (
          <button type="button" key={item} aria-pressed={flag === i} onClick={() => setFlag(i)}>
            {item}
          </button>
        ))}
      </div>
      <div className="w-operation">
        <svg
          className="w-map"
          viewBox="0 0 540 360"
          role="img"
          aria-label={'Northern formation · ' + protocol[step][0] + '. Gold WVS ships, pearl-blue Imperial ships.'}
        >
          <g className="w-grid-lines">
            {repeat(10, (i) => (
              <circle key={i} cx="326" cy="180" r={24 + i * 32} />
            ))}
            {repeat(12, (i) => (
              <path key={i} transform={'rotate(' + 30 * i + ' 326 180)'} d="M326 158V-224" />
            ))}
          </g>
          <path d="M0 76 27 137 15 148 37 185 8 214 25 254 14 272 22 321 56 360H0Z" fill="var(--w-steel)" />
          {step !== 8 && (
            <g transform="translate(326 180)">
              {step !== 3 && (
                <path d="M-31-8Q-20-46 5-22T28 8Q-8 44-31-8Z" fill="var(--w-steel)" strokeDasharray="3 3" />
              )}
              {repeat(3, (i) => (
                <circle key={i} transform={'rotate(' + 120 * i + ')'} cy={step === 3 ? -39 : -10} r="9" />
              ))}
              {step >= 4 && (
                <g className="w-gold">
                  <circle r="48" strokeDasharray="7 3" />
                  <ellipse rx="57" ry="31" transform="rotate(-32)" />
                  {step >= 5 && <circle r="34" strokeWidth="2" />}
                  {step === 6 && (
                    <path className="w-strike" pathLength="1" d="M193-173 0 0 174-173M0-78V78" strokeWidth="2" />
                  )}
                </g>
              )}
            </g>
          )}
          {step > 0 && step < 8 && (
            <g className="w-cold">
              <path
                className="w-strike"
                pathLength="1"
                d="M327 348C124 328 122 234 33 212l9 8m-9-8 12-4"
                strokeWidth="2"
              />
            </g>
          )}
          {flag !== 1 && <Screen imperial step={step} />}
          {flag !== 2 && <Screen imperial={false} step={step} />}
        </svg>
        <div>
          <small>Convergence Protocol · 0{step + 1} / 09</small>
          <h2>{protocol[step][0]}</h2>
          <p aria-live="polite">{protocol[step][1]}</p>
          <div className="w-row">
            <button type="button" disabled={!step} onClick={() => setStep(step - 1)}>
              ← Back
            </button>
            <button type="button" onClick={() => setStep((step + 1) % protocol.length)}>
              {step === 8 ? 'Restart' : 'Next →'}
            </button>
            {step === 5 && (
              <button type="button" onClick={() => setStep(7)}>
                Target committed ↗
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="w-row w-sequence sine-toggles">
        {protocol.map(([name], i) => (
          <button type="button" key={name} aria-pressed={step === i} onClick={() => setStep(i)}>
            {name}
          </button>
        ))}
      </div>
      <div className="w-pair">
        <div>
          <small className="w-gold">WVS · 60 active hulls</small>
          <h2>Victorian Rite</h2>
          <p>
            The Vicar of Victoria commands from Cliffhaven. Four independent Black ships and fifty-six standard compact
            ships bring specialized interpretation, separation and fixation.
          </p>
        </div>
        <div>
          <small className="w-cold">IVS · 288 active commissioned vessels</small>
          <h2>Imperial Cold Fleet</h2>
          <p>
            The Imperial Cold Fleet answers to the Crown. It covers the northern approaches, maintains territorial
            control and conducts evacuation and recovery. Its command remains Imperial throughout Convergence.
          </p>
        </div>
      </div>
    </>
  );
}
