import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { createOcean } from './ocean';
import { JohnDive } from './JohnDive';
import './dive.css';
import './lesson.css';

export function Dive({ title, scrollCue, returnLink, active, reduced, surface }: {
  title: string; scrollCue: string; returnLink: ReactNode; active: boolean; reduced: boolean;
  surface: RefObject<HTMLDivElement | null>;
}) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active || reduced) return;
    const passage = section.current!;
    const view = stage.current!;
    const painting = canvas.current!;
    const scroller = surface.current!;
    let visible = false;
    let frame = 0;
    let lastOcean = -1;
    let needsMeasure = true;
    const landmarks = [...passage.querySelectorAll<HTMLElement>('[data-dive-light]')];
    let stops: { top: number; light: number }[] = [];
    let lastWidth = 0;
    let lastHeight = 0;
    let attempted = false;
    let renderer: ReturnType<typeof createOcean> = null;

    function prepareOcean() {
      if (attempted) return;
      attempted = true;
      renderer = createOcean(painting);
    }

    function paint() {
      frame = 0;
      const width = view.clientWidth;
      const height = view.clientHeight;
      if (!width || !height) return;
      const traveled = scroller.scrollTop - passage.offsetTop;
      if (traveled <= -height) return;
      const distance = Math.max(1, passage.offsetHeight - height);
      const distanceNow = Math.min(distance, Math.max(0, traveled));
      if (needsMeasure) {
        const top = passage.getBoundingClientRect().top;
        const interior = landmarks.map(mark => ({
          top: mark.getBoundingClientRect().top - top, light: Number(mark.dataset.diveLight),
        })).filter(stop => stop.top > 0 && stop.top < distance);
        stops = [{ top: 0, light: 0 }, ...interior, { top: distance, light: 0 }];
        needsMeasure = false;
      }
      const nextStop = stops.findIndex(stop => stop.top > distanceNow);
      const from = stops[nextStop - 1];
      const to = stops[nextStop];
      const ocean = to ? from.light + (to.light - from.light) * (distanceNow - from.top) / (to.top - from.top) : 0;
      const resized = width !== lastWidth || height !== lastHeight;
      const moved = ocean !== lastOcean;
      prepareOcean();
      if (resized) renderer?.resize(width, height);
      if (moved) passage.style.setProperty('--dive-ocean-progress', String(ocean));
      if (renderer && (moved || resized)) {
        renderer.draw(ocean);
        view.dataset.diveRenderer = 'canvas';
      }
      lastOcean = ocean;
      lastWidth = width;
      lastHeight = height;
    }

    function schedule() {
      if (!visible || document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!frame) {
        frame = requestAnimationFrame(paint);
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
      lastWidth = 0;
      lastHeight = 0;
      schedule();
    }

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
    document.addEventListener('visibilitychange', schedule);
    painting.addEventListener('webglcontextlost', loseContext);
    painting.addEventListener('webglcontextrestored', restoreContext);
    // Compile offscreen so entering the Dive only needs to size and draw the canvas.
    const warm = () => { if (!document.hidden) prepareOcean(); };
    const idle = typeof window.requestIdleCallback === 'function';
    const warmup = idle ? window.requestIdleCallback(warm, { timeout: 400 }) : window.setTimeout(warm, 100);

    return () => {
      if (idle) window.cancelIdleCallback(warmup);
      else window.clearTimeout(warmup);
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      scroller.removeEventListener('scroll', schedule);
      document.removeEventListener('visibilitychange', schedule);
      painting.removeEventListener('webglcontextlost', loseContext);
      painting.removeEventListener('webglcontextrestored', restoreContext);
      renderer?.dispose();
      delete view.dataset.diveRenderer;
      passage.style.removeProperty('--dive-ocean-progress');
    };
  }, [active, reduced, surface]);

  return <section ref={section} className="academy-dive" aria-labelledby="academy-dive-title" data-academy-dive>
    <div className="dive-environment" aria-hidden="true">
      <div ref={stage} className="dive-stage">
        <div className="dive-water" />
        <canvas ref={canvas} className="dive-ocean" />
        <div className="dive-seam" />
      </div>
    </div>
    <JohnDive title={title} scrollCue={scrollCue} surface={surface} reduced={reduced} />
    <div className="dive-exit">{returnLink}</div>
  </section>;
}

