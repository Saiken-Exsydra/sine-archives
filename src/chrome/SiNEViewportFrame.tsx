import { useEffect, useState, useSyncExternalStore } from 'react';
import { m, useMotionValue, useMotionValueEvent, useScroll, type MotionValue } from 'motion/react';
import { getAppHash, subscribeToAppHash } from '../systems/passage';
import { useMotionPreference } from '../motion/system';
import { useLocale } from '../site';
import { usePlayer } from '../soundtracks/Playback';
import { SiNECircularEmblem } from './SiNECircularEmblem';
import { resolveArchiveTelemetry } from './telemetry';
import { useFrameOverrides } from './frameState';
import { SiNEFocalTicks } from './markers';
import './chrome.css';

// A change of percentage should only render the digits, not the seal and markers.
function ScrollPercentage({ progress }: { progress: MotionValue<number> }) {
  const [percent, setPercent] = useState(() => Math.round(progress.get() * 100));
  useMotionValueEvent(progress, 'change', value => setPercent(Math.round(value * 100)));
  return <>{String(percent).padStart(2, '0')}%</>;
}

export function SiNEViewportFrame() {
  const hash = useSyncExternalStore(subscribeToAppHash, getAppHash);
  const locale = useLocale();
  const { sideLabel, focal, folio, statusOverride, refOverride, catOverride } = useFrameOverrides();
  const player = usePlayer();
  const reduced = useMotionPreference();
  const { scrollYProgress } = useScroll();
  const localProgress = useMotionValue(0);

  const telemetry = resolveArchiveTelemetry(hash, {
    locale,
    playing: Boolean(player?.playing),
  });

  useEffect(() => {
    let activeScroller: Element | null = null;

    const updateProgress = (value: number) => {
      const clamped = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
      localProgress.set(clamped);
    };

    const syncFromWindow = () => {
      const doc = document.documentElement;
      const max = Math.max(0, doc.scrollHeight - window.innerHeight);
      updateProgress(max > 0 ? window.scrollY / max : 0);
    };

    const syncFromScroller = () => {
      if (!activeScroller) {
        syncFromWindow();
        return;
      }
      const max = Math.max(0, activeScroller.scrollHeight - activeScroller.clientHeight);
      updateProgress(max > 0 ? activeScroller.scrollTop / max : 0);
    };

    const bindScroller = () => {
      const candidate =
        document.querySelector('.academy-room[data-active="true"], .dv-reading, .sh-reading') ??
        document.querySelector('.dossier-scroll');
      if (candidate === activeScroller) return;
      activeScroller?.removeEventListener('scroll', syncFromScroller);
      activeScroller = candidate;
      if (activeScroller) {
        activeScroller.addEventListener('scroll', syncFromScroller, { passive: true });
        syncFromScroller();
      } else {
        syncFromWindow();
      }
    };

    const unsubscribeScroll = scrollYProgress.on('change', (v) => {
      if (!activeScroller) updateProgress(v);
    });

    let bindFrame = 0;
    const scheduleBind = () => {
      if (!bindFrame) {
        bindFrame = requestAnimationFrame(() => {
          bindFrame = 0;
          bindScroller();
        });
      }
    };

    bindScroller();
    const observer = new MutationObserver(scheduleBind);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-active'] });
    window.addEventListener('resize', syncFromScroller, { passive: true });

    return () => {
      if (bindFrame) cancelAnimationFrame(bindFrame);
      unsubscribeScroll();
      observer.disconnect();
      activeScroller?.removeEventListener('scroll', syncFromScroller);
      window.removeEventListener('resize', syncFromScroller);
    };
  }, [hash, localProgress, scrollYProgress]);

  return (
    <div className="sine-viewport-frame" aria-hidden="true">
      <div className="sine-vf-corners sine-brackets" />
      <div className="sine-vf-top">
        <span>REF: {refOverride ?? telemetry.ref}</span>
        <span className="sine-vf-sep">//</span>
        <span>{catOverride ?? `CAT. ${telemetry.cat}`}</span>
      </div>
      <span className="sine-vf-edge-ticks sine-vf-edge-ticks--left sine-ticks-v" />
      <span className="sine-vf-edge-ticks sine-vf-edge-ticks--right sine-ticks-v" />
      {sideLabel && <span className="sine-vf-side mark-note">{sideLabel}</span>}
      {focal && <SiNEFocalTicks {...focal} locale={locale} />}
      <div className="sine-vf-bottom">
        <span className="sine-vf-status">
          <SiNECircularEmblem mode="seal" size={12} decorative />
          <span>{statusOverride ?? telemetry.status}</span>
        </span>
        <span className="sine-vf-calibration">
          <span className="sine-vf-code">{telemetry.indexCode}</span>
          <span className="sine-vf-track">
            <m.span
              className="sine-vf-indicator"
              style={{ scaleX: reduced ? 1 : localProgress }}
            />
          </span>
          <span className="sine-vf-code">{folio ?? <ScrollPercentage progress={localProgress} />}</span>
        </span>
      </div>
    </div>
  );
}
