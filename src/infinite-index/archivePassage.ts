import { useLayoutEffect, useRef } from 'react';
import { motionTokens, prefersReducedMotion } from '../motion/system';
import { prepareField } from './prepareField';
import { parallax } from './parallax';
import { core, glow, ink, mix, spark, step, type Frame } from './parallaxLight';

const duration = 2 * motionTokens.settle + motionTokens.selection;
const exit = .27, impact = .61;
type Glass = Frame['g'];

function measure(stage: HTMLElement): Glass {
  const width = document.documentElement.clientWidth, height = innerHeight;
  return {
    width, height,
    sheet: stage.querySelector('.ef-sheet')!.getBoundingClientRect(),
    stack: Array.from(stage.querySelectorAll('.ef-plane'), el => el.getBoundingClientRect()),
    k: Math.min(1.36, Math.max(.65, width / 1440), height / 690),
    // Initial projection until the actual destination is mounted.
    cx: width / 2, cy: Math.max(560, height) * .46,
  };
}

function surface() {
  const canvas = document.createElement('canvas');
  canvas.className = 'ef-parallax';
  canvas.setAttribute('aria-hidden', 'true');
  const c = canvas.getContext('2d');
  if (!c) return;
  document.body.append(canvas);
  return c;
}

function clearSurface(c: CanvasRenderingContext2D, width: number, height: number, moving: boolean) {
  // Keep the resting edges crisp, then bound the fill rate on wide displays.
  const pixels = moving ? 1_650_000 : 3_200_000;
  const scale = Math.min(devicePixelRatio, 1.75, Math.sqrt(pixels / width / height));
  const w = Math.round(width * scale), h = Math.round(height * scale);
  if (c.canvas.width !== w || c.canvas.height !== h) {
    c.canvas.width = w;
    c.canvas.height = h;
  }
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.clearRect(0, 0, width + 1, height + 1);
  c.globalCompositeOperation = 'lighter';
}

function paint(c: CanvasRenderingContext2D, g: Glass, t: number, hover: number, clock: number) {
  clearSurface(c, g.width, g.height, t > 0);
  parallax({ c, g, t, hover, clock });
}

// Only the visible, unpaused folio registers a passage. Its canvas changes
// owners at activation so the corridor can outlive the Index.
let active: ReturnType<typeof preview> | undefined;
function preview(stage: HTMLElement) {
  let context: CanvasRenderingContext2D | undefined;
  let frame = 0, last = 0, clock = 0, hover = 0;
  let lit = false, leaving = document.documentElement.dataset.archivePassage === 'settle';

  function release() {
    cancelAnimationFrame(frame);
    frame = last = hover = 0;
    context?.canvas.remove();
    context = undefined;
  }
  function tick(now: number) {
    frame = 0;
    if (!context) return;
    const delta = last ? Math.min(.064, (now - last) / 1000) : 0;
    clock += delta;
    last = now;
    hover = lit ? Math.min(1, hover + delta / motionTokens.settle) : Math.max(0, hover - delta / motionTokens.selection);
    if (!lit && !hover) { release(); return; }
    // The stack tilts and may be inside an independent scrolling surface.
    const g = measure(stage);
    if (g.sheet.bottom > 0 && g.sheet.top < g.height) paint(context, g, 0, hover, clock);
    else context.clearRect(0, 0, g.width + 1, g.height + 1);
    frame = requestAnimationFrame(tick);
  }
  function light(on: boolean) {
    lit = on;
    if (leaving || document.hidden || !on || frame) return;
    context = surface();
    if (context) frame = requestAnimationFrame(tick);
  }
  function visibility() {
    if (document.hidden) release();
    else light(lit);
  }
  document.addEventListener('visibilitychange', visibility);
  return {
    stage, light,
    take() {
      const c = context ?? surface();
      if (!c) return;
      const start = { c, hover, clock };
      leaving = true;
      context = undefined;
      release();
      return start;
    },
    get lit() { return lit; },
    restore(phase = 0) {
      leaving = false;
      clock = phase;
      if (lit && phase) hover = 1;
      if (stage.isConnected) light(lit);
    },
    dispose() {
      lit = false;
      document.removeEventListener('visibilitychange', visibility);
      release();
    },
  };
}

export function useArchivePassage(stage: React.RefObject<HTMLElement | null>, playing: boolean, lit: boolean) {
  const owner = useRef<typeof active>(undefined);
  useLayoutEffect(() => {
    if (!playing || stage.current!.closest('[data-custom-passage]')) return;
    const current = preview(stage.current!);
    active = owner.current = current;
    return () => {
      current.dispose();
      if (active === current) active = undefined;
      owner.current = undefined;
    };
  }, [stage, playing]);
  useLayoutEffect(() => { owner.current?.light(lit); }, [lit, playing]);
}

