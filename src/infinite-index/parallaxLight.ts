// All distances are measured in CSS pixels. Glows share a handful of cached sprites.
export const ink = ['#f5e9d0', '#bdeef0', '#e2cbef', '#f8f7f4'];
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function step(a: number, b: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export type Brush = CanvasRenderingContext2D;
const sprites = new Map<string, HTMLCanvasElement>();
export function glow(c: Brush, x: number, y: number, w: number, h: number, color: string, strength: number) {
  if (w < .1 || h < .1 || strength <= 0) return;
  let sprite = sprites.get(color);
  if (!sprite) {
    sprite = document.createElement('canvas');
    sprite.width = sprite.height = 192;
    const b = sprite.getContext('2d');
    if (!b) return;
    const g = b.createRadialGradient(96, 96, 0, 96, 96, 96);
    g.addColorStop(0, color);
    g.addColorStop(.12, color + 'ac');
    g.addColorStop(.35, color + '48');
    g.addColorStop(.7, color + '0c');
    g.addColorStop(1, color + '00');
    b.fillStyle = g;
    b.fillRect(0, 0, 192, 192);
    sprites.set(color, sprite);
  }
  const alpha = c.globalAlpha;
  c.globalAlpha *= Math.min(1, strength);
  c.drawImage(sprite, x - w, y - h, w * 2, h * 2);
  c.globalAlpha = alpha;
}

export function spark(c: Brush, x: number, y: number, scale: number, color = ink[0]) {
  glow(c, x, y, 22 * scale, 22 * scale, color, .34);
  glow(c, x, y, 18 * scale, .86, color, .9);
  glow(c, x, y, .83, 10 * scale, color, .85);
  glow(c, x, y, 4 * scale, 4 * scale, '#ffffff', 1);
}

export function core(c: Brush, x: number, y: number, k: number, span: number) {
  glow(c, x, y, 210 * k, 154 * k, ink[0], .24);
  glow(c, x, y, span, 9 * k, ink[0], .48);
  glow(c, x, y, span, 1.4, ink[0], 1);
  glow(c, x, y, 1.3, 145 * k, ink[0], .68);
  glow(c, x, y, 76 * k, 76 * k, ink[0], .74);
  glow(c, x, y, 28 * k, 28 * k, ink[0], .99);
  glow(c, x, y, 11 * k, 11 * k, '#ffffff', 1);
}

// Generate the same grains on repeat visits without allocating them on the landing page.
function makeDust() {
  let seed = 1761;
  const random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  return Array.from({ length: 1800 }, (_, i) => {
    const u = random();
    const v = random();
    const angle = v * Math.PI * 2;
    return {
      u, v, cosA: Math.cos(angle), sinA: Math.sin(angle),
      w: random(), z: random(), tint: ink[i % ink.length],
      spread: random() + random() + random() - 1.5,
    };
  });
}
let grains: ReturnType<typeof makeDust> | undefined;
export function dust() { return grains ??= makeDust(); }

export type Frame = {
  c: Brush;
  g: {
    width: number;
    height: number;
    sheet: DOMRect;
    stack: DOMRect[];
    cx: number;
    cy: number;
    k: number;
  };
  t: number;
  hover: number;
  clock: number;
};
