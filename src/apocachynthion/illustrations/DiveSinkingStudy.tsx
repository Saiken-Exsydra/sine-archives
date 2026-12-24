import { useEffect, useId, useRef, useState, type PointerEvent } from 'react';
import { PublicationImage } from '../../images/publication';
import { syncRelations, type SyncRelationId } from '../synchronization';
import { useMotionPreference } from '../../motion/system';
import { useLocale } from '../../site';
import { DiagramSvg } from './AcademyFigure';
import './dive-studies.css';

/**
 * Flip to false to cleanly deactivate the climb/pull interaction
 * while keeping the animated Sinking visual intact.
 */
export const ENABLE_SINKING_INTERACTION = true;

const copy = {
  en: {
    label: 'Sinking: slipping below your Anchor',
    description: 'Flowing downward currents pull a Redactor past their intended Shallow stop. Climbing back past the Anchor ring recovers the ascent to the surface.',
    surface: 'SURFACE',
    anchorStop: 'ANCHOR STOP · SHALLOW',
    synchronizer: 'SYNCHRONIZER LINE',
    syncHeading: 'Synchronization',
    syncGroupLabel: 'Compare Anchor Line relationships',
    holdButton: 'Hold or drag up to climb',
    resetButton: 'Slip back down',
    hint: 'Drag the node upward or hold the control — let go early and the current pulls you back down.',
    states: {
      drifting: 'Current pulling downward · way back is still open',
      climbing: 'Climbing against the current · reach the Anchor ring',
      recovered: 'Back on your Anchor · you made it up',
    },
  },
  'pt-br': {
    label: 'Sinking · A corrente leva você além da Anchor',
    description: 'A corrente puxa o Redactor além do ponto em que ele queria parar, na faixa rasa. Quando ele consegue subir até o anel da Anchor, o caminho pra superfície se abre de novo.',
    surface: 'SUPERFÍCIE',
    anchorStop: 'PARADA DA ANCHOR · SHALLOW',
    synchronizer: 'LINHA DO SYNCHRONIZER',
    syncHeading: 'Sincronização',
    syncGroupLabel: 'Compare as conexões entre as linhas das Anchors',
    holdButton: 'Segure ou arraste para subir',
    resetButton: 'Deslizar de novo',
    hint: 'Arraste o ponto pra cima ou segure o botão. Se soltar cedo demais, a corrente puxa você de volta.',
    states: {
      drifting: 'A corrente puxa pra baixo · ainda dá pra voltar',
      climbing: 'Subindo contra a corrente · alcance o anel da Anchor',
      recovered: 'De volta à Anchor · você conseguiu subir',
    },
  },
} as const;

const CATCH_THRESHOLD = 0.72;
const SURFACE_Y = 44;
const ANCHOR_Y = 114;
const DEEP_Y = 278;

