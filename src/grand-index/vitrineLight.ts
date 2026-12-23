import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import type { BranchId } from '../sine/routes';

const aqua = '189,238,240';
const ivory = '245,233,208';
const platinum = '205,210,222';
const lilac = '226,203,239';

// Keep the specks and shafts registered to the same places after a resize.
function lightField() {
  let seed = 1026;
  const sample = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  return Array.from({ length: 565 }, () => ({
    x: sample() * 2 - 1, y: sample() * 2 - 1, size: sample(), phase: sample() * Math.PI * 2,
  }));
}

const glowSprites = new Map<string, HTMLCanvasElement>();
function getGlowSprite(color: string): HTMLCanvasElement | undefined {
  const existing = glowSprites.get(color);
  if (existing) return existing;
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 192;
  const b = sprite.getContext('2d');
  if (!b) return undefined;
  const gradient = b.createRadialGradient(96, 96, 0, 96, 96, 96);
  gradient.addColorStop(0, `rgba(${color},1)`);
  gradient.addColorStop(.24, `rgba(${color},0.48)`);
  gradient.addColorStop(1, `rgba(${color},0)`);
  b.fillStyle = gradient;
  b.fillRect(0, 0, 192, 192);
  glowSprites.set(color, sprite);
  return sprite;
}

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, color: string, alpha: number) {
  if (alpha <= 0 || width <= 0 || height <= 0) return;
  const sprite = getGlowSprite(color);
  if (!sprite) return;
  const prev = ctx.globalAlpha;
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.drawImage(sprite, x - width, y - height, width * 2, height * 2);
  ctx.globalAlpha = prev;
}

type BeamCache = { height: number; floor: number; gradient: CanvasGradient | null };

const initialPose = { time: 0, x: 0, y: 0, turn: 0, glint: 0 };
type Pose = typeof initialPose;

function illuminate(ctx: CanvasRenderingContext2D, field: ReturnType<typeof lightField>,
  beamCache: BeamCache, width: number, height: number, pose: Pose, branch?: BranchId) {
  // The canvas spans three plate widths and has its origin at the centre of the glass.
  const b = width / 3;
  const floor = b * .84;
  const { time, x, glint } = pose;
  const color = branch === 'clepsydra' ? ivory : branch === 'entropy' ? lilac : aqua;
  if (!beamCache.gradient || beamCache.height !== height || beamCache.floor !== floor) {
    const beam = ctx.createLinearGradient(0, -height / 2, 0, floor);
    beam.addColorStop(0, 'rgba(248,247,244,0)');
    beam.addColorStop(.3, 'rgba(248,247,244,1)');
    beam.addColorStop(1, 'rgba(248,247,244,0)');
    beamCache.height = height;
    beamCache.floor = floor;
    beamCache.gradient = beam;
  }
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, 0, -b * .71, b * 1.35, b * 1.34, platinum, .16);
  glow(ctx, -b * .4, b * .14, b * .65, b * .98, lilac, .092);
  glow(ctx, b * .55, b * .32, b * .61, b * .94, color, .16 + glint * .14);
  ctx.fillStyle = beamCache.gradient;
  const topY = -height / 2;
  for (let i = 0; i < 38; i++) {
    const mote = field[i];
    const start = b * (.05 + mote.x * .5 + .11 * x);
    const end = start + b * (mote.x * .5 - .57 + .07 * Math.sin(time * .28 + mote.phase));
    ctx.globalAlpha = .007 + mote.size * .012;
    ctx.beginPath();
    ctx.moveTo(start, topY);
    ctx.lineTo(start + b * .137 * mote.size, topY);
    ctx.lineTo(end + b * .302 * mote.size, floor);
    ctx.lineTo(end, floor);
    ctx.fill();
  }
  const density = b < 200 ? .32 : 1;
  ctx.fillStyle = `rgb(${ivory})`;
  for (const mote of field) {
    const u = b * mote.x + x * mote.size * 6 + 6 * Math.cos(time * .14 + mote.phase);
    const v = b * (mote.y + .08 * Math.sin(time * .15 + mote.phase));
    if (v >= floor) continue;
    const shimmer = .12 + .45 * (.5 + .5 * Math.sin(time * mote.size + mote.phase));
    const alpha = density * shimmer * Math.min(1, (floor - v) / 50, (1 - Math.abs(mote.x)) * 4);
    if (alpha <= 0) continue;
    ctx.globalAlpha = alpha;
    const speck = .4 + mote.size * 1.35;
    ctx.fillRect(u, v, speck, speck);
    if (mote.size > .98) glow(ctx, u, v, 6, 6, color, alpha * .29);
  }
  ctx.globalAlpha = 1;

  // Catch light on opposing corners, then diffuse it across the floor.
  for (const sign of [-1, 1]) {
    const tint = sign < 0 ? ivory : color;
    const u = sign * b * .45;
    const v = b * (sign < 0 ? -.61 : .57);
    const intensity = .5 + .33 * Math.sin(time * .69 + sign * 1.75) + glint * .25;
    glow(ctx, u, v, b * .45, b * .012, tint, intensity * .57);
    glow(ctx, u, v, b * .21, b * .15, tint, intensity * .25);
  }
  ctx.translate(0, floor);
  glow(ctx, 0, -3, b * 1.5, b * .25, color, .092);
  glow(ctx, 0, 0, b * .69, b * .05, platinum, .125);
  for (let j = 0; j < 5; j++) {
    const tint = j < 2 ? lilac : color;
    const u = b * (.42 - .217 * j);
    glow(ctx, u, 0, b * .25, b * .009, tint, .26);
    glow(ctx, u, 6, b * .105, b * .35, tint, .08);
  }
  ctx.fillStyle = `rgb(${platinum})`;
  for (let i = 0; i < 128; i++) {
    const mote = field[i];
    const dy = (mote.x + .95) ** 3 * .06 * b;
    const alpha = .095 * mote.size * Math.max(0, 1 - dy / b * 3);
    if (alpha <= 0) continue;
    const length = b * .3 * mote.size;
    const u = mote.y * b * .57 + Math.sin(time * .31 + mote.phase) * 5;
    ctx.globalAlpha = alpha;
    ctx.fillRect(u - length / 2, dy, length, .6);
  }
  ctx.restore();
}

