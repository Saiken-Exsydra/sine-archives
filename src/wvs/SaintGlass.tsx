import { useEffect, useState } from 'react';
import { PublicationImage } from '../images/publication';
import { motionTokens, useMotionPreference } from '../motion/system';
import { repeat } from './drawings/Shipwright';
import { fleet } from './fleet';
import type { BlackId } from './routes';

export const verification = [
  [
    'Lord-Captain initiates',
    'The Lord-Captain positions the ship and requests Opening through its permanent Clepsydran liaison chamber.',
  ],
  [
    'Vicar of Victoria confirms',
    'The Vicar of Victoria supplies the second key over the sealed SaintGlass Thread. The sarcophagus stays locked.',
  ],
  [
    'Clepsydra witnesses',
    'As external custodian of the Thread, Clepsydra witnesses both keys. The record passes under ecclesiastical seal.',
  ],
  [
    'Sarcophagus unlocks',
    'The containment seals release. The sarcophagus shifts from isolating the relic to connecting it with the ship.',
  ],
  [
    'Angelic aperture opens',
    'As the consecrated pathways connect, the Lord-Captain opens their own angelic aperture to counterbalance the Black Star’s Weight.',
  ],
  [
    'The interface stabilizes',
    'Diviners, Redactors and SiNE engineers stabilize the ship-wide interface through BrightCrystal routing and Resonance control.',
  ],
  [
    'The ship becomes the vessel',
    'The relic’s Theophanic reference extends through armor, sensors, weapons and command. The warship itself becomes the Divine Vessel.',
  ],
];

export function useSaintGlass(mode: 'fleet' | 'study' = 'fleet') {
  const reduced = useMotionPreference();
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  // The fleet overlay holds the final caption before returning to the ship.
  const study = mode === 'study';
  const last = verification.length + (study ? 0 : 1);
  const interval = study ? 6200 : (2 * motionTokens.settle + motionTokens.selection) * 1000;
  const verifying = step > 0 && step < last;
  useEffect(() => {
    if (!verifying || paused || (study && reduced)) return;
    if (reduced) {
      setStep(last);
      return;
    }
    const timer = window.setTimeout(() => setStep(step + 1), interval);
    return () => clearTimeout(timer);
  }, [step, verifying, reduced, last, paused, study, interval]);
  return {
    step,
    verifying,
    open: step === last,
    unlocked: step >= 4,
    paused,
    reduced,
    seek: (phase: number) => {
      setPaused(true);
      setStep(phase);
    },
    pause: () => setPaused((p) => !p),
    toggle: () => {
      setPaused(false);
      setStep((s) => (s ? 0 : reduced && !study ? last : 1));
    },
    finish: () => setStep(last),
  };
}
export type Seal = ReturnType<typeof useSaintGlass>;

export function Vault({ unlocked }: { unlocked: boolean }) {
  return (
    <span className="w-vault" data-unlocked={unlocked}>
      <PublicationImage
        asset="church-emblem"
        alt="Tenfold Firmament, seven filled and three hollow orbital markers around the singularity"
        sizes="180px"
        loading="eager"
      />
      <svg viewBox="-205 -205 410 410" fill="none" stroke="currentColor" aria-hidden="true">
        <circle r="195" strokeWidth=".75" />
        <circle r="188" strokeDasharray="1 4.9" strokeWidth="7" />
        <circle r="180" />
        <circle r="174" strokeWidth="3" />
        <g className="w-orbits">
          {[0, 60, 120].map((a) => (
            <ellipse key={a} rx="101" ry="181" transform={'rotate(' + a + ')'} />
          ))}
          <circle r="110" strokeDasharray="22 5" />
          <circle r="95" />
        </g>
        {repeat(12, (i) => (
          <g key={i} transform={'rotate(' + i * 30 + ')'}>
            <path d="M-12-172H12L7-149H-7Z" fill="var(--church-deep)" />
            <path d="M-7-195 0-202 7-195M0-178V-154" />
            <g className="w-petal">
              <path
                d="M-42-157Q0-168 42-157L36-117 39-106 23-84 14-50 5-36 3-6H-4L-10-38-19-64-22-83-17-93-29-104Z"
                fill="var(--w-gunmetal)"
                stroke="var(--sine-platinum)"
              />
              <path d="M-34-151Q0-158 34-151L26-116 29-105 16-85 8-59H-9L-15-84-11-94-23-106Z" fill="var(--bg)" />
              <path d="M-24-141H24L18-108 8-78H-7L-18-109Z" fill="var(--w-steel)" stroke="var(--sine-platinum)" />
              <path d="M-9-148V-104L-4-98H4L9-104V-148Z" fill="var(--church-deep)" />
              <path d="M-3-141V-107H3V-141ZM-8-55H8M-6-49H6" />
              <circle cy="-68" r="4" fill="var(--church-gold)" />
            </g>
          </g>
        ))}
        <g className="w-hub">
          <circle r="41" fill="var(--church-field)" strokeWidth="2" />
          <circle r="35" strokeWidth="5" strokeDasharray="8 3" />
          <circle r="28" />
          <path d="M-10-14-4-21H4L10-14 7 18H-7ZM0-13V9" />
        </g>
      </svg>
    </span>
  );
}

export function CoreSwitch({ seal }: { seal: Seal }) {
  return (
    <button type="button" className="w-core-switch" onClick={seal.toggle} aria-pressed={seal.open}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="12" cy="12" r="10" strokeDasharray="12 4" />
        <circle cx="12" cy="12" r="6" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
      Black Core <strong>{seal.verifying ? 'Cancel' : seal.open ? 'Open' : 'Closed'}</strong>
    </button>
  );
}

export function Verification({ seal, ship }: { seal: Seal; ship: BlackId }) {
  const current = verification[seal.step - 1];
  return (
    <div className="w-verification">
      <Vault unlocked={seal.unlocked} />
      <div>
        <small>SaintGlass · Two-key verification</small>
        <h2 aria-live="polite">{current?.[0] ?? (seal.open ? 'The Divine Vessel' : 'The sealed sarcophagus')}</h2>
        <p>
          {current?.[1] ??
            (seal.open
              ? fleet[ship].manifestation
              : 'The preserved body of a Black Saint rests inside the sarcophagus. Together with its containment and ship interface it forms the Black Core.')}
        </p>
        <div className="w-progress" aria-hidden="true">
          {verification.map(([label], i) => (
            <i key={label} data-lit={seal.step > i} />
          ))}
        </div>
        <div className="w-row">
          {seal.verifying && (
            <>
              <button type="button" onClick={seal.pause}>
                {seal.paused ? 'Resume' : 'Pause'}
              </button>
              <button type="button" onClick={seal.finish}>
                Show result ↗
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
