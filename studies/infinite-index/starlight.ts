// These plates are painted once at rest. Motion only moves the finished layers.
type Context = CanvasRenderingContext2D;
const turn = Math.PI * 2;
export function sequence(seed: number) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}

export interface StarSpec {
  index: number;
  x: number;
  y: number;
  s: number;
}

const staticStars: StarSpec[] = [];
export const twinklingStars: StarSpec[] = [];
{
  const random = sequence(734);
  for (let index = 0; index < 108; index++) {
    const x = random(), y = random(), s = .15 + random() ** 4 * .63;
    const spec: StarSpec = { index, x, y, s };
    if (x > .25 && x < .68 && y > .28 && y < .72 && s > .25) twinklingStars.push(spec);
    else staticStars.push(spec);
  }
}

const skyColors = ['#bdeef0', '#e2cbef', '#f5e9d0', '#ccd9ff'];
let cloudSamples: Float32Array | undefined;
let cachedSky: { key: string; canvas: HTMLCanvasElement } | undefined;
let ringPlate: HTMLCanvasElement | undefined;
let cachedGrains: { radius: number; phase: number; speed: number; size: number; scatter: number }[] | undefined;

function light(ctx: Context, x: number, y: number, r: number, color: string) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, color);
  gradient.addColorStop(.16, color + '58');
  gradient.addColorStop(.44, color + '17');
  gradient.addColorStop(1, color + '00');
  ctx.fillStyle = gradient;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}

// Layered value noise. A second, displaced sample cuts dark lanes through the dust.
function cloud() {
  const samples = cloudSamples ??= Float32Array.from({ length: 65536 }, sequence(507));
  function noise(x: number, y: number) {
    const i = Math.floor(x), j = Math.floor(y);
    const offset = i + j * 256;
    const u = x - i, v = y - j;
    const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
    return (samples[offset & 65535] * (1 - a) + samples[(offset + 1) & 65535] * a) * (1 - b)
      + (samples[(offset + 256) & 65535] * (1 - a) + samples[(offset + 257) & 65535] * a) * b;
  }
  return (x: number, y: number) => {
    let value = 0, scale = .42;
    for (let i = 0; i < 7; i++) {
      value += scale * noise(x, y);
      const nx = 1.68 * x + 1.32 * y;
      y = 1.68 * y - 1.32 * x;
      x = nx;
      scale *= .6;
    }
    return value;
  };
}

function skyCacheKey(width: number, height: number) {
  const w = Math.round(width), h = Math.round(height);
  if (!w || !h) return undefined;
  const ratio = Math.min(devicePixelRatio, 2, 2600 / w, 2100 / h);
  return { w, h, ratio, key: `${w}/${h}/${ratio}` };
}

export function hasCachedSky(width: number, height: number) {
  const spec = skyCacheKey(width, height);
  return Boolean(spec && cachedSky?.key === spec.key);
}

