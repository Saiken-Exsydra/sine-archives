type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export type Mote = { angle: number; radius: number; size: number; phase: number };
const tau = 2 * Math.PI;

function randomSequence(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const glowSprites = new Map<string, HTMLCanvasElement | OffscreenCanvas>();
function getGlowSprite(color: string) {
  const existing = glowSprites.get(color);
  if (existing) return existing;
  const sprite = typeof OffscreenCanvas !== 'undefined'
    ? new OffscreenCanvas(192, 192)
    : document.createElement('canvas');
  if (sprite.width !== 192) sprite.width = sprite.height = 192;
  const b = sprite.getContext('2d') as Context | null;
  if (!b) return undefined;
  const g = b.createRadialGradient(96, 96, 0, 96, 96, 96);
  g.addColorStop(0, 'rgba(' + color + ',1)');
  g.addColorStop(0.12, 'rgba(' + color + ',0.7)');
  g.addColorStop(0.36, 'rgba(' + color + ',0.32)');
  g.addColorStop(0.68, 'rgba(' + color + ',0.09)');
  g.addColorStop(1, 'rgba(' + color + ',0)');
  b.fillStyle = g;
  b.fillRect(0, 0, 192, 192);
  glowSprites.set(color, sprite);
  return sprite;
}

export function glow(c: Context, x: number, y: number, rx: number, ry: number, color: string, intensity: number) {
  if (rx <= 0 || ry <= 0 || intensity <= 0) return;
  const sprite = getGlowSprite(color);
  if (!sprite) return;
  const prev = c.globalAlpha;
  c.globalAlpha = prev * Math.min(1, intensity);
  c.drawImage(sprite, x - rx, y - ry, rx * 2, ry * 2);
  c.globalAlpha = prev;
}
// Draw the filaments and the bright core once per canvas size. Only the dust moves.
export function paintField(ctx: Context, width: number, height: number) {
  const r = randomSequence(420),
    gauss = () => r() + r() + r() - 1.5;
  const reach = width / 2,
    amplitude = Math.min(height * 0.4, width * 0.6),
    scale = Math.min(1.45, Math.max(0.75, width / 1440));
  const pearl = '253,232,213',
    blue = '124,169,255',
    lilac = '188,129,192',
    aqua = '142,224,238';
  ctx.globalCompositeOperation = 'lighter';
  const inks = [pearl, blue, lilac, aqua];
  const solids = inks.map(color => 'rgb(' + color + ')');
  for (let i = 0; i < (width * height) / 310; i++) {
    const x = width * (r() - 0.5),
      y = height * (r() - 0.5),
      f = r() ** 5,
      u = (f * 1.25 + 0.45) * scale;
    ctx.fillStyle = solids[i % 4];
    ctx.globalAlpha = 0.11 + r() * 0.52;
    ctx.fillRect(x, y, u, u);
    ctx.globalAlpha = 1;
    if (f > 0.96) {
      glow(ctx, x, y, 8 * scale, 8 * scale, inks[i % 4], 0.2);
      ctx.fillStyle = '#fff8';
      ctx.fillRect(x - 2, y, 6, 0.55);
      ctx.fillRect(x, y - 2, 0.55, 6);
    }
  }
  function warp(t: number, b: number, a: number) {
    const m = t * t;
    return (
      amplitude *
      (t * (0.15 * Math.sin(8 * t + b * 1.7 + a) + b * 0.23 - 0.09) +
        m * 0.18 * Math.cos(5 * t + a + b) +
        Math.sin(t * 5.7 + b * 0.85) * 0.13 * Math.min(1, t * 4))
    );
  }
  // Each ribbon has a diffuse band, fine strands and scattered grains.
  for (const side of [-1, 1]) {
    const a = side < 0 ? 1.9 : 4.4;
    const colors = side < 0 ? [blue, lilac, pearl, blue] : [aqua, blue, pearl, lilac];
    for (let j = 0; j < 8; j++) {
      const b = j * 0.44 - 1.54,
        color = colors[j % 4];
      for (let i = 0; i < 50; i++) {
        const t = i / 49,
          x = t * reach * side,
          y = warp(t, b, a);
        glow(ctx, x, y, reach * 0.17, 18 + t * amplitude * 0.35, color, 0.009 * (1.2 - t * 0.63));
      }
      for (let i = 0; i < 42; i++) {
        ctx.beginPath();
        const offset = b + gauss() * 0.18,
          spread = gauss() * 0.045;
        for (let p = 0; p <= 100; p++) {
          const t = p / 100,
            x = t * reach * side,
            y = warp(t, offset, a) + spread * amplitude * Math.sin(5 * t);
          if (p) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.strokeStyle = 'rgba(' + color + ',' + (r() ** 4 * 0.105 + 0.012) + ')';
        ctx.lineWidth = 0.3 + r() * 0.54;
        ctx.stroke();
      }
      ctx.fillStyle = 'rgb(' + color + ')';
      for (let i = 0; i < Math.min(10800, width * 6); i++) {
        const t = r(),
          x = t * reach * side;
        const y = warp(t, b + gauss() * 0.26, a) + gauss() * (5 + amplitude * (0.012 + r() ** 4 * 0.24) * t);
        const size = (0.25 + r() ** 5 * 1.3) * scale;
        ctx.globalAlpha = 0.08 + r() ** 3 * 0.57;
        ctx.fillRect(x, y, size, size);
      }
      ctx.globalAlpha = 1;
    }
  }
  for (let i = 0; i < 18500; i++) {
    const ang = r() * tau,
      f = r() ** 1.4,
      dist = (26 + f * 395) * scale,
      rad = dist * (1 + gauss() * 0.3);
    const x = rad * Math.cos(ang),
      y = rad * Math.sin(ang) * (0.48 + r() * 0.48);
    const u = 0.3 + r() ** 4 * 1.3;
    ctx.fillStyle = solids[i % 4];
    ctx.globalAlpha = (0.1 + r() * 0.8) * (1 - f) ** 1.6;
    ctx.fillRect(x, y, u, u);
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 200; i++) {
    ctx.beginPath();
    const angle = r() * tau,
      length = (r() ** 3 * 190 + 22) * scale;
    ctx.moveTo(0, 0);
    ctx.lineTo(length * Math.cos(angle), length * Math.sin(angle));
    ctx.strokeStyle = 'rgba(255,238,200,' + r() * 0.14 + ')';
    ctx.lineWidth = r() * 0.8;
    ctx.stroke();
  }
  glow(ctx, 0, 0, 425 * scale, 208 * scale, pearl, 0.31);
  glow(ctx, 0, 0, width * 0.7, 14, pearl, 0.47);
  glow(ctx, 0, 0, 1.6, 170 * scale, pearl, 0.93);
  glow(ctx, 0, 0, width * 0.58, 1.5, pearl, 0.95);
  glow(ctx, 0, 0, 145 * scale, 145 * scale, pearl, 0.73);
  glow(ctx, 0, 0, 89 * scale, 89 * scale, pearl, 0.98);
  return Array.from({ length: Math.min(740, width * 0.55) }, () => ({
    angle: tau * r(),
    radius: r(),
    size: r(),
    phase: tau * r(),
  }));
}


export function fieldScale(width: number, height: number, density: number) {
  return Math.min(2, density, Math.sqrt(4_500_000 / width / height));
}