function revealSky(sky: HTMLElement, t: number) {
  const settle = step(impact - .02, 1, t);
  sky.style.setProperty('--arc-field', String(.08 + .92 * (1 - (1 - settle) ** 2)));
  sky.style.setProperty('--arc-dial', String(settle));
  sky.style.setProperty('--arc-title', String(step(impact, .956, t)));
  sky.style.setProperty('--arc-detail', String(step(impact + .07, 1, t)));
}

function resetSky(sky: HTMLElement) {
  for (const name of ['field', 'dial', 'title', 'detail']) sky.style.removeProperty('--arc-' + name);
}

// Both directions use the same clock and interruption rules. A new route
// cancels the old flight, while a skip commits its destination immediately.
function fly(seconds: number, draw: (progress: number) => void, skip: () => void, dispose: () => void) {
  const events = new AbortController();
  const { signal } = events;
  let frame = 0, beginning = 0;
  function advance(now: number) {
    if (!beginning) beginning = now;
    draw((now - beginning) / (seconds * 1000));
    if (!signal.aborted) frame = requestAnimationFrame(advance);
  }
  window.addEventListener('resize', skip, { signal });
  document.addEventListener('visibilitychange', skip, { signal });
  window.addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Tab') skip(); }, { signal });
  window.addEventListener('pointerdown', skip, { signal });
  frame = requestAnimationFrame(advance);
  return () => {
    events.abort();
    cancelAnimationFrame(frame);
    delete document.documentElement.dataset.archivePassage;
    dispose();
  };
}

export function beginArchivePassage(update: () => void, finish: () => void) {
  const origin = active;
  if (!origin) return;
  const { stage } = origin;
  const spine = stage.querySelector<HTMLElement>('.ef-spine')!;
  const box = spine.getBoundingClientRect();
  if (!box.width || box.bottom <= 0 || box.top >= innerHeight || box.right <= 0 || box.left >= innerWidth) return;
  const start = origin.take();
  if (!start) return;
  const { c, hover, clock } = start;
  const g = measure(stage);
  const clearField = prepareField(g.width, Math.round(Math.max(560, g.height) * 1.12));
  const sheet = stage.querySelector<HTMLElement>('.ef-sheet')!;
  const room = stage.closest<HTMLElement>('.grand-index') ?? stage.closest<HTMLElement>('.ef-folio')!;
  let sky: HTMLElement | null = null;
  const root = document.documentElement;
  root.dataset.archivePassage = 'exit';
  room.inert = true;

  function releaseRoom() {
    room.inert = false;
    sheet.style.removeProperty('scale');
    sheet.style.removeProperty('opacity');
  }

  function arrive() {
    releaseRoom();
    root.dataset.archivePassage = 'enter';
    update();
    sky = document.querySelector<HTMLElement>('.arc-sky');
    const point = sky?.querySelector('.arc-point')?.getBoundingClientRect();
    if (point) {
      g.cx = point.left + point.width / 2;
      g.cy = point.top + point.height / 2;
    }
  }

  function advance(t: number) {
    if (t >= exit && !sky) {
      arrive();
      if (!sky) { finish(); return; }
    }
    if (t >= 1) { finish(); return; }
    const away = step(0, exit, t);
    const meet = step(impact - .1, impact + .08, t);
    if (!sky) {
      sheet.style.scale = String(1 + away * .63);
      sheet.style.opacity = String(.8 * (1 - step(0, .17, t)));
    } else if (t > impact - .02) {
      revealSky(sky, t);
    }
    c.canvas.style.backgroundColor = 'rgb(5 7 11 / ' + away * (1 - meet) + ')';
    if (t < .88) paint(c, g, t, hover, clock + t * duration);
    else c.canvas.remove();
  }
  function skip() {
    if (!sky) arrive();
    finish();
  }
  return fly(duration, advance, skip, () => {
    clearField?.();
    c.canvas.remove();
    if (sky) {
      resetSky(sky);
    } else {
      releaseRoom();
      // A preference change can already have disposed this preview. Only
      // native Back to the still-mounted Index should light the glass again.
      if (origin === active && stage.isConnected && !prefersReducedMotion()) {
        origin.restore();
        spine.focus({ preventScroll: true });
      }
    }
  });
}

function center(el: Element) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

