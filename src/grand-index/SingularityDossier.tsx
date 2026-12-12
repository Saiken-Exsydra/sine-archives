import { useEffect, useId, useRef, useState, type CSSProperties, type Ref } from 'react';
import { m, useIsPresent } from 'motion/react';
import { shortSlug } from '../chrome/telemetry';
import { usePublishFrameState } from '../chrome/frameState';
import type { Locale } from '../content';
import { motionTokens, useMotionPreference } from '../motion/system';
import { characterHref, type CharacterRoute } from './characters';
import { DossierControl } from './DossierSurface';

const transmissions = [
  null,
  '“You are reading the ink. I am the silence that keeps the page from tearing.”',
  '“Fold yourself down to a point and you wash up on the Shores, thinking you have reached the end. Charming, really. That is only where the water meets the paper.”',
  '“They say something vast lies past the edge—they call it the Archive. I hear the name and feel its weight, yet I cannot see it. A room never sees the house it sits inside.”',
  '“Still staring into the dot? Careful, friend. Look between the lines too long, and you may forget which side of the page you are standing on.”',
] as const;

const indices = [
  'NO RECORD · PAGE MARGIN',
  'MARGIN I · THE PAGE',
  'MARGIN II · THE SHORES',
  'MARGIN III · BEYOND SIGHT',
  'MARGIN IV · BETWEEN THE LINES',
] as const;

export function SingularityDossier({ character, section, locale, closeRef }: CharacterRoute & {
  locale: Locale;
  closeRef: Ref<HTMLAnchorElement>;
}) {
  const pt = locale === 'pt-br';
  const present = useIsPresent();
  usePublishFrameState(present ? { statusOverride: 'ANOMALY // SINGULARITY' } : undefined);
  const reduced = useMotionPreference();
  const filterId = useId().replace(/:/g, '');
  const surfaceRef = useRef<HTMLElement>(null);
  const [stage, setStage] = useState(0);
  const retracted = { '--dossier-cut': '100%' };

  useEffect(() => {
    const surface = surfaceRef.current;
    if (!surface || reduced) return;
    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    function tick() {
      raf = 0;
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      surface!.style.setProperty('--gx', currentX.toFixed(2) + 'px');
      surface!.style.setProperty('--gy', currentY.toFixed(2) + 'px');
      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        raf = requestAnimationFrame(tick);
      }
    }

    function onMove(event: PointerEvent) {
      if (event.pointerType === 'touch') return;
      const rect = surface!.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      targetX = Math.max(-1, Math.min(1, nx)) * 16;
      targetY = Math.max(-1, Math.min(1, ny)) * 12;
      if (!raf) raf = requestAnimationFrame(tick);
    }

    function onLeave() {
      targetX = 0;
      targetY = 0;
      if (!raf) raf = requestAnimationFrame(tick);
    }

    surface.addEventListener('pointermove', onMove, { passive: true });
    surface.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      surface.removeEventListener('pointermove', onMove);
      surface.removeEventListener('pointerleave', onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced]);

  const message = transmissions[stage];
  const coordinate = indices[stage];

  return <>
    <m.div className="dossier-close-station" inert={!present}
      initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : motionTokens.control, ease: motionTokens.ease }}>
      <DossierControl className="dossier-close singularity-control" ref={closeRef} href={characterHref(character.id, section)} glyph="singularity">
        {pt ? 'Fechar Dossiê' : 'Close Dossier'}
      </DossierControl>
    </m.div>
    <m.section
      ref={surfaceRef}
      className="dossier-surface singularity-surface"
      aria-labelledby="dossier-name"
      data-stage={stage}
      inert={!present}
      initial={reduced ? false : retracted}
      animate={{ '--dossier-cut': '0%' }}
      exit={retracted}
      transition={{ duration: reduced ? 0 : motionTokens.settle, ease: motionTokens.ease }}
      onKeyDown={event => {
        if (event.key === 'Escape' && closeRef && 'current' in closeRef && closeRef.current) {
          event.preventDefault();
          closeRef.current.click();
        }
      }}
    >
      <svg className="singularity-filters" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <filter id={filterId} x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence type="fractalNoise" baseFrequency="0.008 0.022" numOctaves="2" seed="7" result="noise"/>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={18 + stage * 6} xChannelSelector="R" yChannelSelector="G"/>
          </filter>
        </defs>
      </svg>

      {/* Distorted page layers: warped book lines, folded margins, gravitational shear */}
      <div className="singularity-page-warp" aria-hidden="true"
        style={reduced ? undefined : { filter: `url(#${filterId})` }}>
        <div className="singularity-ruled-lines"/>
        <div className="singularity-redactions">
          <span style={{ '--row': '18%', '--span': '24%', '--shift': '-18%' } as CSSProperties}/>
          <span style={{ '--row': '26%', '--span': '14%', '--shift': '22%' } as CSSProperties}/>
          <span style={{ '--row': '38%', '--span': '19%', '--shift': '-26%' } as CSSProperties}/>
          <span style={{ '--row': '63%', '--span': '21%', '--shift': '24%' } as CSSProperties}/>
          <span style={{ '--row': '74%', '--span': '16%', '--shift': '-20%' } as CSSProperties}/>
          <span style={{ '--row': '83%', '--span': '11%', '--shift': '16%' } as CSSProperties}/>
        </div>
        <div className="singularity-margin-rules"/>
      </div>

      <div className="singularity-layout">
        <header className="dossier-mast singularity-mast">
          <div className="singularity-register mark-meta" aria-hidden="true">
            <s>REF: SINE-DOS-{shortSlug(character.id)}</s> · Anomaly · Singularity · Dossier · Not filed
          </div>
          <span className="exam-label">Index Discrepancy · Unreadable Record</span>
          <h1 id="dossier-name" data-ghost={character.name}>{character.name}</h1>
        </header>

        <div className="singularity-chamber">
          {/* Gravitational concentric horizon field aligned to the exact center of the dot */}
          <div className="singularity-field" aria-hidden="true">
            <span className="singularity-orbit singularity-orbit-outer"/>
            <span className="singularity-orbit singularity-orbit-mid"/>
            <span className="singularity-orbit singularity-orbit-inner"/>
            <span className="singularity-axis singularity-axis-h"/>
            <span className="singularity-axis singularity-axis-v"/>
          </div>

          <button
            type="button"
            className="singularity-core-button"
            aria-label={stage === 0
              ? 'Inspect the singularity between the lines'
              : `Inspect deeper into the margin (${stage} of 4)`}
            aria-describedby="singularity-whisper"
            onClick={() => setStage(current => (current + 1) % transmissions.length)}
          >
            <span className="singularity-lensing" aria-hidden="true"/>
            <span className="singularity-shear" aria-hidden="true"/>
            <span className="singularity-photon" aria-hidden="true"/>
            <span className="singularity-dot" aria-hidden="true"/>
          </button>

          <div className="singularity-whisper" id="singularity-whisper" role="status" aria-live="polite">
            <span className="singularity-coord">{coordinate}</span>
            {message && <p className="singularity-line" key={stage}>{message}</p>}
          </div>
        </div>

        <footer className="singularity-telemetry" aria-hidden="true">
          <span>PAGE · UNINDEXED</span>
          <span>SYNTAX · NATIVE</span>
          <span>DEPTH · N/A</span>
          <span>MARGIN · HELD</span>
        </footer>
      </div>
    </m.section>
  </>;
}