export function paintSky(canvas: HTMLCanvasElement, width: number, height: number) {
  const ctx = canvas.getContext('2d');
  const spec = skyCacheKey(width, height);
  if (!ctx || !spec) return;
  const { w, h, ratio, key } = spec;
  if (cachedSky?.key === key) {
    canvas.width = cachedSky.canvas.width;
    canvas.height = cachedSky.canvas.height;
    ctx.drawImage(cachedSky.canvas, 0, 0);
    return;
  }
  const plate = document.createElement('canvas');
  const pctx = plate.getContext('2d');
  const mist = document.createElement('canvas');
  const low = mist.getContext('2d');
  if (!pctx || !low) return;
  const random = sequence(30871), sample = cloud();
  plate.width = Math.round(w * ratio);
  plate.height = Math.round(h * ratio);
  pctx.scale(ratio, ratio);
  const size = Math.min(1, 730 / w, 540 / h);
  const mw = mist.width = Math.ceil(w * size);
  const mh = mist.height = Math.ceil(h * size);
  const pixels = low.createImageData(mw, mh);
  const aspect = w / h;
  for (let py = 0, i = 0; py < mh; py++) {
    const y = py / mh;
    for (let px = 0; px < mw; px++, i += 4) {
      const x = px / mw;
      const along = (x - .46) * aspect;
      const d = y - .48 + along * .32 + Math.sin(along * 5) * .048;
      const warp = sample(along * 4, d * 8) - .5;
      const lane = d + warp * .23;
      const dust = sample(12 * along + warp, 24 * lane);
      const band = Math.exp(-Math.abs(lane) * 10) * (.45 + warp);
      const value = 5 + 15 * dust + 285 * band * dust * dust + 35 * warp * warp;
      const warm = .5 + .5 * Math.sin(7 * along + 5 * warp);
      pixels.data[i] = value * (.58 + warm * .52);
      pixels.data[i + 1] = value * (.87 + warm * .06);
      pixels.data[i + 2] = value * (1.36 - warm * .38);
      pixels.data[i + 3] = 255;
    }
  }
  low.putImageData(pixels, 0, 0);
  pctx.drawImage(mist, 0, 0, w, h);
  mist.width = 0;
  mist.height = 0;
  pctx.globalCompositeOperation = 'lighter';
  const count = Math.min(21000, w * h / 100);
  for (let i = 0; i < count; i++) {
    const x = random() * w, along = (x - w * .46) / h;
    const y = h * (i % 3 === 0 ? random() :
      .48 - along * .32 - Math.sin(along * 5) * .048 + (random() + random() + random() - 1.5) * .21);
    const r = .23 + random() ** 5 * (i % 3 === 0 ? 1.45 : .85);
    const color = skyColors[i % 4];
    pctx.fillStyle = color;
    pctx.globalAlpha = .16 + random() * .76;
    pctx.fillRect(x - r / 2, y - r / 2, r, r);
    if (r > 1.4) {
      pctx.globalAlpha *= .42;
      light(pctx, x, y, r * 5, color);
    }
  }
  // Bake static flare stars onto the sky plate to avoid ~90 idle SVG nodes in the DOM.
  pctx.globalCompositeOperation = 'source-over';
  pctx.fillStyle = '#f5e9d0';
  pctx.globalAlpha = .68;
  const em = Math.min(31, Math.max(16, w * .02));
  for (const { x: sx, y: sy, s } of staticStars) {
    const cx = sx * w, cy = sy * h, scale = (s * em) / 28;
    pctx.beginPath();
    pctx.moveTo(cx - scale, cy + scale);
    pctx.lineTo(cx - 12 * scale, cy);
    pctx.lineTo(cx - scale, cy - scale);
    pctx.lineTo(cx, cy - 14 * scale);
    pctx.lineTo(cx + scale, cy - scale);
    pctx.lineTo(cx + 12 * scale, cy);
    pctx.lineTo(cx + scale, cy + scale);
    pctx.lineTo(cx, cy + 14 * scale);
    pctx.closePath();
    pctx.fill();
  }
  if (cachedSky) {
    cachedSky.canvas.width = 0;
    cachedSky.canvas.height = 0;
  }
  cachedSky = { key, canvas: plate };
  canvas.width = plate.width;
  canvas.height = plate.height;
  ctx.drawImage(plate, 0, 0);
}

// Bend the far half of an inclined annulus up over the limb of the dark disk.
function depth(x: number, z: number, side: number) {
  return side === 1 ? z * .202 : -Math.hypot(z * .202, 99 * Math.exp(-x * x / 12500));
}

