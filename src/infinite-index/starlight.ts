// These plates are painted once at rest. Motion only moves the finished layers.
type Context = CanvasRenderingContext2D;
const turn = Math.PI * 2;
export function sequence(seed: number) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}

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
  const random = sequence(507);
  const samples = Float32Array.from({ length: 65536 }, random);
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
      [x, y] = [1.68 * x + 1.32 * y, 1.68 * y - 1.32 * x];
      scale *= .6;
    }
    return value;
  };
}

export function paintSky(canvas: HTMLCanvasElement, width: number, height: number) {
  const ctx = canvas.getContext('2d');
  const mist = document.createElement('canvas');
  const low = mist.getContext('2d');
  if (!ctx || !low) return;
  const random = sequence(30871), sample = cloud();
  const ratio = Math.min(devicePixelRatio, 2, 2600 / width, 2100 / height);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.scale(ratio, ratio);
  const size = Math.min(1, 730 / width, 540 / height);
  mist.width = Math.ceil(width * size);
  mist.height = Math.ceil(height * size);
  const pixels = low.createImageData(mist.width, mist.height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const x = (i / 4 % mist.width) / mist.width;
    const y = Math.floor(i / 4 / mist.width) / mist.height;
    const along = (x - .46) * width / height;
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
  low.putImageData(pixels, 0, 0);
  ctx.drawImage(mist, 0, 0, width, height);
  ctx.globalCompositeOperation = 'lighter';
  const count = Math.min(21000, width * height / 100);
  for (let i = 0; i < count; i++) {
    const x = random() * width, along = (x - width * .46) / height;
    const y = height * (i % 3 === 0 ? random() :
      .48 - along * .32 - Math.sin(along * 5) * .048 + (random() + random() + random() - 1.5) * .21);
    const r = .23 + random() ** 5 * (i % 3 === 0 ? 1.45 : .85);
    const color = ['#bdeef0', '#e2cbef', '#f5e9d0', '#ccd9ff'][i % 4];
    ctx.fillStyle = color;
    ctx.globalAlpha = .16 + random() * .76;
    ctx.fillRect(x - r / 2, y - r / 2, r, r);
    if (r > 1.4) {
      ctx.globalAlpha *= .42;
      light(ctx, x, y, r * 5, color);
    }
  }
}

// Bend the far half of an inclined annulus up over the limb of the dark disk.
function depth(x: number, z: number, side: number) {
  return side === 1 ? z * .202 : -Math.hypot(z * .202, 99 * Math.exp(-x * x / 12500));
}

export function paintRing(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const random = sequence(692);
  // Keep the transparent margins out of the rotating texture.
  canvas.width = 1320;
  canvas.height = 660;
  ctx.translate(660, 330);
  ctx.scale(2.2, 2.2);
  const spectrum = ctx.createLinearGradient(-240, 0, 240, 0);
  for (const [i, color] of ['#807baf', '#abdff5', '#fff7df', '#ecd0ae', '#d2bfed'].entries()) {
    spectrum.addColorStop(i / 4, color);
  }
  function plane(side: number) {
    if (!ctx) return;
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
  }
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
}

// A small moving sample shares the static plate's projection. Read the orbit's
// own clock so that the grains hold phase through a pause or a burst of speed.
export function orbitLights(element: HTMLElement) {
  const canvas = element.querySelector<HTMLCanvasElement>('.nacre-grains');
  const ctx = canvas?.getContext('2d');
  const clock = canvas?.parentElement?.getAnimations()[0];
  if (!ctx || !clock) return;
  const random = sequence(162);
  const grains = Array.from({length: 410}, () => {
    const radius = 109 + 127 * random() ** 1.65;
    return {
      radius, phase: random() * turn, speed: .00052 * (120 / radius) ** 1.5,
      size: .42 + random() ** 6 * 1.22, scatter: (random() + random() - 1) * 19,
    };
  });
  let frame = 0;
  const draw = () => {
    const time = Number(clock.currentTime);
    ctx.clearRect(0, 0, 600, 300);
    ctx.fillStyle = '#fff8df';
    for (const {radius, phase, speed, size, scatter} of grains) {
      const angle = phase + time * speed;
      const x = radius * Math.cos(angle), z = radius * Math.sin(angle);
      const y = depth(x, Math.abs(z), Math.sign(z));
      ctx.globalAlpha = Math.min(1, Math.abs(z) / 30) * (.68 + .3 * Math.sin(phase + time * .003));
      ctx.fillRect(300 + x, 150 + y + scatter, size, size);
    }
    frame = requestAnimationFrame(draw);
  };
  draw();
  return () => cancelAnimationFrame(frame);
}
