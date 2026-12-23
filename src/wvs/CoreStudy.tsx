import { useRef, useState, type ReactNode } from 'react';
import { ApertureDrawing, InterfaceDrawing, KeyDrawing, Threads, WitnessDrawing } from './drawings/SaintGlassPlate';
import { Silhouette, Vessel } from './drawings/Vessel';
import { fleet } from './fleet';
import { fleetHref, type BlackId } from './routes';
import { useSaintGlass, Vault, verification, type Seal } from './SaintGlass';

function Station({
  seal,
  phase,
  label,
  title,
  action,
  children,
  onSelect,
}: {
  seal: Seal;
  phase: number;
  label: string;
  title: string;
  action: string;
  children: ReactNode;
  onSelect: (phase: number) => void;
}) {
  return (
    <button
      type="button"
      className="w-station"
      data-phase={phase}
      data-lit={seal.step >= phase}
      aria-current={seal.step === phase ? 'step' : undefined}
      aria-controls="opening-caption"
      onClick={() => onSelect(phase)}
    >
      <span className="w-station-art">{children}</span>
      <span className="w-station-label">
        <small>
          0{phase} · {label}
        </small>
        <strong>{title}</strong>
        <span>{action}</span>
      </span>
    </button>
  );
}

function Playback({
  seal,
  onSelect,
  frame,
  closed,
  onClose,
}: {
  seal: Seal;
  onSelect: (phase: number) => void;
  frame: () => void;
  closed: boolean;
  onClose: () => void;
}) {
  const { reduced, step, open, verifying, paused } = seal;
  const play = () => {
    frame();
    if (open) onClose();
    else if (reduced) seal.seek(step + 1);
    else if (verifying) seal.pause();
    else seal.toggle();
  };
  return (
    <div className="w-playback">
      <button type="button" aria-label="Previous stage" disabled={!step} onClick={() => onSelect(step - 1)}>
        ←
      </button>
      <button type="button" className="w-play-opening" onClick={play}>
        {open ? 'Close Core' : reduced ? 'Next stage' : !step ? 'Play opening' : paused ? 'Resume' : 'Pause'}
      </button>
      {!reduced && (
        <button type="button" aria-label="Next stage" disabled={open} onClick={() => onSelect(step + 1)}>
          →
        </button>
      )}
      <button type="button" disabled={!step && !closed} onClick={() => onSelect(0)}>
        Reset
      </button>
    </div>
  );
}

export function CoreStudy({ ship }: { ship: BlackId }) {
  const seal = useSaintGlass('study');
  const { step, unlocked, open } = seal;
  const [closed, setClosed] = useState(false);
  const returned = closed && step === 0;
  const plate = useRef<HTMLElement>(null);
  const vessel = fleet[ship];
  const frame = () => {
    const node = plate.current;
    if (!node) return;
    const { top, bottom, height } = node.getBoundingClientRect();
    if (bottom > window.innerHeight || top < 0) {
      node.scrollIntoView({
        block: height > window.innerHeight ? 'end' : 'center',
        behavior: seal.reduced ? 'instant' : 'smooth',
      });
    }
  };
  const select = (phase: number) => {
    setClosed(false);
    seal.seek(phase);
    frame();
  };
  const close = () => {
    setClosed(true);
    seal.toggle();
  };
  const [title, detail] =
    verification[step - 1] ??
    (returned
      ? [
          'The Lord-Captain closes the Core',
          'The Lord-Captain alone orders closure. The seals isolate the relic once more, and the ship ceases to bear the Presence.',
        ]
      : [
          'The two keys',
          'The Lord-Captain requests Opening. The Vicar of Victoria confirms it. Clepsydra must witness both authorizations before the sarcophagus can unlock.',
        ]);
  const station = { seal, onSelect: select };
  return (
    <>
      <section className="w-study" aria-label="SaintGlass opening sequence" ref={plate}>
        <div className="w-study-head">
          <small>SaintGlass · The two keys</small>
          <small>{open ? 'Open' : step ? 'Opening' : 'Closed'}</small>
        </div>
        <div className="w-thread-plate" data-returned={returned}>
          <Threads step={step} />
          <Threads step={step} mobile />
          <Station
            {...station}
            phase={1}
            label="First key"
            title="Lord-Captain"
            action={returned ? 'Orders closure' : step >= 1 ? 'Opening requested' : 'Requests Opening'}
          >
            <KeyDrawing />
          </Station>
          <Station
            {...station}
            phase={2}
            label="Second key"
            title="Vicar of Victoria"
            action={step >= 2 ? 'Opening confirmed' : 'Confirms Opening'}
          >
            <KeyDrawing second />
          </Station>
          <Station
            {...station}
            phase={3}
            label="Witness"
            title="Clepsydra"
            action={step >= 3 ? 'Both keys witnessed' : 'Witnesses both keys'}
          >
            <WitnessDrawing />
          </Station>
          <Station
            {...station}
            phase={4}
            label="Containment"
            title="Sarcophagus"
            action={unlocked ? 'Unlocked' : 'Sealed'}
          >
            <Vault unlocked={unlocked} />
          </Station>
          <Station {...station} phase={5} label="Aperture" title="Counterbalance" action="Lord-Captain">
            <ApertureDrawing />
          </Station>
          <Station {...station} phase={6} label="Interface" title="Stabilization" action="BrightCrystal · Resonance">
            <InterfaceDrawing />
          </Station>
          <Station {...station} phase={7} label="Open" title="Divine Vessel" action={vessel.domain ?? ''}>
            <Silhouette id={ship} />
          </Station>
        </div>
        <div className="w-study-caption">
          <div id="opening-caption" aria-live="polite" aria-atomic="true">
            <h2>
              {step > 0 && <small>0{step} / 07</small>}
              {title}
            </h2>
            <p>{detail}</p>
          </div>
          <Playback seal={seal} onSelect={select} frame={frame} closed={returned} onClose={close} />
        </div>
      </section>
      <section className="w-embodiment" data-open={open} data-mode={unlocked ? 'Section' : 'Hull'}>
        <div>
          <small>
            {vessel.domain} · {open ? 'Divine Vessel' : unlocked ? 'Interface' : 'Containment'}
          </small>
          <h2>WVS {vessel.name}</h2>
          <p>{vessel.manifestation}</p>
          <a href={fleetHref(ship)}>Examine the ship ↗</a>
        </div>
        <Vessel id={ship} linked={step >= 6} />
      </section>
      <div className="w-pair w-closure">
        <section>
          <small>Black Core · Relic custody</small>
          <h2>The sealed sarcophagus</h2>
          <p>
            The Black Core holds the preserved body of a Black Saint, its containment and the sacred interface.
            Conventional systems supply power and cooling. The Core cannot serve as a reactor. The saint remains dead
            even as the warship bears the Presence.
          </p>
        </section>
        <section>
          <small>Closure · One authority</small>
          <h2>Return to isolation</h2>
          <p>
            The hull, the crew and the Lord-Captain’s own Bearing sustain the strain of Opening. The Lord-Captain may
            Close the Core alone at any time.
          </p>
          <details>
            <summary>Broken Seal Protocol · Never invoked</summary>
            <p>
              Only the Vicar’s death or an abrupt vacancy permits emergency solo Opening. A Calling cannot block or jam
              a SaintGlass Thread.
            </p>
          </details>
        </section>
      </div>
    </>
  );
}
