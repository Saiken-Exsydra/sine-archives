import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { useLocale } from '../../site';
import { DiveAtmosphereProvider, useDiveAtmosphere } from '../illustrations/dive-atmosphere';
import { createOcean } from './ocean';
import { JohnDive } from './JohnDive';
import './dive.css';
import './lesson.css';

type DiveProps = {
  title: string; scrollCue: string; returnLink: ReactNode; active: boolean; reduced: boolean;
  surface: RefObject<HTMLDivElement | null>;
};

function DivePassage({ title, scrollCue, returnLink, active, reduced, surface }: DiveProps) {
  const pt = useLocale() === 'pt-br';
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const atmosphere = useDiveAtmosphere();

  useEffect(() => {
    const passage = section.current;
    if (!passage || !atmosphere) return;
    const syncTone = (tone: string) => { passage.dataset.diveTone = tone; };
    syncTone(atmosphere.getState().tone);
    return atmosphere.subscribe(next => syncTone(next.tone));
  }, [atmosphere]);

  useEffect(() => {
    if (!active || reduced) return;
    const passage = section.current!;
    const view = stage.current!;
    const painting = canvas.current!;
    const scroller = surface.current!;
    let visible = false;
    let frame = 0;
    let lastOcean = -1;
    let diagramMood = atmosphere?.getState().mood ?? 0;
    let diagramTone = atmosphere?.getState().tone ?? 'shallow';
    let currentMood = diagramMood;
    let lastMood = -1;
    let lastStrata = -1;
    let lastTone: string = diagramTone;
    let needsMeasure = true;
    const landmarks = [...passage.querySelectorAll<HTMLElement>('[data-dive-light]')];
    type Stop = { top: number; light: number; mood: number; strata: number };
    let stops: Stop[] = [];
    let lastWidth = 0;
    let lastHeight = 0;
    let attempted = false;
    let renderer: ReturnType<typeof createOcean> = null;

    // Elastic "Shores" overscroll state at the absolute bottom of the Dive.
    let rawPull = 0;
    let pulling = false;
    let currentBreach = 0;
    let lastBreach = -1;
    let breachVel = 0;
    let releaseTimer = 0;
    let touchLastY = 0;
    let touching = false;

    function prepareOcean() {
      if (attempted) return;
      attempted = true;
      renderer = createOcean(painting);
    }

    function isAtBottom() {
      return scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4;
    }

    function releasePull() {
      window.clearTimeout(releaseTimer);
      releaseTimer = 0;
      pulling = false;
      rawPull = 0;
      schedule();
    }

    function pushBreach(delta: number, autoReleaseMs: number) {
      if (delta <= 0) return;
      rawPull = Math.min(420, rawPull + delta);
      pulling = true;
      window.clearTimeout(releaseTimer);
      if (autoReleaseMs > 0) {
        releaseTimer = window.setTimeout(releasePull, autoReleaseMs);
      }
      schedule();
    }

    function paint() {
      frame = 0;
      const width = view.clientWidth;
      const height = view.clientHeight;
      if (!width || !height) return;
      const traveled = scroller.scrollTop - passage.offsetTop;
      if (traveled <= -height) return;
      const distance = Math.max(1, passage.offsetHeight - height);
      const distanceNow = traveled >= distance - 1 ? distance : Math.min(distance, Math.max(0, traveled));
      if (needsMeasure) {
        const top = passage.getBoundingClientRect().top;
        const allStops: Stop[] = landmarks.map(mark => ({
          top: mark.getBoundingClientRect().top - top,
          light: Number(mark.dataset.diveLight ?? 0),
          mood: Number(mark.dataset.diveMood ?? 0),
          strata: Number(mark.dataset.diveStrata ?? 0),
        })).filter(stop => stop.top > 0);
        const interior = allStops.filter(stop => stop.top < distance);
        const tail = allStops[allStops.length - 1] ?? { light: 0, mood: 0, strata: 0 };
        stops = [
          { top: 0, light: 0, mood: 0, strata: 0 },
          ...interior,
          { top: distance, light: tail.light, mood: tail.mood, strata: tail.strata },
        ];
        needsMeasure = false;
      }
      const nextStop = stops.findIndex(stop => stop.top > distanceNow);
      const from = nextStop > 0 ? stops[nextStop - 1] : nextStop === 0 ? stops[0] : stops[stops.length - 1];
      const to = nextStop > 0 ? stops[nextStop] : undefined;
      const span = to ? Math.max(1, to.top - from.top) : 1;
      const t = to ? (distanceNow - from.top) / span : 0;
      const ocean = to ? from.light + (to.light - from.light) * t : from.light;
      const scrollMood = to ? from.mood + (to.mood - from.mood) * t : from.mood;
      const strata = to ? from.strata + (to.strata - from.strata) * t : from.strata;

      const targetMood = scrollMood > 0.02 ? scrollMood : diagramMood;
      const targetTone = scrollMood > 0.02
        ? (scrollMood >= 2.45 ? 'void' : scrollMood >= 1.45 ? 'abyssal' : scrollMood >= 0.5 ? 'deep' : 'shallow')
        : diagramTone;
      if (targetTone !== lastTone) {
        passage.dataset.diveTone = targetTone;
        lastTone = targetTone;
      }

      const moodDelta = targetMood - currentMood;
      const moodSettling = Math.abs(moodDelta) > 0.002;
      currentMood = moodSettling ? currentMood + moodDelta * 0.16 : targetMood;

      // Elastic overscroll update
      let breachSettling = false;
      if (pulling && rawPull > 0) {
        const targetBreach = 1 - Math.exp(-rawPull / 165);
        const delta = targetBreach - currentBreach;
        currentBreach += delta * 0.34;
        breachVel = delta * 0.25;
        breachSettling = Math.abs(delta) > 0.002;
      } else if (currentBreach > 0.001 || Math.abs(breachVel) > 0.001) {
        breachVel = (breachVel - currentBreach * 0.24) * 0.72;
        currentBreach += breachVel;
        if (currentBreach <= 0.002 && Math.abs(breachVel) <= 0.003) {
          currentBreach = 0;
          breachVel = 0;
        } else {
          if (currentBreach < 0) {
            currentBreach = 0;
            breachVel = 0;
          }
          breachSettling = currentBreach > 0;
        }
      }

      const resized = width !== lastWidth || height !== lastHeight;
      const moved = ocean !== lastOcean;
      const strataChanged = Math.abs(strata - lastStrata) > 0.0005;
      const tinted = Math.abs(currentMood - lastMood) > 0.0005;
      const breached = Math.abs(currentBreach - lastBreach) > 0.0005 || resized;
      prepareOcean();
      if (resized) renderer?.resize(width, height);
      if (moved) passage.style.setProperty('--dive-ocean-progress', String(ocean));
      if (strataChanged) passage.style.setProperty('--dive-strata-progress', String(strata));
      if (breached) {
        passage.style.setProperty('--dive-breach', currentBreach.toFixed(4));
        passage.style.setProperty('--dive-breach-shift', Math.round(currentBreach * Math.min(height * 0.22, 195)) + 'px');
        passage.dataset.diveBreach = currentBreach > 0.02 ? currentBreach.toFixed(2) : '0';
      }
      if (renderer && (moved || resized || tinted || strataChanged || breached)) {
        renderer.draw(ocean, currentMood, strata, currentBreach);
        view.dataset.diveRenderer = 'canvas';
      }
      lastOcean = ocean;
      lastMood = currentMood;
      lastStrata = strata;
      lastBreach = currentBreach;
      lastWidth = width;
      lastHeight = height;
      if ((moodSettling || breachSettling) && visible && !document.hidden) schedule();
    }

    function schedule() {
      if (!visible || document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!frame) {
        frame = requestAnimationFrame(paint);
      }
    }

    function onWheel(event: WheelEvent) {
      if (!visible) return;
      if (isAtBottom() && event.deltaY > 0) {
        event.preventDefault();
        pushBreach(event.deltaY * 0.52, 170);
      } else if (rawPull > 0 && event.deltaY < 0) {
        event.preventDefault();
        rawPull = Math.max(0, rawPull + event.deltaY * 0.85);
        if (rawPull === 0) releasePull();
        else schedule();
      }
    }

    function onTouchStart(event: TouchEvent) {
      if (!visible || event.touches.length !== 1) return;
      touching = true;
      touchLastY = event.touches[0].clientY;
    }

    function onTouchMove(event: TouchEvent) {
      if (!touching || !visible || event.touches.length !== 1) return;
      const y = event.touches[0].clientY;
      const dy = touchLastY - y;
      touchLastY = y;
      if (isAtBottom() && dy > 0) {
        event.preventDefault();
        pushBreach(dy * 0.9, 0);
      } else if (rawPull > 0 && dy < 0) {
        event.preventDefault();
        rawPull = Math.max(0, rawPull + dy * 1.1);
        if (rawPull === 0) releasePull();
        else schedule();
      }
    }

    function onTouchEnd() {
      if (!touching) return;
      touching = false;
      if (pulling || rawPull > 0) releasePull();
    }

    function onKeyDown(event: KeyboardEvent) {
      if (!visible) return;
      if ((event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ') && isAtBottom()) {
        if (event.target instanceof HTMLElement && event.target.closest('button, input, select, textarea, a')) return;
        pushBreach(event.key === 'ArrowDown' ? 95 : 155, 220);
      }
    }

    function loseContext(event: Event) {
      event.preventDefault();
      renderer?.dispose();
      renderer = null;
      delete view.dataset.diveRenderer;
    }

    function restoreContext() {
      attempted = false;
      lastOcean = -1;
      lastMood = -1;
      lastStrata = -1;
      lastBreach = -1;
      lastWidth = 0;
      lastHeight = 0;
      schedule();
    }

    const unsubscribeAtmosphere = atmosphere?.subscribe(next => {
      diagramMood = next.mood;
      diagramTone = next.tone;
      schedule();
    });

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }, { root: scroller });
    const resize = new ResizeObserver(() => {
      needsMeasure = true;
      schedule();
    });
    landmarks.forEach(mark => resize.observe(mark));
    observer.observe(passage);
    resize.observe(scroller);
    resize.observe(passage);
    if (passage.previousElementSibling) resize.observe(passage.previousElementSibling);
    scroller.addEventListener('scroll', schedule, { passive: true });
    scroller.addEventListener('wheel', onWheel, { passive: false });
    scroller.addEventListener('touchstart', onTouchStart, { passive: true });
    scroller.addEventListener('touchmove', onTouchMove, { passive: false });
    scroller.addEventListener('touchend', onTouchEnd, { passive: true });
    scroller.addEventListener('touchcancel', onTouchEnd, { passive: true });
    scroller.addEventListener('keydown', onKeyDown);
    document.addEventListener('visibilitychange', schedule);
    painting.addEventListener('webglcontextlost', loseContext);
    painting.addEventListener('webglcontextrestored', restoreContext);
    // Compile offscreen so entering the Dive only needs to size and draw the canvas.
    const warm = () => { if (!document.hidden) prepareOcean(); };
    const idle = typeof window.requestIdleCallback === 'function';
    const warmup = idle ? window.requestIdleCallback(warm, { timeout: 400 }) : window.setTimeout(warm, 100);

    return () => {
      unsubscribeAtmosphere?.();
      window.clearTimeout(releaseTimer);
      if (idle) window.cancelIdleCallback(warmup);
      else window.clearTimeout(warmup);
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      scroller.removeEventListener('scroll', schedule);
      scroller.removeEventListener('wheel', onWheel);
      scroller.removeEventListener('touchstart', onTouchStart);
      scroller.removeEventListener('touchmove', onTouchMove);
      scroller.removeEventListener('touchend', onTouchEnd);
      scroller.removeEventListener('touchcancel', onTouchEnd);
      scroller.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', schedule);
      painting.removeEventListener('webglcontextlost', loseContext);
      painting.removeEventListener('webglcontextrestored', restoreContext);
      renderer?.dispose();
      delete view.dataset.diveRenderer;
      delete passage.dataset.diveBreach;
      passage.style.removeProperty('--dive-ocean-progress');
      passage.style.removeProperty('--dive-strata-progress');
      passage.style.removeProperty('--dive-breach');
      passage.style.removeProperty('--dive-breach-shift');
    };
  }, [active, reduced, surface, atmosphere]);

  return <section ref={section} className="academy-dive" aria-labelledby="academy-dive-title" data-academy-dive data-dive-breach="0">
    <div className="dive-environment" aria-hidden="true">
      <div ref={stage} className="dive-stage">
        <div className="dive-water" />
        <canvas ref={canvas} className="dive-ocean" />
        <div className="dive-seam" />
        <div className="dive-shores-breach">
          <div className="dive-shores-breach-inner">
            <span className="dive-shores-breach-tag">{pt ? 'AS MARGENS' : 'THE SHORES'}</span>
            <span className="dive-shores-breach-whisper">{pt ? 'ALÉM DOS ESTRATOS · FORA DO DIVE' : 'BEYOND THE STRATA · NOT PART OF THE DIVE'}</span>
          </div>
        </div>
      </div>
    </div>
    <div className="dive-content-shell">
      <JohnDive title={title} scrollCue={scrollCue} surface={surface} reduced={reduced} />
      <div className="dive-exit">{returnLink}</div>
    </div>
  </section>;
}

export function Dive(props: DiveProps) {
  return <DiveAtmosphereProvider>
    <DivePassage {...props} />
  </DiveAtmosphereProvider>;
}