export function useVitrineLight(stack: RefObject<HTMLSpanElement | null>, canvas: RefObject<HTMLCanvasElement | null>,
  active: boolean, playing: boolean, branch?: BranchId) {
  const selected = useRef(branch);
  const pose = useRef({ ...initialPose });
  const repaint = useRef<() => void>(undefined);

  useLayoutEffect(() => {
    selected.current = branch;
    if (playing && branch) pose.current.glint = 1;
    if (!playing) repaint.current?.();
  }, [branch, playing]);

  useEffect(() => {
    const glass = stack.current;
    const surface = canvas.current;
    if (!active || !glass || !surface) return;
    const ctx = surface.getContext('2d');
    const field = lightField();
    const beamCache: BeamCache = { height: 0, floor: 0, gradient: null };
    const state = pose.current;
    const sheets = Array.from(glass.querySelectorAll<HTMLElement>('.vitrine-sheet'));
    const frontGlass = glass.querySelector<HTMLElement>('.vitrine-glass');
    const shine = glass.querySelector<HTMLElement>('.vitrine-shine');
    const specularTargets = shine ? [...sheets, shine] : sheets;
    const angleTargets = frontGlass ? [...specularTargets, frontGlass] : specularTargets;
    let lastSpecular = '';
    let lastAngle = '';
    let width = 0, height = 0, frame = 0, last = 0;
    let targetX = 0, targetY = 0, visible = false;
    const paint = () => {
      const { x, y, time, turn, glint } = state;
      const tilt = 6 - y * 3.2;
      const yaw = -21 + x * 6 + Math.sin(time * .41) * 2 + turn * 4;
      glass.style.transform = `translateY(${Math.sin(time * .6) * 1.15}%) rotateX(${tilt}deg) rotateY(${yaw}deg)`;
      const specular = `${(30 + x * 24 + Math.sin(time * .5) * 15 + turn * 13 + glint * 18).toFixed(1)}%`;
      if (specular !== lastSpecular) {
        lastSpecular = specular;
        for (const el of specularTargets) el.style.setProperty('--specular', specular);
      }
      const angle = `${(113 + y * 12 + Math.sin(time * .52) * 5).toFixed(1)}deg`;
      if (angle !== lastAngle) {
        lastAngle = angle;
        for (const el of angleTargets) el.style.setProperty('--angle', angle);
      }
      if (ctx && width && height) illuminate(ctx, field, beamCache, width, height, state, selected.current);
    };
    repaint.current = paint;

    const resize = new ResizeObserver(([{ contentRect }]) => {
      width = contentRect.width;
      height = contentRect.height;
      const ratio = Math.min(window.devicePixelRatio, 1.5);
      surface.width = Math.round(width * ratio);
      surface.height = Math.round(height * ratio);
      ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
      paint();
    });
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(now - last, 65);
      if (dt < 12) return;
      last = now;
      state.time += dt / 1000;
      state.x += (targetX - state.x) * (1 - Math.exp(-dt / 250));
      state.y += (targetY - state.y) * (1 - Math.exp(-dt / 250));
      state.turn += (Number(!!selected.current) - state.turn) * (1 - Math.exp(-dt / 175));
      state.glint *= Math.exp(-dt / 270);
      paint();
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (playing && visible && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    const move = (event: PointerEvent) => {
      if (!visible || event.pointerType !== 'mouse') return;
      targetX = event.clientX / window.innerWidth * 2 - 1;
      targetY = event.clientY / window.innerHeight * 2 - 1;
    };
    const reset = () => { targetX = targetY = 0; };
    resize.observe(surface);
    if (playing) {
      view.observe(glass);
      window.addEventListener('pointermove', move);
      document.documentElement.addEventListener('pointerleave', reset);
      document.addEventListener('visibilitychange', sync);
    }
    return () => {
      repaint.current = undefined;
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', reset);
      document.removeEventListener('visibilitychange', sync);
      surface.width = surface.height = 0;
    };
  }, [active, playing, stack, canvas]);
}
