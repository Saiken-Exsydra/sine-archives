import { motionTokens } from '../../src/motion/system';
import { geometry, step, type Geometry } from './light';
import { convergence } from './convergence';
import { parallax } from './parallax';
import { eclipse } from './eclipse';

export const scenes = { convergence, parallax, eclipse };
export type Take = keyof typeof scenes;
export const takes = Object.keys(scenes) as Take[];
const { settle, selection, control } = motionTokens;
const timings = {
  convergence: { duration: 2 * settle + selection, impact: .54, exit: .32 },
  parallax: { duration: 2 * settle + selection, impact: .61, exit: .27 },
  eclipse: { duration: 2 * settle + selection + control, impact: .69, exit: .39 },
};

export function createPassage(stage: HTMLElement) {
  const find = (s: string) => stage.querySelector<HTMLElement>(s)!;
  const canvas = stage.querySelector<HTMLCanvasElement>('canvas[data-passage]')!;
  const ctx = canvas.getContext('2d');
  const source = find('.departure');
  const target = find('.arrival');
  const sheet = find('.ef-sheet');
  const field = find('.arc-space');
  const dial = find('.arc-orrery');
  const title = find('.arc-intro');
  const caption = find('.arc-caption');
  const controls = stage.querySelectorAll<HTMLElement>('.arc-back, .arc-motion, .arc-sky > .sound-utilities');
  let g: Geometry;
  let hover = 0, goal = 0, last = 0, clock = 0;
  let frame = 0;
  let running = false;

  function measure() {
    g = geometry(stage);
    const scale = Math.min(devicePixelRatio, 1.75, Math.sqrt(3_200_000 / g.width / g.height));
    const surface = ctx!.canvas;
    surface.width = Math.round(g.width * scale);
    surface.height = Math.round(g.height * scale);
    ctx!.setTransform(scale, 0, 0, scale, 0, 0);
    ctx!.globalCompositeOperation = 'lighter';
  }
  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (ctx && g) ctx.clearRect(0, 0, g.width + 1, g.height + 1);
  }
  function reset() {
    clear();
    running = false;
    hover = goal = last = 0;
    for (const el of [source, target, sheet, field, dial, title, caption, ...controls]) {
      el.style.removeProperty('opacity');
      el.style.removeProperty('scale');
      el.style.removeProperty('translate');
      el.style.removeProperty('transform');
    }
  }
  function draw(take: Take, t: number) {
    const c = ctx!;
    c.clearRect(0, 0, g.width + 1, g.height + 1);
    c.save();
    scenes[take]({ c, g, t, hover, clock });
    c.restore();
  }

  function preview(now: number) {
    frame = 0;
    const delta = last ? Math.min(.064, (now - last) / 1000) : 0;
    clock += delta;
    last = now;
    hover = goal ? Math.min(1, hover + delta / settle) : Math.max(0, hover - delta / selection);
    if (hover || goal) {
      // Follow the easing glass while it is still tilting under the pointer.
      if (hover < 1 || stage.querySelector('[data-tilting]')) g = geometry(stage);
      draw(stage.dataset.take as Take, 0);
      frame = requestAnimationFrame(preview);
    } else {
      last = 0;
      clear();
    }
  }
  function illuminate(on: boolean) {
    if (!ctx || running || stage.dataset.view !== 'index') return;
    goal = Number(on);
    if (!frame && on) {
      measure();
      frame = requestAnimationFrame(preview);
    }
  }

  function travel(take: Take, slow: boolean, finish: () => void) {
    if (!ctx || document.hidden) { finish(); return; }
    clear();
    running = true;
    measure();
    let start = 0;
    const { duration, exit, impact } = timings[take];
    const seconds = duration * (slow ? 2 : 1);
    const cue = clock;
    function advance(now: number) {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / (1000 * seconds));
      if (t >= 1) { finish(); return; }
      clock = cue + t * duration;
      const away = step(0, exit, t);
      const meet = step(impact - .1, impact + .08, t);
      const settle = step(impact - .02, 1, t);
      const text = step(impact, .956, t);
      const detail = step(impact + .07, 1, t);
      source.style.opacity = String(1 - away);
      if (take === 'parallax') {
        sheet.style.scale = String(1 + away * .63);
        sheet.style.opacity = String(.8 * (1 - step(0, .17, t)));
      } else {
        sheet.style.scale = String(1 - away * (take === 'eclipse' ? .125 : .052));
      }
      target.style.opacity = String(meet);
      field.style.transform = 'translateY(-50%) scaleY(' + (.08 + .92 * (1 - (1 - settle) ** 2)) + ')';
      dial.style.transform = 'translateY(-50%) rotate(' + (1 - settle) * -22 + 'deg) scale(' + (.46 + .54 * settle) + ')';
      title.style.opacity = String(text);
      title.style.translate = '0 ' + (1 - text) * 19 + 'px';
      caption.style.opacity = String(detail);
      caption.style.translate = '0 ' + (detail - 1) * 14 + 'px';
      controls.forEach(el => { el.style.opacity = String(detail); });
      draw(take, t);
      frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
  }
  return { illuminate, travel, reset, available: !!ctx };
}
