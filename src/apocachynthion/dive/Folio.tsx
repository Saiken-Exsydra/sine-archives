import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  type PointerEvent,
  type ReactNode,
  type Ref,
  type HTMLAttributes,
} from 'react';
import { useLocale } from '../../site';
import { AcademyFigure } from '../illustrations/AcademyFigure';
import { cutaway } from './engraving';
import type { DiveLessonId } from './curriculum';

export const FolioContext = createContext({ active: false, reduced: true, getPrint: cutaway });

// All four water plates share one immutable engraved background at a given
// viewport size. Keep only the last size, scoped to the mounted lesson.
export function createPrintCache() {
  let image: HTMLCanvasElement | undefined;
  let width = 0,
    height = 0;
  return (w: number, h: number) => {
    if (!image || w !== width || h !== height) {
      image = cutaway(w, h);
      width = w;
      height = h;
    }
    return image;
  };
}
type Frame = (
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  dt: number,
  t: number,
  reduced: boolean,
) => void | boolean;
type Prepare = (w: number, h: number) => void;

// Layout work and static hatching run only for a visible plate. Reduced motion
// paints on input and immediately settles each illustration.
export function usePainting(draw: Frame, prepare?: Prepare) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { active, reduced } = useContext(FolioContext);
  const handlers = useRef({ draw, prepare });
  const invalidate = useRef(() => {});
  useLayoutEffect(() => {
    handlers.current = { draw, prepare };
    invalidate.current();
  });
  useEffect(() => {
    const el = canvas.current;
    if (!active || !el) return;
    const c = el.getContext('2d');
    if (!c) return;
    let near = false,
      raf = 0,
      last = 0,
      time = 0,
      w = 0,
      h = 0,
      dirty = true;
    const schedule = () => {
      if (near && !document.hidden && !raf) raf = requestAnimationFrame(paint);
    };
    const paint = (now: number) => {
      raf = 0;
      if (dirty) {
        dirty = false;
        w = el.clientWidth;
        h = el.clientHeight;
        if (!w || !h) return;
        const d = Math.min(devicePixelRatio, 2);
        el.width = Math.round(w * d);
        el.height = Math.round(h * d);
        c.scale(d, d);
        handlers.current.prepare?.(w, h);
      }
      if (!w || !h) return;
      const dt = last ? Math.min(0.04, (now - last) / 1000) : 1 / 60;
      last = now;
      if (!reduced) time += dt;
      c.save();
      c.clearRect(0, 0, w, h);
      const moving = handlers.current.draw(c, w, h, dt, time, reduced);
      c.restore();
      if (moving ?? !reduced) schedule();
    };
    const visibility = () => {
      if (near && !document.hidden) schedule();
      else {
        cancelAnimationFrame(raf);
        raf = last = 0;
      }
    };
    const watch = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      visibility();
    });
    const size = new ResizeObserver(() => {
      dirty = true;
      schedule();
    });
    watch.observe(el.closest('.plate') ?? el);
    size.observe(el);
    invalidate.current = schedule;
    document.addEventListener('visibilitychange', visibility);
    void document.fonts.ready.then(schedule);
    return () => {
      near = false;
      invalidate.current = () => {};
      cancelAnimationFrame(raf);
      size.disconnect();
      watch.disconnect();
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [active, reduced]);
  return { canvas, refresh: () => invalidate.current() };
}

export function useCutaway(tint: string, draw: Frame) {
  const { getPrint } = useContext(FolioContext);
  const print = useRef<HTMLCanvasElement | null>(null);
  return usePainting(
    (c, w, h, dt, t, reduced) => {
      if (print.current) c.drawImage(print.current, 0, 0, w, h);
      c.fillStyle = tint;
      c.fillRect(14, 14, w - 28, h - 28);
      return draw(c, w, h, dt, t, reduced);
    },
    (w, h) => {
      print.current = getPrint(w, h);
    },
  );
}

type Point = { x: number; y: number };
type Drag = (point: Point, origin: Point) => void;
export function useDrag(move: Drag, start?: (p: Point) => void, end?: () => void) {
  const origin = useRef<Point | null>(null);
  function point(e: PointerEvent) {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  }
  return {
    onPointerDown(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      origin.current = point(e);
      start?.(origin.current);
    },
    onPointerMove(e: PointerEvent) {
      if (origin.current && e.currentTarget.hasPointerCapture(e.pointerId)) move(point(e), origin.current);
    },
    onLostPointerCapture() {
      origin.current = null;
      end?.();
    },
  };
}

export function Plate({
  id,
  index,
  subject,
  title,
  light,
  mood = 0,
  children,
  figure,
}: {
  id: DiveLessonId;
  index: string;
  subject: string;
  title: string;
  light: number;
  mood?: number;
  children: ReactNode;
  figure: ReactNode;
}) {
  const reverse = id === 'anchor-line' || id === 'sinking' || id === 'synchronization';
  return (
    <section
      className={`plate folio-${id}${reverse ? ' reverse' : ''}${id === 'drowning' ? ' danger' : ''}`}
      data-dive-lesson={id}
      data-dive-light={light}
      data-dive-mood={mood}
      aria-labelledby={'dive-' + id}
    >
      <div className="copy">
        <div className="tag">
          {index} &nbsp; / &nbsp; {subject}
        </div>
        <h3 tabIndex={-1} id={'dive-' + id}>
          {title}
        </h3>
        {children}
      </div>
      {figure}
    </section>
  );
}

export function Figure({
  title,
  canvas,
  reset,
  meter,
  children,
  className = '',
  ...stage
}: {
  title: string;
  canvas: Ref<HTMLCanvasElement>;
  reset: () => void;
  meter: ReactNode;
} & HTMLAttributes<HTMLDivElement>) {
  const pt = useLocale() === 'pt-br';
  return (
    <AcademyFigure
      title={title}
      className="diagram"
      caption={
        <div className="meter">
          {meter}
          <button type="button" className="reset" onClick={reset}>
            {pt ? 'Reiniciar' : 'Reset'}
          </button>
        </div>
      }
    >
      <div className={'stage ' + className} {...stage}>
        <canvas aria-hidden="true" ref={canvas} />
        {children}
      </div>
    </AcademyFigure>
  );
}

export function Choices({
  label,
  options,
  current,
  choose,
}: {
  label: string;
  options: readonly string[];
  current: number;
  choose: (value: number) => void;
}) {
  return (
    <div className="choices sine-toggles" role="group" aria-label={label}>
      {options.map((name, i) => (
        <button type="button" key={name} aria-pressed={i === current} onClick={() => choose(i)}>
          {name}
        </button>
      ))}
    </div>
  );
}

export function Note({ title, concept, children }: { title: string; concept?: string; children: ReactNode }) {
  return (
    <div className="note" aria-live="polite" aria-atomic="true">
      <span className="mono">{title}</span>
      {concept && <h4>{concept}</h4>}
      <p key={title}>{children}</p>
    </div>
  );
}