// As the map closes, each illustration gives up a small point of light.
function gather(c: CanvasRenderingContext2D, points: ReturnType<typeof center>[], x: number, y: number, p: number) {
  c.save();
  points.forEach((point, i) => {
    const u = step(.08 + (i % 3) * .045, .95, p);
    const dx = point.x - x, dy = point.y - y;
    const bend = .16 * Math.sin(Math.PI * u);
    const px = x + dx * (1 - u) - dy * bend;
    const py = y + dy * (1 - u) + dx * bend;
    c.globalAlpha = step(.02, .28, p) * (1 - step(.75, 1, u));
    const tail = c.createLinearGradient(point.x, point.y, px, py);
    tail.addColorStop(0, ink[1] + '00');
    tail.addColorStop(1, ink[0] + 'b0');
    c.strokeStyle = tail;
    c.lineWidth = .9;
    c.beginPath();
    c.moveTo(point.x, point.y);
    c.quadraticCurveTo(point.x - u * (dx * .5 + dy * .25), point.y + u * (dx * .25 - dy * .5), px, py);
    c.stroke();
    spark(c, px, py, 2.5, ink[i % ink.length]);
  });
  c.restore();
}

// The last reflection runs off the nearest pane and back to the Archive mark.
function seal(c: CanvasRenderingContext2D, g: Glass, mark: Element, p: number) {
  const end = center(mark);
  const near = g.stack[0];
  const u = step(.76, .94, p);
  const x = mix(near.left, end.x, u);
  const y = mix(near.top, end.y, u);
  c.save();
  c.globalAlpha = step(.74, .85, p) * (1 - step(.93, 1, p));
  glow(c, x, y, 64, 42, ink[0], .35);
  spark(c, x, y, 2.7);
  c.restore();
}

export function beginArchiveReturn(update: () => void, finish: () => void) {
  const sky = document.querySelector<HTMLElement>('.arc-sky[data-paused="false"]');
  if (!sky || sky.closest('[data-custom-passage]') || sky.querySelector('dialog[open]')) return;
  // The Grand Index restores its pause state from history. The standalone
  // Index stays mounted behind the Archive and keeps its own setting.
  const paused = location.hash === '#archive-index'
    ? history.state?.folioPaused
    : document.querySelector('.ef-folio[data-paused="true"]');
  if (paused) return;
  const c = surface();
  if (!c) return;
  const { x, y } = center(sky.querySelector('.arc-point')!);
  const points = Array.from(sky.querySelectorAll('#arc-map:not([hidden]) .arc-node svg'), center);
  const focus = document.activeElement;
  const root = document.documentElement;
  const width = root.clientWidth, height = innerHeight;
  const seconds = 2 * motionTokens.settle;
  const fold = .30;
  let landing: { sheet: HTMLElement; mark: Element; g: Glass } | undefined;
  revealSky(sky, 1);
  root.dataset.archivePassage = 'fold';
  sky.inert = true;

  function arrive() {
    root.dataset.archivePassage = 'settle';
    update();
    const stage = active?.stage;
    if (!stage) return;
    const sheet = stage.querySelector<HTMLElement>('.ef-sheet')!;
    const mark = stage.querySelector('.ef-mark')!;
    landing = { sheet, mark, g: { ...measure(stage), cx: x, cy: y } };
  }

  const advance = (p: number) => {
    if (p >= fold && !landing) {
      arrive();
      if (!landing) { finish(); return; }
    }
    if (p >= 1) { finish(); return; }
    if (!landing) {
      const u = p / fold;
      revealSky(sky, mix(1, impact - .02, u));
      clearSurface(c, width, height, true);
      c.canvas.style.backgroundColor = 'rgb(5 7 11 / ' + step(.38, 1, u) + ')';
      gather(c, points, x, y, u);
    } else {
      // Reverse the same projection, measuring the real, scroll-restored stack
      // under the opaque part of the flight, before any page edges appear.
      const { sheet, mark, g } = landing;
      const t = .76 * Math.max(0, (.94 - p) / (.94 - fold));
      const away = step(0, exit, t);
      const light = active?.lit ? 1 : 1 - step(.80, 1, p);
      sheet.style.scale = String(1 + away * .52);
      sheet.style.opacity = String((active?.lit ? .8 : 1) * (1 - step(.01, .20, t)));
      c.canvas.style.backgroundColor = 'rgb(5 7 11 / ' + away + ')';
      paint(c, g, t, light, p * seconds);
      if (p > .74) seal(c, g, mark, p);
    }
    if (p < .49) {
      c.save();
      c.globalAlpha = step(.03, fold, p) * (1 - step(fold, .49, p));
      core(c, x, y, Math.min(width / 840, 1.25), width * .57);
      c.restore();
    }
  };

  return fly(seconds, advance, () => {
    if (!landing) arrive();
    finish();
  }, () => {
    c.canvas.remove();
    resetSky(sky);
    sky.inert = false;
    if (landing) {
      landing.sheet.style.removeProperty('scale');
      landing.sheet.style.removeProperty('opacity');
      active?.restore(seconds);
    } else if (focus instanceof HTMLElement && focus.isConnected) {
      focus.focus({ preventScroll: true });
    }
  });
}
