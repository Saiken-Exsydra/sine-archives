import { useEffect, useId, useRef, useState, type PointerEvent } from 'react';
import { useMotionPreference } from '../../motion/system';
import { useLocale } from '../../site';
import { DiagramSvg } from './AcademyFigure';
import './dive-studies.css';

/**
 * Flip to false to cleanly deactivate the attempt-ascent interaction
 * while keeping the Crimson Drowning snare study intact.
 */
export const ENABLE_DROWNING_INTERACTION = true;

export type DrowningBand = 'shallow' | 'deep' | 'abyssal';

const bandTargets: Record<DrowningBand, number> = {
  shallow: 108,
  deep: 190,
  abyssal: 274,
};

const copy = {
  en: {
    label: 'Drowning: independent ascent is gone',
    description: 'Crimson snare rings enclose the Redactor in Shallow, Deep, or Abyssal water. Attempting to climb hits a hard barrier above the node and forces it back down.',
    surface: 'SURFACE',
    synchronizer: 'SYNCHRONIZER · UNABLE TO BREAK THROUGH',
    bandLabel: 'Drowning can begin in any band',
    bands: {
      shallow: 'SHALLOW',
      deep: 'DEEP',
      abyssal: 'ABYSSAL',
    },
    attemptButton: 'Attempt ascent',
    hint: 'Choose any depth band, then drag up or press to test the ascent.',
    states: {
      trapped: 'SNARED · NO SELF-DIRECTED RETURN',
      blocked: 'ASCENT BLOCKED · NO WAY UP ON YOUR OWN',
    },
  },
  'pt-br': {
    label: 'Drowning · Já não dá pra subir sem ajuda',
    description: 'Anéis vermelhos prendem o Redactor em qualquer uma das três faixas. Toda vez que ele tenta subir, uma barreira acima do ponto o empurra pra baixo.',
    surface: 'SUPERFÍCIE',
    synchronizer: 'SYNCHRONIZER · SEM PASSAGEM',
    bandLabel: 'Drowning pode ocorrer em qualquer faixa',
    bands: {
      shallow: 'SHALLOW',
      deep: 'DEEP',
      abyssal: 'ABYSSAL',
    },
    attemptButton: 'Tentar subir',
    hint: 'Escolha uma faixa. Depois, arraste pra cima ou aperte o botão pra tentar subir.',
    states: {
      trapped: 'PRESO · SEM VOLTA POR CONTA PRÓPRIA',
      blocked: 'SUBIDA BLOQUEADA · VOCÊ PRECISA DE AJUDA',
    },
  },
} as const;

