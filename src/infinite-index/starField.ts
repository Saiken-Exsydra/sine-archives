import { fieldScale, glow, paintField, type Mote } from './fieldPaint';
import { takeField } from './prepareField';

const tau = 2 * Math.PI;
type Context = CanvasRenderingContext2D;

function paintDust(fx: Context, motes: Mote[], width: number, height: number, clock: number, mx: number, my: number) {
  fx.clearRect(-width / 2, -height / 2, width + 1, height + 1);
  fx.globalCompositeOperation = 'lighter';
  for (const m of motes) {
    const phase = m.angle + clock * 0.025 * (1 - m.radius);
    const t = (m.radius + clock * 0.009) % 1;
    const x = Math.cos(phase) * t * width * 0.62 + mx * t * m.size,
      y = Math.sin(phase) * t * height * 0.34 + my * t * m.size;
    fx.globalAlpha = (0.51 + 0.48 * Math.sin(clock * 0.57 + m.phase)) * (1 - t ** 4);
    fx.fillStyle = '#fff9e3';
    const size = m.size * 1.85 + 0.3;
    fx.fillRect(x, y, size, size);
    if (m.size > 0.89) glow(fx, x, y, 6, 6, '189,224,245', 0.55);
  }
  fx.globalAlpha = 1;
}

export function mountSingularity(field: HTMLCanvasElement, dust: HTMLCanvasElement) {
  const background = field.getContext('2d');
  const foreground = dust.getContext('2d');
  if (!background || !foreground) return;

  let width = 0,
    height = 0;
  let motes: Mote[] = [];
  let clock = 0,
    last = 0,
    frame = 0;
  let mx = 0,
    my = 0,
    targetX = 0,
    targetY = 0;
  let playing = false,
    visible = false;

  function pointer(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return;
    targetX = (event.clientX / innerWidth - 0.5) * 36;
    targetY = (event.clientY / innerHeight - 0.5) * 30;
  }

  function tick(now: number) {
    if (now - last >= 32) {
      clock += Math.min(64, now - last) / 1000;
      last = now;
      mx += (targetX - mx) * 0.08;
      my += (targetY - my) * 0.08;
      paintDust(foreground!, motes, width, height, clock, mx, my);
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    const active = playing && visible && !document.hidden;
    if (active && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
      window.addEventListener('pointermove', pointer);
    } else if (!active && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      window.removeEventListener('pointermove', pointer);
    }
  }

  // Defer heavy drawing until after the heading and controls are available.
  let pending = 0;
  let disposed = false;
  function resize() {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      const w = field.clientWidth,
        h = field.clientHeight;
      if (!w || !h || (width === w && height === h)) return;
      width = w;
      height = h;
      const scale = fieldScale(width, height, devicePixelRatio);
      for (const ctx of [background!, foreground!]) {
        ctx.canvas.width = Math.round(width * scale);
        ctx.canvas.height = Math.round(height * scale);
        ctx.setTransform(scale, 0, 0, scale, ctx.canvas.width / 2, ctx.canvas.height / 2);
      }
      // A direct route or a browser without workers paints locally.
      const prepared = takeField();
      function render(result?: Awaited<typeof prepared>) {
        if (!disposed && width === w && height === h) {
          if (result) {
            background!.save();
            background!.resetTransform();
            background!.drawImage(result.bitmap, 0, 0, field.width, field.height);
            background!.restore();
            motes = result.motes;
          } else {
            motes = paintField(background!, w, h);
          }
          paintDust(foreground!, motes, w, h, clock, mx, my);
        }
        result?.bitmap.close();
      }
      if (prepared) void prepared.then(render);
      else render();
    });
  }

  const size = new ResizeObserver(resize);
  size.observe(field);
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  view.observe(field);
  document.addEventListener('visibilitychange', sync);

  return {
    play(enabled: boolean) {
      playing = enabled;
      sync();
    },
    dispose() {
      disposed = true;
      playing = false;
      sync();
      cancelAnimationFrame(pending);
      view.disconnect();
      size.disconnect();
      document.removeEventListener('visibilitychange', sync);
    },
  };
}
