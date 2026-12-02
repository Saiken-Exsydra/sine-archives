import { useEffect, useRef, type ReactNode } from 'react';
import { createOcean } from './ocean';
import { JohnDive } from './JohnDive';
import './dive.css';

export function Dive({ title, scrollCue, returnLink, active, reduced }: {
  title: string; scrollCue: string; returnLink: ReactNode; active: boolean; reduced: boolean;
}) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active || reduced) return;
    const passage = section.current!;
    const view = stage.current!;
    const painting = canvas.current!;
    const scroller = passage.closest<HTMLElement>('.academy-room')!;
    let visible = false;
    let frame = 0;
    let lastProgress = -1;
    let lastOcean = -1;
    let needsMeasure = true;
    const landmarks = [
      { target: passage.querySelector('[data-dive-chapter="entry"]')!, light: .37 },
      { target: passage.querySelector('[data-dive-chapter="strata"]')!, light: .65 },
      { target: passage.querySelector('[data-dive-chapter="limits"]')!, light: .89 },
    ];
    let stops: { top: number; light: number }[] = [];
    let lastWidth = 0;
    let lastHeight = 0;
    let attempted = false;
    let renderer: ReturnType<typeof createOcean> = null;

    function paint() {
      frame = 0;
      const width = view.clientWidth;
      const height = view.clientHeight;
      if (!width || !height) return;
      const traveled = scroller.scrollTop - passage.offsetTop;
      if (traveled <= -height) return;
      const distance = Math.max(1, passage.offsetHeight - height);
      const distanceNow = Math.min(distance, Math.max(0, traveled));
      const progress = distanceNow / distance;
      if (needsMeasure) {
        const top = passage.getBoundingClientRect().top;
        stops = [{ top: 0, light: 0 }, ...landmarks.filter(mark => mark.target).map(mark => ({
          top: mark.target.getBoundingClientRect().top - top, light: mark.light,
        })), { top: distance, light: 1 }];
        needsMeasure = false;
      }
      const nextStop = stops.findIndex(stop => stop.top > distanceNow);
      const from = stops[nextStop - 1];
      const to = stops[nextStop];
      const ocean = to ? from.light + (to.light - from.light) * (distanceNow - from.top) / (to.top - from.top) : 1;
      const resized = width !== lastWidth || height !== lastHeight;
      const moved = ocean !== lastOcean;
      if (!attempted) {
        attempted = true;
        renderer = createOcean(painting);
        renderer?.resize(width, height);
      } else if (resized) {
        renderer?.resize(width, height);
      }
      if (progress !== lastProgress) passage.style.setProperty('--dive-progress', String(progress));
      if (moved) passage.style.setProperty('--dive-ocean-progress', String(ocean));
      if (renderer && (moved || resized)) {
        renderer.draw(ocean);
        view.dataset.diveRenderer = 'canvas';
      }
      lastProgress = progress;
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
    passage.querySelectorAll('[data-dive-chapter]').forEach(chapter => resize.observe(chapter));
    observer.observe(passage);
    resize.observe(scroller);
    resize.observe(passage);
    if (passage.previousElementSibling) resize.observe(passage.previousElementSibling);
    scroller.addEventListener('scroll', schedule, { passive: true });
    document.addEventListener('visibilitychange', schedule);
    painting.addEventListener('webglcontextlost', loseContext);
    painting.addEventListener('webglcontextrestored', restoreContext);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      scroller.removeEventListener('scroll', schedule);
      document.removeEventListener('visibilitychange', schedule);
      painting.removeEventListener('webglcontextlost', loseContext);
      painting.removeEventListener('webglcontextrestored', restoreContext);
      renderer?.dispose();
      delete view.dataset.diveRenderer;
      passage.style.removeProperty('--dive-progress');
      passage.style.removeProperty('--dive-ocean-progress');
    };
  }, [active, reduced]);

  return <section ref={section} className="academy-dive" aria-labelledby="academy-dive-title" data-academy-dive>
    <div className="dive-environment" aria-hidden="true">
      <div ref={stage} className="dive-stage">
        <div className="dive-water" />
        <canvas ref={canvas} className="dive-ocean" />
        <div className="dive-seam" />
        <span className="dive-travel" />
      </div>
    </div>
    <div className="dive-entry">
      <h2 id="academy-dive-title" className="academy-title" tabIndex={-1}>{title}</h2>
      <p className="dive-cue"><span>{scrollCue}</span><span className="academy-arrow" aria-hidden="true" /></p>
    </div>
    <JohnDive />
    <div className="dive-exit">{returnLink}</div>
  </section>;
}