export function DiveDrowningStudy({ interactive = ENABLE_DROWNING_INTERACTION }: { interactive?: boolean }) {
  const text = copy[useLocale()];
  const reduced = useMotionPreference();
  const maskId = useId();
  const stageRef = useRef<HTMLDivElement>(null);

  const [band, setBand] = useState<DrowningBand>('deep');
  const [trapY, setTrapY] = useState<number>(bandTargets.deep);
  const [strain, setStrain] = useState(0);
  const [blocked, setBlocked] = useState(false);
  const [pulse, setPulse] = useState(0);

  const bandRef = useRef<DrowningBand>('deep');
  const trapYRef = useRef<number>(bandTargets.deep);
  const strainRef = useRef(0);
  const draggingRef = useRef(false);
  const holdingRef = useRef(false);
  const dragStartYRef = useRef(0);
  const blockTimerRef = useRef(0);

  useEffect(() => {
    bandRef.current = band;
  }, [band]);

  useEffect(() => {
    if (reduced) {
      setTrapY(bandTargets[band]);
      return;
    }
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPulse(prev => (prev + dt * 1.15) % (Math.PI * 20));

      const targetY = bandTargets[bandRef.current];
      const dy = targetY - trapYRef.current;
      if (Math.abs(dy) > 0.25) {
        trapYRef.current += dy * Math.min(1, dt * 11);
        setTrapY(trapYRef.current);
      }

      if (interactive) {
        if (holdingRef.current) {
          strainRef.current = Math.min(1, strainRef.current + dt * 5.2);
          setStrain(strainRef.current);
        } else if (!draggingRef.current && strainRef.current > 0.005) {
          strainRef.current *= Math.pow(0.04, dt);
          if (strainRef.current < 0.005) strainRef.current = 0;
          setStrain(strainRef.current);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [band, interactive, reduced]);

  useEffect(() => () => window.clearTimeout(blockTimerRef.current), []);

  function selectBand(next: DrowningBand) {
    bandRef.current = next;
    setBand(next);
    setBlocked(false);
    strainRef.current = 0;
    setStrain(0);
    if (reduced) {
      trapYRef.current = bandTargets[next];
      setTrapY(bandTargets[next]);
    }
  }

  function triggerBlockedImpulse() {
    if (!interactive) return;
    setBlocked(true);
    if (reduced) {
      strainRef.current = 0;
      setStrain(0);
      return;
    }
    holdingRef.current = true;
    window.clearTimeout(blockTimerRef.current);
    blockTimerRef.current = window.setTimeout(() => {
      holdingRef.current = false;
    }, 340);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!interactive) return;
    if ((event.target as HTMLElement).closest('button')) return;
    draggingRef.current = true;
    dragStartYRef.current = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current || !stageRef.current) return;
    const height = Math.max(120, stageRef.current.clientHeight);
    const dy = dragStartYRef.current - event.clientY;
    if (dy > 6) setBlocked(true);
    const next = Math.max(0, Math.min(1, (dy / (height * 0.25))));
    strainRef.current = next;
    setStrain(next);
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (reduced) {
      strainRef.current = 0;
      setStrain(0);
    }
  }

  const x = 250;
  const surfaceY = 40;
  const barrierY = trapY - 32;
  const nodeY = trapY - strain * 16;
  const ringTighten = strain * 6;
  const breath = Math.sin(pulse) * 2.2;

  return <div
    className="dive-water-study dive-drowning-study"
    data-drowning-band={band}
    data-drowning-state={blocked ? 'blocked' : 'trapped'}>

    <div className="drowning-band-bar sine-toggles" role="group" aria-label={text.bandLabel}>
      {(['shallow', 'deep', 'abyssal'] as const).map(key => (
        <button
          key={key}
          type="button"
          className="drowning-band-tab"
          data-selected={band === key}
          aria-pressed={band === key}
          onClick={() => selectBand(key)}>
          {text.bands[key]}
        </button>
      ))}
    </div>

    <div
      ref={stageRef}
      className={'study-canvas-wrap' + (interactive ? ' study-canvas-wrap--interactive' : '')}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}>
      <DiagramSvg viewBox="0 0 600 360" preserveAspectRatio="xMidYMid meet" label={text.label} description={text.description}>
        <defs>
          <linearGradient id={maskId + '-v'} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#000" />
            <stop offset="10%" stopColor="#fff" />
            <stop offset="86%" stopColor="#fff" />
            <stop offset="100%" stopColor="#000" />
          </linearGradient>
          <linearGradient id={maskId + '-h'} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#000" />
            <stop offset="12%" stopColor="#fff" />
            <stop offset="88%" stopColor="#fff" />
            <stop offset="100%" stopColor="#000" />
          </linearGradient>
          <mask id={maskId}>
            <rect width="600" height="360" fill={`url(#${maskId}-v)`} />
            <rect width="600" height="360" fill={`url(#${maskId}-h)`} style={{ mixBlendMode: 'multiply' }} />
          </mask>
        </defs>

        <g mask={`url(#${maskId})`}>
          {/* Surface & conceptual band lines */}
          <path className="drowning-surface-wave" d={`M20 ${surfaceY} C150 ${surfaceY - 6} 340 ${surfaceY + 6} 580 ${surfaceY}`} />
          <line x1="70" y1={bandTargets.shallow} x2="530" y2={bandTargets.shallow} className="drowning-band-guide" data-active={band === 'shallow'} />
          <line x1="70" y1={bandTargets.deep} x2="530" y2={bandTargets.deep} className="drowning-band-guide" data-active={band === 'deep'} />
          <line x1="70" y1={bandTargets.abyssal} x2="530" y2={bandTargets.abyssal} className="drowning-band-guide" data-active={band === 'abyssal'} />

          {/* Descent path that stops & fractures against the snare */}
          <path className="drowning-entry-path" d={`M${x - 48} ${surfaceY} C${x - 42} ${(surfaceY + trapY) * 0.5} ${x - 16} ${trapY - 12} ${x} ${trapY}`} />

          {/* Hard crimson lock barrier above the node */}
          <line x1={x - 56} y1={barrierY} x2={x + 56} y2={barrierY} className="drowning-lock-bar" data-strained={strain > 0.1 || blocked} />
          <path className="drowning-severed-ascent" d={`M${x} ${nodeY} C${x + 26} ${nodeY - 10} ${x + 24} ${barrierY + 6} ${x + 6} ${barrierY + 2}`} />

          {/* Concentric closing snare rings */}
          <g className="drowning-snare-rings" transform={`translate(${x}, ${trapY})`}>
            <circle r={Math.max(14, 22 - ringTighten + breath * 0.5)} className="snare-ring snare-ring--inner" />
            <circle r={Math.max(22, 38 - ringTighten + breath)} className="snare-ring snare-ring--mid" />
            <circle r={Math.max(30, 56 - ringTighten + breath * 1.4)} className="snare-ring snare-ring--outer" />
          </g>

          {/* Synchronizer probe unable to break the snare */}
          <g className="drowning-synchronizer">
            <path className="sync-reach" d={`M445 ${surfaceY} C415 ${(surfaceY + trapY) * 0.55} 372 ${trapY - 40} ${x + 70} ${trapY - 24}`} />
            <path className="sync-gap" d={`M${x + 70} ${trapY - 24} L${x + 10} ${trapY - 4}`} />
            <circle className="sync-tip" cx={x + 70} cy={trapY - 24} r="4" />
            <g className="sync-block" transform={`translate(${x + 70}, ${trapY - 24})`}>
              <line x1="-6" y1="-6" x2="6" y2="6" />
              <line x1="-6" y1="6" x2="6" y2="-6" />
            </g>
          </g>

          {/* Trapped Redactor node */}
          <circle cx={x} cy={nodeY} r="6.5" className="drowning-node-core" />
        </g>
      </DiagramSvg>

      <div className="study-overlay-labels" aria-hidden="true">
        <span className="study-label study-label--surface">{text.surface}</span>
        <span className="study-label study-label--sync">{text.synchronizer}</span>
      </div>
    </div>

    {interactive && (
      <div className="study-footer">
        <div className="study-actions">
          <button
            type="button"
            className="study-action-button study-action-button--crimson"
            onPointerDown={triggerBlockedImpulse}
            onClick={triggerBlockedImpulse}>
            {text.attemptButton}
          </button>
          <p className="study-status study-status--crimson" aria-live="polite">
            {blocked ? text.states.blocked : text.states.trapped}
          </p>
        </div>
        <p className="study-hint">{text.hint}</p>
      </div>
    )}
  </div>;
}