export function DiveSinkingStudy({ interactive = ENABLE_SINKING_INTERACTION }: { interactive?: boolean }) {
  const locale = useLocale();
  const text = copy[locale];
  const relations = syncRelations[locale];
  const reduced = useMotionPreference();
  const maskId = useId();
  const stageRef = useRef<HTMLDivElement>(null);

  const [progress, setProgress] = useState(0);
  const [recovered, setRecovered] = useState(false);
  const [holding, setHolding] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [phase, setPhase] = useState(0);
  const [relation, setRelation] = useState<SyncRelationId>('correspondence');

  const progressRef = useRef(0);
  const holdingRef = useRef(false);
  const draggingRef = useRef(false);
  const recoveredRef = useRef(false);
  const dragStartRef = useRef({ y: 0, progress: 0 });
  const didDragMoveRef = useRef(false);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);
  useEffect(() => {
    recoveredRef.current = recovered;
  }, [recovered]);

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhase(prev => (prev + dt * 1.35) % (Math.PI * 20));

      if (interactive && !recoveredRef.current) {
        let next = progressRef.current;
        if (holdingRef.current) {
          next = Math.min(1, next + dt * 0.88);
          if (next >= CATCH_THRESHOLD) {
            progressRef.current = 1;
            recoveredRef.current = true;
            holdingRef.current = false;
            setHolding(false);
            setProgress(1);
            setRecovered(true);
          } else {
            progressRef.current = next;
            setProgress(next);
          }
        } else if (!draggingRef.current && next > 0.001) {
          next = Math.max(0, next - dt * 0.56);
          progressRef.current = next;
          setProgress(next);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [interactive, reduced]);

  function finishRecovery() {
    progressRef.current = 1;
    recoveredRef.current = true;
    holdingRef.current = false;
    draggingRef.current = false;
    setHolding(false);
    setDragging(false);
    setProgress(1);
    setRecovered(true);
  }

  function resetStudy() {
    progressRef.current = 0;
    recoveredRef.current = false;
    holdingRef.current = false;
    draggingRef.current = false;
    setHolding(false);
    setDragging(false);
    setProgress(0);
    setRecovered(false);
  }

  function startHold() {
    if (!interactive || recoveredRef.current || reduced) return;
    holdingRef.current = true;
    setHolding(true);
  }

  function stopHold() {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    setHolding(false);
  }

  function stepClimb() {
    if (!interactive || recoveredRef.current) return;
    if (reduced) {
      finishRecovery();
      return;
    }
    const next = Math.min(1, progressRef.current + 0.38);
    if (next >= CATCH_THRESHOLD) {
      finishRecovery();
    } else {
      progressRef.current = next;
      setProgress(next);
    }
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!interactive || recoveredRef.current) return;
    if ((event.target as HTMLElement).closest('button')) return;
    draggingRef.current = true;
    didDragMoveRef.current = false;
    setDragging(true);
    dragStartRef.current = { y: event.clientY, progress: progressRef.current };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current || !stageRef.current || recoveredRef.current) return;
    const height = Math.max(140, stageRef.current.clientHeight);
    const dy = dragStartRef.current.y - event.clientY;
    if (Math.abs(dy) > 4) didDragMoveRef.current = true;
    const next = Math.max(0, Math.min(1, dragStartRef.current.progress + (dy / (height * 0.56))));
    if (next >= CATCH_THRESHOLD) {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      finishRecovery();
      return;
    }
    progressRef.current = next;
    setProgress(next);
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  const x = 250;
  const nodeY = recovered ? SURFACE_Y : DEEP_Y - (DEEP_Y - SURFACE_Y) * (progress * 0.84);
  const driftOffset = Math.sin(phase) * (recovered ? 1.5 : 4.5);
  const stateKey = recovered ? 'recovered' : holding || dragging || progress > 0.04 ? 'climbing' : 'drifting';
  const activeSync = relations.find(stage => stage.id === relation) ?? relations[0];

  // Build smooth animated current ribbons
  const ribbonOffsets = [-115, -52, 58, 128];
  const ribbons = ribbonOffsets.map((dx, index) => {
    const baseX = x + dx;
    const p = phase + index * 1.4;
    const w1 = Math.sin(p) * 10;
    const w2 = Math.cos(p * 0.8) * 11;
    return `M${baseX + w1} 44 C${baseX - w2} 140 ${baseX + w1} 235 ${baseX - w2} 348`;
  });

  const motes = [0, 1, 2, 3, 4, 5].map(i => {
    const mx = 145 + ((i * 73) % 270) + Math.sin(phase + i) * 6;
    const my = 62 + (((i * 57) + phase * 26) % 275);
    return { x: mx, y: my, r: i % 2 === 0 ? 1.8 : 1.2 };
  });

  const syncTipX = x + (relation === 'correspondence' ? 40 : 8);
  const syncTipY = nodeY + driftOffset;

  return <div
    className="dive-water-study dive-sinking-study"
    data-sinking-state={stateKey}
    data-sync-stage={relation}>
    <div
      ref={stageRef}
      className={'study-canvas-wrap' + (interactive ? ' study-canvas-wrap--interactive' : '')}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}>
      <DiagramSvg viewBox="0 0 600 370" preserveAspectRatio="xMidYMid meet" label={text.label} description={text.description}>
        <defs>
          <linearGradient id={maskId + '-v'} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#000" />
            <stop offset="10%" stopColor="#fff" />
            <stop offset="84%" stopColor="#fff" />
            <stop offset="100%" stopColor="#000" />
          </linearGradient>
          <linearGradient id={maskId + '-h'} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#000" />
            <stop offset="12%" stopColor="#fff" />
            <stop offset="88%" stopColor="#fff" />
            <stop offset="100%" stopColor="#000" />
          </linearGradient>
          <mask id={maskId}>
            <rect width="600" height="370" fill={`url(#${maskId}-v)`} />
            <rect width="600" height="370" fill={`url(#${maskId}-h)`} style={{ mixBlendMode: 'multiply' }} />
          </mask>
        </defs>

        <g mask={`url(#${maskId})`}>
          {/* Surface shimmer */}
          <path
            className="study-surface-wave"
            d={`M20 ${SURFACE_Y} C120 ${SURFACE_Y - 8 + Math.sin(phase) * 3} 240 ${SURFACE_Y + 8 - Math.sin(phase) * 3} 360 ${SURFACE_Y} S510 ${SURFACE_Y - 6} 580 ${SURFACE_Y}`}
          />

          {/* Flowing downward current ribbons */}
          <g className="sinking-currents">
            {ribbons.map((d, i) => <path key={i} d={d} />)}
          </g>

          {/* Drifting particles */}
          <g className="sinking-motes">
            {motes.map((m, i) => <circle key={i} cx={m.x} cy={m.y} r={m.r} />)}
          </g>

          {/* Anchor Line & Shallow target ring */}
          <line x1={x} y1={SURFACE_Y} x2={x} y2={ANCHOR_Y} className="study-anchor-line" />
          <line x1={80} y1={ANCHOR_Y} x2={520} y2={ANCHOR_Y} className="study-band-line" />
          <circle cx={x} cy={ANCHOR_Y} r="12" className="study-anchor-ring" data-caught={recovered || progress >= CATCH_THRESHOLD * 0.9} />

          {/* Slip path from Anchor stop into Deep water */}
          <path
            className="study-slip-trail"
            d={`M${x} ${ANCHOR_Y + 12} C${x + 18} ${ANCHOR_Y + 56} ${x - 14} ${DEEP_Y - 48} ${x} ${DEEP_Y}`}
          />

          {/* Separate, braided, or connected Anchor Lines */}
          <g className="sinking-synchronizer" opacity={recovered ? 0.18 : 0.86}>
            <path className="sync-primary-line" d={`M505 152 C432 162 372 204 ${syncTipX} ${syncTipY}`} />
            {relation === 'interrelation' && (
              <path
                className="sync-interrelation-line"
                d={`M505 152 C448 208 382 146 ${syncTipX} ${syncTipY}`}
              />
            )}
            {relation === 'convergence' && (
              <path
                className="sync-convergence-diamond"
                d={`M${syncTipX} ${syncTipY - 8} L${syncTipX + 8} ${syncTipY} L${syncTipX} ${syncTipY + 8} L${syncTipX - 8} ${syncTipY} Z`}
              />
            )}
            <circle cx={syncTipX} cy={syncTipY} r={relation === 'convergence' ? 3.5 : 3} />
          </g>

          {/* Return arc when recovered or non-interactive */}
          {(recovered || !interactive) && (
            <g className="study-return-arc">
              <path d={`M${x} ${DEEP_Y} C${x + 74} ${DEEP_Y - 42} ${x + 74} ${SURFACE_Y + 46} ${x + 36} ${SURFACE_Y}`} />
              <path d={`M${x + 26} ${SURFACE_Y + 11} L${x + 36} ${SURFACE_Y} L${x + 48} ${SURFACE_Y + 9}`} />
            </g>
          )}

          {/* Redactor node + breathing halo */}
          <g transform={`translate(${recovered ? x + 36 : x}, ${nodeY + (recovered ? 0 : driftOffset)})`}>
            <circle r={recovered ? 16 : 22 + Math.sin(phase * 1.4) * 2.5} className="study-node-halo" />
            <circle r="34" className="study-node-halo study-node-halo--outer" />
            <circle r="6.5" className="study-node-core" />
          </g>
        </g>
      </DiagramSvg>

      <div className="study-overlay-labels" aria-hidden="true">
        <span className="study-label study-label--surface">{text.surface}</span>
        <span className="study-label study-label--anchor">{text.anchorStop}</span>
        <span className="study-label study-label--sync">{relation === 'convergence' ? text.synchronizer : activeSync.name}</span>
      </div>
    </div>

    {interactive && (
      <div className="study-footer">
        <div className="study-actions">
          {!recovered ? (
            <button
              key="climb"
              type="button"
              className="study-action-button"
              data-holding={holding}
              onPointerDown={startHold}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              onKeyDown={e => {
                if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) startHold();
              }}
              onKeyUp={e => {
                if (e.key === ' ' || e.key === 'Enter') stopHold();
              }}
              onClick={() => {
                if (reduced) finishRecovery();
                else if (progressRef.current < CATCH_THRESHOLD) stepClimb();
              }}>
              {text.holdButton}
            </button>
          ) : (
            <button key="reset" type="button" className="study-action-button" onClick={resetStudy}>
              {text.resetButton}
            </button>
          )}
          <p className="study-status" aria-live="polite">{text.states[stateKey]}</p>
        </div>
        <p className="study-hint">{text.hint}</p>
      </div>
    )}

    <div className="sync-notation-strip" data-active-stage={relation}>
      <div className="sync-notation-header">
        <span className="sync-notation-kicker">{text.syncHeading}</span>
        <span className="sync-notation-step">{activeSync.code} // {activeSync.name}</span>
      </div>
      <div className="sync-notation-grid sine-toggles" role="group" aria-label={text.syncGroupLabel}>
        {relations.map(stage => {
          const selected = stage.id === relation;
          return (
            <button
              key={stage.id}
              type="button"
              className="sync-notation-item"
              data-sync-id={stage.id}
              data-selected={selected}
              aria-pressed={selected}
              onClick={() => setRelation(stage.id)}>
              <span className="sync-notation-glyph" aria-hidden="true">
                <PublicationImage
                  asset={stage.asset}
                  alt=""
                  sizes="56px"
                  className="academy-monochrome-mark"
                />
              </span>
              <span className="sync-notation-meta">
                <span className="sync-notation-code">{stage.code}</span>
                <span className="sync-notation-name">{stage.name}</span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="sync-notation-readout" aria-live="polite">
        {activeSync.summary}
      </p>
    </div>
  </div>;
}