export function paintRing(canvas: HTMLCanvasElement) {
  const target = canvas.getContext('2d');
  if (!target) return;
  if (!ringPlate) {
    const plate = document.createElement('canvas');
    const ctx = plate.getContext('2d');
    if (!ctx) return;
    const random = sequence(692);
    // Keep the transparent margins out of the rotating texture.
    plate.width = 1320;
    plate.height = 660;
    ctx.translate(660, 330);
    ctx.scale(2.2, 2.2);
    const spectrum = ctx.createLinearGradient(-240, 0, 240, 0);
    for (const [i, color] of ['#807baf', '#abdff5', '#fff7df', '#ecd0ae', '#d2bfed'].entries()) {
      spectrum.addColorStop(i / 4, color);
    }
    const plane = (side: number) => {
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = ctx.fillStyle = spectrum;
      for (let i = 0; i < 210; i++) {
        const r = 110 + random() ** 1.65 * 170;
        const strength = (1 - (r - 110) / 170) ** 2;
        ctx.lineWidth = i % 7 ? .32 : 2.4;
        ctx.globalAlpha = strength * random() * (i % 7 ? .23 : .045);
        ctx.beginPath();
        for (let j = 0; j <= 160; j++) {
          const t = Math.PI * j / 160;
          const x = r * Math.cos(t);
          ctx.lineTo(x, depth(x, r * Math.sin(t), side));
        }
        ctx.stroke();
      }
      for (let i = 0; i < 22500; i++) {
        const angle = random() * Math.PI, r = 108 + random() ** 1.5 * 172;
        const x = Math.cos(angle) * r, y = depth(x, Math.sin(angle) * r, side);
        const scatter = (random() + random() + random() - 1.5) * (i % 3 ? 12 : 46);
        const size = .25 + random() ** 5 * 1.05;
        ctx.globalAlpha = random() * .82 * (1 - (r - 108) / 190) * Math.min(1, Math.max(0, (150 + y + scatter) / 18));
        ctx.fillRect(x, y + scatter, size, size);
      }
    };
    plane(-1);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    const globe = ctx.createRadialGradient(0, 0, 0, 0, 0, 96);
    globe.addColorStop(0, '#14151e');
    globe.addColorStop(.72, '#04060d');
    globe.addColorStop(.95, '#111423');
    globe.addColorStop(1, '#464257');
    ctx.fillStyle = globe;
    ctx.beginPath();
    ctx.arc(0, 0, 96, 0, turn);
    ctx.fill();
    ctx.strokeStyle = spectrum;
    ctx.lineWidth = 1.35;
    ctx.stroke();
    plane(1);
    ctx.globalAlpha = .55;
    light(ctx, -114, 0, 75, '#afdfff');
    light(ctx, 115, 0, 63, '#ffcf9c');
    ringPlate = plate;
  }
  canvas.width = 1320;
  canvas.height = 660;
  target.drawImage(ringPlate, 0, 0);
}

// A small moving sample shares the static plate's projection. Read the orbit's
// own clock so that the grains hold phase through a pause or a burst of speed.
export function orbitLights(element: HTMLElement) {
  const canvas = element.querySelector<HTMLCanvasElement>('.nacre-grains');
  const ctx = canvas?.getContext('2d');
  const animations = canvas?.parentElement?.getAnimations() ?? [];
  const clock = animations.find(a => 'animationName' in a && a.animationName === 'nacre-precess') ?? animations[0];
  if (!ctx || !clock) return;
  const grains = cachedGrains ??= Array.from({ length: 410 }, (() => {
    const random = sequence(162);
    return () => {
      const radius = 109 + 127 * random() ** 1.65;
      return {
        radius, phase: random() * turn, speed: .00052 * (120 / radius) ** 1.5,
        size: .42 + random() ** 6 * 1.22, scatter: (random() + random() - 1) * 19,
      };
    };
  })());
  let frame = 0;
  let lastTime = Number.NaN;
  const draw = () => {
    const raw = clock.currentTime;
    const time = typeof raw === 'number' ? raw
      : raw && typeof raw === 'object' && 'value' in raw ? Number((raw as { value: number }).value) : 0;
    if (time !== lastTime) {
      lastTime = time;
      ctx.clearRect(0, 0, 600, 300);
      ctx.fillStyle = '#fff8df';
      for (const { radius, phase, speed, size, scatter } of grains) {
        const angle = phase + time * speed;
        const x = radius * Math.cos(angle), z = radius * Math.sin(angle);
        const y = depth(x, Math.abs(z), Math.sign(z));
        ctx.globalAlpha = Math.min(1, Math.abs(z) / 30) * (.68 + .3 * Math.sin(phase + time * .003));
        ctx.fillRect(300 + x, 150 + y + scatter, size, size);
      }
    }
    frame = requestAnimationFrame(draw);
  };
  draw();
  return () => cancelAnimationFrame(frame);
}
