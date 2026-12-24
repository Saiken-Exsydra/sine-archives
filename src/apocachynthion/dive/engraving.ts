type Context = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
export type Mote = { x: number; y: number; vx: number; vy: number; life: number; ink: boolean };
export const bands = ['Shallow', 'Deep', 'Abyssal'];
const { PI, sin, cos, abs, sqrt, min, max, round, floor, exp } = Math,
  TAU = 2 * PI;
export const clamp = (x: number, a = 0, b = 1) => max(a, min(b, x)),
  mix = (a: number, b: number, u: number) => a + (b - a) * u;
export const approach = (x: number, y: number, k: number, dt: number) => mix(x, y, 1 - exp(-k * dt));
const seed = (n: number) => () => ((n = (Math.imul(n, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
const navy = '#13294b',
  pearl = '#f3efe6',
  gold = '#e8c276',
  aqua = '#bdeef0',
  red = '#ff808b';
function stops(g: CanvasGradient, list: [number, string][]) {
  for (const [pos, color] of list) g.addColorStop(pos, color);
  return g;
}
const grad = (c: Context, x: number, y: number, X: number, Y: number, ...colors: string[]) =>
  stops(
    c.createLinearGradient(x, y, X, Y),
    colors.map((s, i) => [i / (colors.length - 1), s]),
  );
export function glow(c: Context, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'transparent');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
function line(c: Context, x: number, y: number, X: number, Y: number, col: Paint, w = 1) {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(X, Y);
  c.stroke();
}
function circle(c: Context, x: number, y: number, r: number, col: Paint, w = 0, a = 0, b = TAU) {
  c.beginPath();
  c.arc(x, y, max(0.01, r), a, b);
  if (w) {
    c.lineWidth = w;
    c.strokeStyle = col;
    c.stroke();
  } else {
    c.fillStyle = col;
    c.fill();
  }
}
function poly(c: Context, points: number[][], fill: Paint, stroke?: Paint, w = 1) {
  c.beginPath();
  for (const p of points) c.lineTo(p[0], p[1]);
  c.closePath();
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = w;
    c.stroke();
  }
}
function diamond(c: Context, x: number, y: number, r: number, col: Paint, stroke?: Paint) {
  poly(
    c,
    [
      [x, y - r],
      [x + r, y],
      [x, y + r],
      [x - r, y],
    ],
    col,
    stroke,
  );
}
export function star(c: Context, x: number, y: number, r: number, col: Paint) {
  poly(
    c,
    [
      [x, y - r],
      [x + 0.12 * r, y - r * 0.13],
      [x + 0.72 * r, y],
      [x + 0.12 * r, y + r * 0.13],
      [x, y + r],
      [x - 0.12 * r, y + r * 0.13],
      [x - 0.72 * r, y],
      [x - 0.12 * r, y - r * 0.13],
    ],
    col,
  );
}
function label(
  c: Context,
  s: string,
  x: number,
  y: number,
  color = pearl,
  size = 10,
  align: CanvasTextAlign = 'center',
  font = 'DivePlex, monospace',
) {
  c.font = '500 ' + size + 'px ' + font;
  c.textAlign = align;
  c.fillStyle = color;
  c.fillText(s, x, y);
}
function ticks(c: Context, x: number, y: number, r: number, n: number, col: Paint, step = 10, len = 12, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.beginPath();
  for (let i = 0; i < n; i++) {
    c.moveTo(0, -r);
    c.lineTo(0, -r + (i % step === 0 ? len : i % 5 === 0 ? len * 0.6 : len * 0.28));
    c.rotate(TAU / n);
  }
  c.strokeStyle = col;
  c.lineWidth = 0.8;
  c.stroke();
  c.restore();
}
function buffer(w: number, h: number) {
  const a = document.createElement('canvas');
  a.width = w;
  a.height = h;
  return a;
}
function grain(w: number, h: number, k = 1) {
  const a = buffer(w, h),
    c = a.getContext('2d')!,
    d = c.createImageData(w, h),
    rnd = seed(228);
  for (let j = 0; j < d.data.length; j += 4) {
    const v = rnd() * 255;
    d.data[j] = d.data[j + 1] = d.data[j + 2] = v;
    d.data[j + 3] = k * 30 * rnd();
  }
  c.putImageData(d, 0, 0);
  return a;
}
let texture: HTMLCanvasElement | undefined;
function grainOver(c: Context, w: number, h: number, alpha = 1) {
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = c.createPattern((texture ??= grain(300, 300, 1.1)), 'repeat')!;
  c.fillRect(0, 0, w, h);
  c.restore();
}
function noise(x: number) {
  const a = floor(x),
    p = x - a,
    f = (n: number) => {
      const k = sin(n * 357.32 + 17.7) * 21154.147;
      return k - floor(k);
    };
  return mix(f(a), f(a + 1), p * p * (3 - 2 * p)) - 0.5;
}
function rough(x: number) {
  return noise(x) + noise(x * 2.2) * 0.53 + noise(x * 4.7) * 0.25 + noise(9.2 * x) * 0.14 + noise(22 * x) * 0.075;
}
// Grade only the static engraving. The figure, metalwork and live lines stay separate.
function gradePrint(c: Context) {
  const ramp = ['#090b10', '#111821', '#1c303a', '#304e5d', '#527580', '#86adb6', '#bdeef0', '#f8f7f4'];
  const lut = new Uint32Array(256),
    colors = ramp.map((h) => parseInt(h.slice(1), 16));
  for (let k = 0; k < 256; k++) {
    const p = (k / 256) * (colors.length - 1),
      l = floor(p),
      v = p - l;
    const channel = (s: number) => round(mix((colors[l] >> s) & 255, (colors[l + 1] >> s) & 255, v));
    lut[k] = (255 << 24) | (channel(0) << 16) | (channel(8) << 8) | channel(16);
  }
  const frame = c.getImageData(0, 0, c.canvas.width, c.canvas.height),
    pixels = new Uint32Array(frame.data.buffer);
  for (let i = 0; i < pixels.length; i++) {
    const pixel = pixels[i],
      Y = ((pixel & 255) * 2 + ((pixel >> 8) & 255) * 5 + ((pixel >> 16) & 255)) >> 3;
    pixels[i] = lut[min(255, Y + (Y >> 2))];
  }
  c.putImageData(frame, 0, 0);
}
function seaPrint(c: Context, w: number, h: number, cx: number, surface: number, scale: number, rnd: () => number) {
  c.save();
  c.translate(cx, surface);
  c.scale(scale, scale);
  const a = -cx / scale,
    b = (w - cx) / scale,
    bottom = (h - surface) / scale;
  const g = grad(c, 0, -220, 0, 330, '#102440', '#355775', '#173b60', '#102442', '#061026', '#070c18');
  c.fillStyle = g;
  c.fillRect(a, -500, b - a, 1000);
  glow(c, 0, 0, 390, '#6eb4d591');
  glow(c, 0, -23, 199, '#ffedc392');
  // Hatching in the clouds and the thin illuminated horizon.
  for (let i = 0; i < 2500; i++) {
    const x = mix(a, b, rnd()),
      y = -rnd() * 210;
    const z =
      noise(x * 0.006 + y * 0.027) * 0.6 + noise(x * 0.014 - y * 0.03) * 0.35 + noise(x * 0.05 + y * 0.13) * 0.2;
    line(c, x, y, x + 6 + rnd() * 96, y + rnd() * 2 - 1, z > 0.05 ? '#ffdfb31d' : '#000c221c', 0.3 + rnd() * 1.3);
  }
  for (let i = 0; i < 500; i++) {
    const x = mix(a, b, rnd()),
      y = -rnd() * 215;
    circle(c, x, y, 0.3 + rnd() * 0.9, rnd() < 0.5 ? '#ffeba7ad' : '#faf7e7aa');
  }
  for (let i = 0; i < 2; i++) {
    c.beginPath();
    c.moveTo(a, 20);
    for (let x = a; x < b + 3; x += 1) {
      const y = -10 - abs(x) * (0.1 + 0.06 * i) * (0.6 + rough(x * 0.016 + i * 27)) + (rnd() - 0.5) * 1.7;
      c.lineTo(x, y);
    }
    c.lineTo(b, 20);
    c.fillStyle = i ? '#122e4ae8' : '#224a6bc7';
    c.fill();
  }
  c.fillStyle = grad(c, 0, -12, 0, bottom, '#477fa0', '#174671', '#0f2c53', '#091e3e', '#080f20');
  c.fillRect(a, -12, b - a, bottom + 13);
  glow(c, 0, -18, 338, '#88e4f1b5');
  glow(c, 0, -7, 155, '#f9e7c0b7');
  c.save();
  c.globalCompositeOperation = 'screen';
  for (let i = 0; i < 195; i++) {
    const x = (rnd() - 0.5) * 550,
      q = x * (1.2 + rnd()) + (rnd() - 0.5) * 130;
    const l = mix(130, 610, rnd());
    poly(
      c,
      [
        [x, -5],
        [x + rnd() * 13, -5],
        [q + rnd() * 35, l],
        [q, l],
      ],
      grad(c, 0, -8, 0, l, rnd() < 0.3 ? '#e1edd836' : '#7cc7ea22', '#3788cc00'),
    );
  }
  c.restore();
  // Short curled burin strokes form the sea surface.
  for (let n = 0; n < 95; n++) {
    let x = a,
      z = n / 94;
    const swell = (x: number) =>
      -12 +
      z * 56 +
      rough(x / (39 + z * 54) + sin(z * 2.1) * 1.3) * (0.28 + sin(z * PI) * 1.3) * (9 + min(abs(x) * 0.27, 80)) +
      rough(x * 0.11 + z * 3) * 5;
    while (x < b) {
      const l = rnd() * 59 + 4,
        light = rnd(),
        y = swell(x);
      c.beginPath();
      c.moveTo(x, y);
      for (let j = 1; j <= l; j += 1.5) c.lineTo(x + j, swell(x + j) + sin(j * 0.33) * 0.4);
      c.lineWidth = rnd() * 1.5 + 0.2;
      c.strokeStyle =
        light < 0.32 ? '#06162fa3' : light < 0.6 ? '#eef2e2ae' : light < 0.84 ? '#76a6c6ba' : '#1733547a';
      c.globalAlpha = 1 - z * z * z;
      c.stroke();
      if (light > 0.8)
        for (let i = 0; i < 9; i++) circle(c, x + rnd() * 21, y - rnd() * rnd() * 13, rnd() * 0.95, '#f8f3d7');
      x += l;
    }
  }
  c.globalAlpha = 1;
  // The cutaway is built from overlapping shelves, finely scored from lip to foot.
  for (const dir of [-1, 1]) {
    c.save();
    c.scale(dir, 1);
    const end = dir > 0 ? b : -a;
    for (let k = 0; k < 5; k++) {
      const offset = 50 * rnd(),
        rock = (x: number) =>
          bottom * (0.69 + k * 0.103) -
          x * (0.78 - k * 0.058) +
          rough(x / 64 + offset) * 79 +
          rough(x / 17 + offset) * 21 +
          max(0, 80 - x) * 1.75;
      c.beginPath();
      c.moveTo(0, bottom + 5);
      for (let x = 0; x <= end + 4; x += 1) c.lineTo(x, rock(x) + rnd() * 3);
      c.lineTo(end + 4, bottom + 5);
      c.closePath();
      c.fillStyle = ['#17426690', '#153456e8', '#0e2645', '#081a33', '#061123'][k];
      c.fill();
      c.save();
      c.clip();
      for (let i = 0; i < end * 1.35; i++) {
        let x = rnd() * end,
          y = rock(x),
          ang = rnd() * 0.5,
          dis = 20 + rnd() * 120;
        c.beginPath();
        c.moveTo(x, y);
        for (let j = 0; j < dis; j += 3)
          c.lineTo(x + ang * j + sin(j * 0.083) * 4 + rough(x * 0.04 + j * 0.023) * 13, y + j);
        c.lineWidth = rnd() * 1.8 + 0.35;
        c.strokeStyle = rnd() > 0.46 ? '#02091e78' : '#6d94b336';
        c.stroke();
      }
      for (let j = 0; j < 54; j++) {
        let x = rnd() * 20;
        while (x < end) {
          const len = rnd() * 85 + 6;
          c.beginPath();
          for (let i = x; i < x + len; i += 1.7)
            c.lineTo(i, rock(i - j * 0.37) + j * 1.75 + rough(i * 0.054 + j * 0.041) * 8 + rnd() * 2);
          c.lineWidth = rnd() * 1.2 + 0.1;
          c.strokeStyle = j < 4 ? '#bcdef489' : rnd() < 0.6 ? '#70abc44b' : '#05102788';
          c.stroke();
          x += len + rnd() * 80;
        }
      }
      c.restore();
    }
    c.restore();
  }
  for (let i = 0; i < 2800; i++) {
    const x = (rnd() - 0.5) * 1000,
      y = rnd() * bottom;
    circle(c, x, y, 0.15 + rnd() ** 4 * 1.4, rnd() < 0.27 ? '#f8d694b5' : '#baecff75');
  }
  c.restore();
}
export type CoverState = { cx: number; cy: number; s: number; tx: number; ty: number; px: number; py: number };
export function engrave(print: HTMLCanvasElement, diver: SVGSVGElement, hero: CoverState, w: number, h: number) {
  const d = min(2, max(1.4, devicePixelRatio)),
    // The stacked cover is taller than it is wide. Its canvas sits inside
    // the site's outer gutters, so its width differs from the viewport.
    mobile = h > w;
  print.width = round(w * d);
  print.height = round(h * d);
  const c = print.getContext('2d')!;
  c.scale(d, d);
  const rnd = seed(510);
  const cx = w * (mobile ? 0.48 : 0.687),
    s = mobile ? min(w / 445, (h - 340) / 390) : min(w / 1150, h / 610);
  const surface = mobile ? h - 276 * s : round(h * 0.267),
    cy = surface + 134 * s;
  Object.assign(hero, { cx, cy, s });
  seaPrint(c, w, h, cx, surface, s, rnd);
  gradePrint(c);
  c.fillStyle = mobile
    ? stops(c.createLinearGradient(0, 0, 0, surface), [
        [0, '#101115'],
        [0.6, '#141b21'],
        [1, '#10111500'],
      ])
    : stops(c.createLinearGradient(0, 0, w, 0), [
        [0, '#101115'],
        [0.27, '#14171dfb'],
        [0.415, '#13191fe6'],
        [0.57, '#0b161d42'],
        [0.67, '#10111500'],
        [0.81, '#10111542'],
        [1, '#090b11d6'],
      ]);
  c.fillRect(0, 0, w, h);
  c.fillStyle = grad(c, 0, h * 0.7, 0, h, '#10111500', '#090c12ac');
  c.fillRect(0, h * 0.7, w, h * 0.3);
  if (!mobile) {
    for (let i = 0; i < 920; i++) {
      let x = rnd() * w * 0.55,
        y = rnd() * h;
      circle(c, x, y, rnd() ** 3 * 1.3 + 0.08, rnd() < 0.52 ? '#bdeef054' : '#e2cbef55');
    }
  }
  // Compass, crosshairs and depth readings.
  c.save();
  c.translate(cx, cy);
  c.scale(s, s);
  for (const radius of [244, 238, 220, 182, 119]) {
    c.setLineDash(radius === 182 || radius === 119 ? [2, 5] : []);
    circle(c, 0, 0, radius, radius === 238 ? '#f8f7f4e0' : '#cdd2de90', radius === 238 ? 1.1 : 0.76);
  }
  c.setLineDash([]);
  ticks(c, 0, 0, 237, 240, '#e4f4ffce', 10, 16);
  for (let i = 0; i < 12; i++) {
    c.save();
    c.rotate((PI * i) / 6);
    line(c, 0, -250, 0, -192, '#cdd2de90', 0.8);
    diamond(c, 0, -238, i % 3 === 0 ? 5 : 3, aqua);
    c.restore();
  }
  c.setLineDash([6, 6]);
  line(c, -326, 0, 290, 0, '#cdd2de85', 0.8);
  c.setLineDash([]);
  line(c, 0, mobile ? -247 : -435, 0, 530, '#f8f7f4df', 1.1);
  star(c, 0, -238, 19, '#f8f7f4');
  star(c, 0, 238, 15, aqua);
  for (let i = 0; i < 22; i++) {
    const a = rnd() * TAU,
      r = 146 + rnd() * 172;
    star(c, cos(a) * r, sin(a) * r, 2 + rnd() * 6, '#f8f7f4b0');
  }
  for (let i = 0; i < 3; i++) {
    const y = -76 + i * 107,
      x = sqrt(238 ** 2 - y * y),
      end = min((w - cx) / s - 16, 390);
    if (end > 332) line(c, x - 27, y, end - 114, y, '#cdd2debe', 0.83);
    diamond(c, x, y, 4, '#101115', aqua);
    if (end > 332) label(c, bands[i].toUpperCase().split('').join(' '), end - 105, y + 4, '#f8f7f4', 11, 'left');
  }
  c.restore();
  grainOver(c, w, h, 0.59);
  diver.style.width = 98 * s + 'px';
  diver.style.left = cx - 49 * s + 'px';
  diver.style.top = cy - 98 * s + 'px';
}
const specks = Array.from({ length: 180 }, () => [Math.random(), Math.random(), Math.random()]);
export function drift(
  c: Context,
  w: number,
  h: number,
  dt: number,
  t: number,
  hero: CoverState,
  diver: SVGSVGElement,
  reduced: boolean,
) {
  const { cx, cy, s, tx, ty } = hero;
  let { px, py } = hero;
  px = approach(px, reduced ? 0 : tx, 3, dt);
  py = approach(py, reduced ? 0 : ty, 3, dt);
  const bob = (sin(0.91 * t) * 5 + py) * s;
  diver.style.transform = 'translate(' + px * s + 'px,' + bob + 'px) rotate(' + sin(t * 0.64) * 2 + 'deg)';
  c.clearRect(0, 0, w, h);
  c.translate(cx, cy);
  c.scale(s, s);
  glow(c, px, -133, 83 + sin(t) * 9, '#f8f7f474');
  star(c, 0, -134, 15 + sin(t) * 4, '#f8f7f4');
  for (const [a, b, z] of specks) {
    const y = ((b * 460 - ((t * (6 + z * 14)) % 460) + 460) % 460) - 145;
    const x = (a - 0.5) * (b > 0.62 ? 630 : 75 + abs(y - 24) * 0.57) + sin(y * 0.032 + t * 0.44 + z * 15) * 9;
    c.globalAlpha = 0.3 + 0.24 * sin(t * 0.9 + 11 * z);
    circle(c, x + px, y, 0.4 + z * 1.65, pearl, z > 0.65 ? 0.7 : 0);
  }
  c.globalAlpha = 1;
  const y = 129 + bob / s;
  star(c, 0, y, 10, aqua);
  circle(c, 0, y, 16 + sin(t) * 2, '#cdd2dea0', 0.8);
  hero.px = px;
  hero.py = py;
}
export function etchGuides(c: Context, hammer: boolean, nail: number) {
  const ink = '#cdd2de80',
    sepia = '#bdeef096',
    text = '#f8f7f4';
  circle(c, 306, 210, 184, ink, 0.8);
  circle(c, 306, 210, 189, sepia, 0.65);
  ticks(c, 306, 210, 183, 180, sepia, 15, 13);
  circle(c, 306, 210, 150, ink, 0.6, 3, 5.75);
  c.setLineDash([5, 5]);
  circle(c, 306, 210, 138, ink, 0.65);
  line(c, 306, 0, 306, 442, ink, 0.8);
  line(c, 48, 210, 570, 210, ink, 0.7);
  line(c, 75, 58, 555, 337, ink, 0.8);
  line(c, 181, 60, 181, 341, ink, 0.9);
  c.setLineDash([]);
  for (const p of [
    [306, 21],
    [306, 399],
    [117, 210],
    [495, 210],
  ])
    diamond(c, p[0], p[1], 4, '#bdeef0');
  for (const [x, y] of [
    [76, 51],
    [551, 51],
    [76, 407],
    [551, 407],
  ]) {
    line(c, x - 9, y, x + 9, y, ink);
    line(c, x, y - 9, x, y + 9, ink);
  }
  for (const [s, x, y, X, Y] of [
    ['Hammer', 420, 75, 278, 111],
    ['Nail', 32, 282, 173, 300 + 48 * nail],
    ['Wood', 462, 335, 404, 364],
  ] as const) {
    if (s === 'Hammer' && !hammer) continue;
    const r = X > x ? 1 : -1;
    label(c, s, x, y, text, 24, 'left', 'DiveFolio, serif');
    line(c, x, y + 7, x + 101, y + 7, ink);
    line(c, x + (r < 0 ? 0 : 101), y + 7, X, Y, ink);
    circle(c, X, Y, 2.3, text);
  }
}
export function timber(c: Context, d: number) {
  const rnd = seed(117),
    ink = '#b4b3b5';
  c.save();
  const face = [
    [94, 369],
    [379, 369],
    [379, 427],
    [94, 427],
  ];
  poly(
    c,
    [
      [94, 369],
      [143, 343],
      [425, 343],
      [379, 369],
    ],
    '#8b8680',
    ink,
    1.4,
  );
  poly(c, face, grad(c, 0, 369, 0, 428, ...['#695f59', '#403c40']), ink, 1.4);
  poly(
    c,
    [
      [379, 369],
      [425, 343],
      [425, 397],
      [379, 427],
    ],
    '#39343a',
    ink,
  );
  for (let i = 0; i < 113; i++) {
    const front = i > 35,
      y = front ? 370 + rnd() * 55 : 344 + rnd() * 24,
      x = front ? 94 : 94 + 1.86 * (369 - y);
    const a = x + rnd() * 105,
      b = a + rnd() * (x + 278 - a);
    c.beginPath();
    for (let j = a; j <= b; j += 3)
      c.lineTo(j, y + sin(j * 0.037 + y * 0.6) * 1.2 + noise(j * 0.074 + i) * 1.6 + sin(j * 0.056) * 1.4);
    c.strokeStyle = rnd() < 0.35 ? '#151514bd' : ink;
    c.lineWidth = rnd() * 0.87 + 0.17;
    c.stroke();
  }
  for (let i = 0; i < 24; i++) line(c, 380 + i * 1.9, 369 - i, 380 + i * 1.9, 425 - i * 1.24, ink, 0.7);
  for (let i = 0; i < 5; i++) {
    c.beginPath();
    c.ellipse(292, 397, 5 + i * 5, 1 + i * 1.55, -0.04, 0, TAU);
    c.strokeStyle = ink;
    c.stroke();
  }
  const y = 293 + 59 * d;
  c.fillStyle = grad(c, 176, 0, 186, 0, '#1a2638', '#eff7ed', '#1a2434');
  c.fillRect(176, y, 10, 355 - y);
  c.strokeStyle = '#243449';
  c.lineWidth = 1;
  c.strokeRect(176, y, 10, 355 - y);
  c.fillStyle = grad(c, 166, 0, 196, 0, '#192434', '#eceee6', '#203146');
  c.fillRect(166, y, 30, 6);
  c.beginPath();
  c.ellipse(181, y, 15, 3, 0, 0, TAU);
  c.fillStyle = '#dce5e5';
  c.fill();
  c.stroke();
  c.restore();
}
export function dust(list: Mote[], x: number, y: number, n: number, ink: boolean) {
  for (let k = 0; k < n; k++) {
    const a = Math.random() * TAU,
      r = (ink ? 120 : 235) * Math.random();
    list.push({ x, y, vx: r * cos(a), vy: r * sin(a) - 80, life: 0.35 + Math.random() * 0.61, ink });
  }
}
export function particles(c: Context, list: Mote[], dt: number, col: Paint) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    p.life -= dt;
    if (p.life <= 0) {
      list.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += (p.ink ? 48 : 410) * dt;
    c.globalAlpha = clamp(p.life * 1.8);
    circle(c, p.x, p.y, 2.8 * p.life, p.ink ? col : '#d7a461');
  }
  c.globalAlpha = 1;
}
const anchorBody = new Path2D(
  'M-4 -34 H4 L6 30 Q24 30 35 12 L26 10 L47 -5 L48 22 L42 17 Q34 38 9 44 L0 52 L-9 44 Q-34 38 -42 17 L-48 22 L-47 -5 L-26 10 L-35 12 Q-24 30 -6 30Z',
);
function anchor(c: Context, x: number, y: number, s: number, t: number, tilt = 0) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.translate(0, -42);
  c.rotate(tilt);
  c.translate(0, 42);
  const metal = grad(c, -48, -4, 44, 28, '#f8f7f4', '#a1b4c7', '#f8f7f4', '#76889a', '#cdd2de', '#ffffff');
  const shaft = grad(c, -6, 0, 6, 0, '#60717f', '#b6d6e0', '#fff', '#738696', '#f5eff9');
  const accent = aqua;
  glow(c, 0, 4, 78, accent + '38');
  c.shadowColor = '#030714de';
  c.shadowBlur = 6;
  c.shadowOffsetY = 2;
  c.fillStyle = metal;
  c.fill(anchorBody);
  c.lineWidth = 3.6;
  c.strokeStyle = '#06121e';
  c.stroke(anchorBody);
  c.shadowBlur = 0;
  c.shadowOffsetY = 0;
  c.strokeStyle = '#f8f7f4';
  c.lineWidth = 1.6;
  c.stroke(anchorBody);
  c.save();
  c.clip(anchorBody);
  c.fillStyle = shaft;
  c.fillRect(-6, -35, 12, 69);
  for (let i = 0; i < 20; i++) line(c, -48 + i * 5, 54, -58 + i * 5, 21, '#1523356e', 0.72);
  c.restore();
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    poly(
      c,
      [
        [47, -4],
        [39, 12],
        [47, 20],
      ],
      '#536677',
      '#f8f7f4',
      0.65,
    );
    c.beginPath();
    c.moveTo(42, 12);
    c.quadraticCurveTo(31, 35, 4, 37);
    c.strokeStyle = '#5b6e82';
    c.lineWidth = 1.55;
    c.stroke();
    line(c, 47, -4, 34, 9, '#ffffff', 1.4);
    c.restore();
  }
  circle(c, 0, -43, 9, '#0a1926', 8);
  circle(c, 0, -43, 9, metal, 5);
  circle(c, 0, -43, 11.5, pearl, 1);
  poly(
    c,
    [
      [-27, -24],
      [27, -24],
      [27, -17],
      [-27, -17],
    ],
    grad(c, 0, -24, 0, -17, '#ffffff', '#cdd2de', '#758795'),
    '#f8f7f4',
    1,
  );
  for (const sign of [-1, 1]) circle(c, sign * 27, -20.5, 4.4, metal);
  for (let i = 0; i < 3; i++) line(c, -6, -13 + i * 3, 6, -14 + i * 3, '#2a4054', 1.1);
  diamond(c, 0, 35, 7, '#1c3040', pearl);
  diamond(c, 0, 35, 3, accent);
  star(c, -7, -48, 6 + 2 * sin(t * 1.6), '#fff');
  star(c, 42, 1, 4 + sin(t * 2.2), accent);
  c.restore();
}
export function cutaway(w: number, h: number) {
  const a = buffer(w * 1.45, h * 1.45),
    c = a.getContext('2d')!;
  c.scale(1.45, 1.45);
  seaPrint(c, w, h, w / 2, 52, h / 540, seed(289));
  gradePrint(c);
  c.fillStyle = grad(c, 0, 0, 0, h, '#10111541', '#10111524', '#0a0b1291');
  c.fillRect(0, 0, w, h);
  grainOver(c, w, h, 0.7);
  for (let i = 0; i < 2; i++) {
    c.strokeStyle = aqua + '88';
    c.lineWidth = 0.8;
    c.strokeRect(10 + i * 4, 10 + i * 4, w - 20 - i * 8, h - 20 - i * 8);
  }
  return a;
}
function ripples(c: Context, x: number, y: number, r: number, t: number, color = pearl) {
  c.save();
  c.translate(x, y);
  c.scale(1, 0.24);
  for (let i = 0; i < 4; i++) {
    const age = (t * 0.38 + i * 0.25) % 1;
    c.globalAlpha *= 1 - age;
    circle(c, 0, 0, r * (0.1 + 0.9 * age), color, 1.5);
    c.globalAlpha = 1;
  }
  c.restore();
}
export function plumb(c: Context, w: number, h: number, t: number, d: number, lean: number, angle: number) {
  const b = Math.min(2, Math.floor(d * 3)),
    x = w / 2,
    y = h * (0.14 + 0.75 * d),
    s = min(0.94, w / 480, h / 520),
    metal = aqua;
  c.fillStyle = 'rgba(2,6,18,' + d * 0.72 + ')';
  c.fillRect(14, 14, w - 28, h - 28);
  for (let k = 0; k < 3; k++) {
    const Y = h * (0.14 + 0.26 * k);
    c.setLineDash([4, 5]);
    line(c, 30, Y, w - 30, Y, '#dcf6ff83');
    c.setLineDash([]);
    label(
      c,
      ['I', 'II', 'III'][k],
      w * 0.16,
      Y + h * 0.135,
      k === b ? metal : '#cdd2debd',
      22,
      'center',
      'DiveFolio, serif',
    );
    label(c, bands[k].toUpperCase(), w * 0.76, Y + h * 0.135, k === b ? metal : '#cdd2debd', w < 400 ? 10 : 12);
  }
  for (let i = 0; i <= 60; i++) {
    let Y = h * (0.14 + 0.013 * i);
    line(c, w - 31, Y, w - (i % 5 ? 36 : 44), Y, '#d6e6edb5');
  }
  label(c, 'SURFACE', w * 0.18, 40, pearl, 10);
  const eye = max(14, y - s * 50);
  line(c, x, 14, x + lean, eye, metal, 1.65);
  line(c, x + 3, 14, x + lean + 3, eye, '#f8f7f49e', 0.8);
  ripples(c, x, y + 35 * s, w * 0.28, t, metal);
  anchor(c, x + lean, y, s, t, angle);
}
function frost(c: Context, w: number, h: number, y: number, cx: number, force: number, hostile: boolean) {
  const tint = hostile ? '#ff5366' : '#e1f8ff',
    rnd = seed(246),
    r = h * (0.03 + 0.15 * force);
  c.save();
  c.translate(0, y);
  c.fillStyle = grad(
    c,
    0,
    -r,
    0,
    0,
    '#99ccff00',
    hostile ? '#dc425644' : '#bfdef62b',
    hostile ? '#ff69778c' : '#c8ebffd0',
  );
  c.fillRect(0, -r, w, r);
  line(c, 0, 0, w, 0, tint, 1.6);
  for (let i = 0; i < 34; i++) {
    const x = rnd() * w;
    poly(
      c,
      [
        [x, 0],
        [x + rnd() * 70 - 35, -r * rnd()],
        [x + rnd() * 100, -r * 0.18],
      ],
      '#d9e9ff0d',
      '#d9e9ff5c',
      0.55,
    );
  }
  for (let i = 0; i < 19; i++) {
    let x = cx,
      y = 0;
    const a = -rnd() * PI;
    for (let j = 0; j < 7; j++) {
      const len = (5 + rnd() * 28) * (0.23 + force),
        X = x + len * cos(a + rnd() - 0.5),
        Y = min(0, y + len * sin(a + rnd() - 0.5));
      line(c, x, y, X, Y, tint, 0.42 + rnd() * 0.64);
      x = X;
      y = Y;
    }
  }
  c.restore();
}
function trace(
  c: Context,
  left: number,
  right: number,
  fn: (x: number) => number,
  color: string,
  width = 1,
  step = 2,
) {
  c.beginPath();
  for (let x = left; x <= right; x += step) c.lineTo(x, fn(x));
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke();
}
function braid(c: Context, x: number, y: number, h: number, r: number, t: number) {
  for (let k = 0; k < 2; k++) {
    c.beginPath();
    for (let i = 0; i < h; i += 2) {
      const p = i / h;
      c.lineTo(x + cos(p * PI * 6 + t * 1.6 + PI * k) * r * (0.4 + 0.6 * sin(PI * p)), y + i);
    }
    c.strokeStyle = k ? gold : aqua;
    c.lineWidth = 1.4;
    c.stroke();
  }
}
function wire(
  c: Context,
  x: number,
  y: number,
  w: number,
  t: number,
  heavy: boolean,
  progress = 1,
  markers = true,
) {
  const col = heavy ? red : aqua,
    span = w * 0.5 * progress;
  c.save();
  c.beginPath();
  c.rect(x - span, 0, 2 * span, 2000);
  c.clip();
  for (let i = -2; i <= 2; i++) line(c, 0, y + i * 2, w, y + i * 2, i ? col + '48' : col, i === 0 && heavy ? 5 : 1);
  if (markers)
    for (let i = -1; i <= 1; i++) {
      const X = x + i * w * 0.195;
      diamond(c, X, y, 9, '#07172a', col);
      circle(c, X, y, 2.8, pearl);
    }
  const p = (t * 0.8) % 1;
  for (const dir of [-1, 1]) {
    glow(c, x + dir * w * 0.5 * (1 - p), y, 29, col + '75');
    star(c, x + dir * w * 0.5 * (1 - p), y, 9, pearl);
  }
  if (!heavy) {
    line(c, x, y, x, max(0, y - 110), col + 'b0');
    for (let i = 0; i < 3; i++) {
      let y0 = y - ((p + i / 3) % 1) * 98;
      line(c, x - 6, y0 + 6, x, y0, col, 1.4);
      line(c, x, y0, x + 6, y0 + 6, col, 1.4);
    }
  }
  c.restore();
}
export function harmonic(c: Context, w: number, h: number, t: number, mode: number, out: boolean, amount: number) {
  const X = w / 2,
    Y = h * (mode === 1 ? 0.32 + amount * 0.39 : 0.49),
    W = w * 0.88,
    L = (w - W) * 0.5;
  const r = min(w, h) * 0.36;
  circle(c, X, Y, r, '#dce9f573', 0.8);
  ticks(c, X, Y, r, 120, '#cdd2de96', 10, 12);
  if (mode === 0)
    for (let i = 0; i < 2; i++) {
      const x = X + (i ? 1 : -1) * r * 0.35;
      for (let k = 0; k < 3; k++) {
        const p = (k / 3 + t * 0.29 + i * (out ? 0.21 : 0)) % 1;
        circle(c, x, Y, p * r * 0.95, out ? '#ff9b9d85' : '#bdeef0a1', 0.82);
      }
      trace(
        c,
        L,
        w - L,
        (v) =>
          Y +
          r * (i ? 1 : -1) * 0.79 +
          sin(v * (out && i ? 0.103 : 0.072) - t * 2 + i * (out ? PI : 0)) * (out ? 13 : 5),
        out ? red : aqua,
        1,
      );
    }
  if (mode === 1) {
    braid(c, X, 31, max(1, Y - 31), w * 0.103, t);
    for (let i = 0; i < 2; i++) {
      const x = X + (i ? 1 : -1) * w * 0.19;
      line(c, x, 34, x, Y, i ? aqua : gold, 1.25);
      circle(c, x, Y, 9, navy);
      circle(c, x, Y, 9, i ? aqua : gold, 1.6);
      diamond(c, x, Y, 4, i ? aqua : gold);
      line(c, x, Y + 17, x, Y + 38, i ? aqua : gold);
      diamond(c, x, Y + 38, 3, i ? aqua : gold);
    }
  }
  if (mode === 2) wire(c, X, Y, w, t, false, 1, false);
  // Keep the same two people on either side of the Academy glyph in every relation.
  const captionY = Y - (mode === 0 ? 0 : 15);
  label(c, 'JOHN', w * 0.16, captionY, mode === 1 ? gold : pearl, w < 360 ? 9 : 11);
  label(c, 'TEACHER', w * 0.84, captionY, aqua, w < 360 ? 9 : 11);
  label(
    c,
    mode === 1 ? '↕   LINKED' : mode === 2 ? '↑   WAY UP' : out ? 'OUT OF RHYTHM' : 'IN RHYTHM',
    X,
    h - 26,
    mode === 0 && out ? red : pearl,
  );
  return Y;
}
export function weighted(
  c: Context,
  w: number,
  h: number,
  y: number,
  t: number,
  free: boolean,
  won: boolean,
  shock: number,
) {
  const x = w / 2,
    col = aqua;
  y = clamp(y, 57, h - 55);
  const cap = 57;
  line(c, w * 0.08, cap, w * 0.92, cap, '#c7e9ff91');
  label(c, 'SURFACE', w * 0.12, cap - 9, pearl, 10, 'left');
  if (!won) {
    for (let k = 0; k < 16; k++) {
      const p = (k / 16 + t * 0.17) % 1;
      line(c, x - w * 0.37, p * h, x - w * 0.37 + 7, p * h, col + '95', 0.9);
      line(c, x + w * 0.37, p * h, x + w * 0.37 - 7, p * h, col + '95', 0.9);
    }
  }
  line(c, x, cap, x, y, col, free ? 1.7 : 2.4);
  for (let j = cap + 4; j < y - 20 && !free; j += 10) {
    c.beginPath();
    c.ellipse(x, j, 3 + (round(j / 10) % 2), 7, 0, 0, TAU);
    c.strokeStyle = col;
    c.lineWidth = 1.5;
    c.stroke();
  }
  for (let i = 0; i < 3; i++) {
    let Y = mix(y - 9, cap, (i / 3 + t * 0.48) % 1);
    if (Y < cap || won) continue;
    line(c, x - 22, Y + 7, x - 15, Y, col);
    line(c, x - 15, Y, x - 8, Y + 7, col);
  }

  ripples(c, x, y + 26, w * 0.32, t, col);
  anchor(c, x, y, min(0.76, w / 430), t, shock * 0.086);
  if (shock) circle(c, x, y, 32 + (1 - shock) * 54, 'rgba(255,174,124,' + shock + ')', 1.4);
  label(c, won ? 'RETURNED' : free ? '↑   CLIMB' : '↓   SINKING', x + min(49, w * 0.15), y, pearl, 10, 'left');
}
export type Contact = 'hostile' | 'stable';

export function blocked(
  c: Context,
  w: number,
  h: number,
  y: number,
  ice: number,
  t: number,
  contact: Contact,
  stress: number,
  lock: number,
  light: number,
) {
  const x = w / 2;
  const capture = contact === 'hostile';
  const reaching = light > 0.5;
  c.save();
  c.beginPath();
  c.rect(14, 14, w - 28, h - 28);
  c.clip();
  c.globalAlpha = 1 - light;
  c.fillStyle = '#511426b5';
  c.fillRect(0, 0, w, h);
  if (light > 0.002) {
    c.globalAlpha = light;
    c.fillStyle = grad(c, 0, 0, 0, h, '#63c9ff61', '#28548aa8', '#13294b88');
    c.fillRect(0, 0, w, h);
    glow(c, x, 0, h * 0.8, '#98deff91');
    for (let i = 0; i < 9; i++) {
      const spread = (i - 4) / 9 + sin(t * 0.55 + i) * 0.025;
      poly(c, [[x + w * spread * 0.32, 0], [x + w * spread - 18, y], [x + w * spread + 18, y]],
        grad(c, 0, 0, 0, y, '#caecff42', '#8cd0ff00'));
    }
  }
  c.restore();
  // The signal shows a direction. The marker stays below the ice even in blue light.
  frost(c, w, h, ice, x, stress, !reaching);
  // Slack coils respond to the motion, leaving no taut path to the surface.
  const n = 120;
  c.beginPath();
  for (let i = 0; i <= n; i++) {
    const p = i / n;
    c.lineTo(
      x + sin(p * PI * 5 + t * 0.75) * w * 0.106 * sin(p * PI),
      mix(y, h * 0.87, p) + sin(TAU * 3 * p) * h * 0.043,
    );
  }
  c.strokeStyle = capture ? red : '#f8ecd8c9';
  c.lineWidth = 1.7;
  c.stroke();
  wire(c, x, y, w, t, capture, lock);
  glow(c, x, y, 62, capture ? '#ff3142b1' : '#d3f3ff57');
  diamond(c, x, y, 12, navy, capture ? red : pearl);
  star(c, x, y, 8, pearl);
  if (stress) ripples(c, x, ice, w * 0.47, t * 3, capture ? red : pearl);
  line(c, x, y - 13, x, max(ice, y - 48), reaching ? aqua : red, 1.6);
  if (stress > 0.1) {
    line(c, x - 13, ice + 1, x + 13, ice + 1, red, 4);
    star(c, x, ice, 14, pearl);
  }
  c.save();
  c.shadowColor = '#000';
  c.shadowBlur = 6;
  c.shadowOffsetY = 1;
  label(c, reaching ? '↑   WAY UP' : 'BLOCKED', x, ice - 19, pearl, w < 400 ? 10 : 12);
  c.restore();
  label(c, capture ? 'DIRECTED CAPTURE' : 'STABLE CONTACT', x, h - 23, capture ? red : pearl, 10);
}

// The head stays on John's vertical line. The horizontal span marks the
// additional Reach needed for the whole tool. Coordinates match the SVG.
export function anchorStudy(c: Context, t: number, reach: number, guide: number, offset: number) {
  const x = 152,
    y = 113,
    end = x + 312 * reach;
  glow(c, x, 231, 232, '#477a8f40');
  for (const radius of [75, 80, 131]) {
    c.setLineDash(radius === 131 ? [3, 6] : []);
    circle(c, x, 267, radius, '#aecedf65', 0.9);
  }
  c.setLineDash([]);
  ticks(c, x, 267, 131, 120, '#cdd2de9e', 10, 13);
  for (const sign of [-1, 1]) {
    const x0 = 310 + sign * 277;
    for (const y0 of [40, 407]) {
      line(c, x0 - 8, y0, x0 + 8, y0, '#cdd2de99');
      line(c, x0, y0 - 8, x0, y0 + 8, '#cdd2de99');
    }
  }
  line(c, x, 16, x, 406, '#d3f7fa', 1.6);
  star(c, x, 22, 11, pearl);
  anchor(c, x, y, 0.72, t);
  label(c, 'Anchor Line', x + 18, 36, aqua, 24, 'left', 'DiveFolio, serif');
  label(c, 'Metal', x, 435, pearl, 27, 'center', 'DiveFolio, serif');
  c.setLineDash([4, 6]);
  line(c, 42, 267, 566, 267, '#cdd2de7d');
  c.setLineDash([]);
  if (reach < 0.02) return;
  c.save();
  c.globalAlpha = reach;
  const wobble = offset * (1 - guide);
  trace(c, x + 40, end, (u) => y + wobble * sin((u - x) * 0.046 + t * 3) * 0.9, aqua, 1.4);
  line(c, end, y + wobble, end + offset, 235 + offset, '#cdd2de8c', 1.1);
  diamond(c, end, y + wobble, 6, pearl);
  label(c, 'Reach', x + 174, 74, aqua, 26, 'center', 'DiveFolio, serif');
  for (let j = 0; j < 3; j++) {
    const p = (t * 0.34 + j / 3) % 1;
    const u = x + 48 + p * (end - x - 48);
    star(c, u, y + wobble * sin((u - x) * 0.046 + t * 3) * 0.9, 7, pearl);
  }
  c.globalAlpha *= guide;
  if (guide > 0.01) {
    const left = x + 40;
    for (let i = 0; i < 9; i++) {
      const a = left + ((end - left) * i) / 9,
        b = left + ((end - left) * (i + 1)) / 9;
      const col = ['#e2cbefc0', '#bdeef0c0', '#f5e9d0c0'][i % 3];
      for (const s of [-1, 1]) {
        poly(
          c,
          [
            [a, y],
            [(a + b) / 2, y + 17 * s],
            [b, y],
          ],
          i % 2 ? '#bdeef021' : '#e2cbef33',
          col,
        );
        line(c, a, y + s * 17, b, y + s * 17, col);
      }
    }
    glow(c, end, y, 75, '#e2cbef77');
    diamond(c, end, y, 21, '#111821', aqua);
    diamond(c, end, y, 12, '#e2cbef', pearl);
    star(c, end, y, 18, pearl);
  }
  c.restore();
}

// The lower edge of the folio. These engraved shelves and sand contours
// are drawn only on resize. Their moving anchor is a separate, small layer.
export function engraveFloor(print: HTMLCanvasElement, w: number, h: number) {
  const scale = min(1.6, devicePixelRatio);
  print.width = round(w * scale);
  print.height = round(h * scale);
  const c = print.getContext('2d')!;
  c.scale(scale, scale);
  const rnd = seed(1971);
  const cx = w / 2;
  const margin = max(20, (w - 620) * 0.45);
  const ridge = h - 116;
  c.fillStyle = grad(c, 0, 0, 0, h, '#13161c00', '#101820', '#091019', '#090d14', '#080b10');
  c.fillRect(0, 0, w, h);
  // Light refracts along the lips of the glass. Leave an open reading column.
  for (const side of [-1, 1]) {
    c.save();
    if (side === 1) {
      c.translate(w, 0);
      c.scale(-1, 1);
    }
    const width = min(w * 0.37, margin + 79);
    glow(c, 0, h * 0.49, width * 1.15, '#4565746b');
    for (let j = 0; j < 6; j++) {
      const taper = 1 - j * 0.12;
      const phase = rnd() * 100;
      const edge = (y: number) =>
        width *
        taper *
        clamp(y / (h * 0.22)) *
        (0.64 +
          0.14 * sin(y * 0.013 + phase) +
          0.13 * sin(y * 0.006 + phase) +
          0.24 * rough(y / 92 + phase) +
          0.12 * rough(y / 23 + phase));
      c.beginPath();
      c.moveTo(-5, 0);
      for (let y = 0; y <= h + 2; y += 2) c.lineTo(edge(y), y);
      c.lineTo(-5, h);
      c.closePath();
      c.fillStyle = grad(c, 0, 0, 0, h, '#11161c00', '#13222d9f', '#0f1b28db', '#070a11');
      c.fill();
      c.save();
      c.clip();
      for (let k = 0; k < 72; k++) {
        const top = rnd() * h,
          x = edge(top) * rnd();
        poly(
          c,
          [
            [x, top],
            [x - width * 0.18, top + 38],
            [x - width * 0.2, top + 210 * rnd()],
          ],
          k % 2 ? '#a5cde410' : '#05060860',
          '#bdeef00c',
          0.7,
        );
      }
      for (let k = 0; k < 44; k++) {
        const offset = k * (width / 54);
        let y = rnd() * 60;
        while (y < h) {
          const limit = y + rnd() * 130 + 20;
          c.beginPath();
          for (let v = y; v < limit; v += 2)
            c.lineTo(edge(v + k * 0.67) - offset + rough(v * 0.047 + k * 0.012) * k * 0.7, v);
          c.strokeStyle = k < 3 ? '#b8e5ec60' : rnd() > 0.5 ? '#87b3ca25' : '#0108106a';
          c.lineWidth = rnd() * 0.87 + 0.22;
          c.stroke();
          y = limit + rnd() * 75;
        }
      }
      c.restore();
    }
    c.restore();
  }
  // A distant glint on the horizon and fine lines cut across the black sand.
  c.save();
  c.translate(cx, ridge);
  c.scale(1, 0.27);
  glow(c, 0, 0, w * 0.59, '#8caebb46');
  glow(c, 0, 0, 255, '#d8ecf340');
  c.restore();
  for (let j = 0; j < 7; j++) {
    const phase = 9 + j * 6.3;
    const surface = (x: number) =>
      ridge +
      j * 17 -
      (x / cx - 1) ** 2 * (94 - j * 10) +
      (sin(x * 0.009 + phase) * 13 + rough(x * 0.013 + phase) * 22) * (0.29 + abs(x / cx - 1));
    c.beginPath();
    c.moveTo(0, h);
    for (let x = 0; x < w + 3; x += 2) c.lineTo(x, surface(x));
    c.lineTo(w, h);
    c.closePath();
    c.fillStyle = grad(c, 0, ridge - 78, 0, h, '#253545', '#111923', '#05070b');
    c.fill();
    c.save();
    c.clip();
    for (let k = 0; k < 22; k++) {
      let x = rnd() * 18;
      while (x < w) {
        const stop = x + 25 + rnd() * 110;
        c.beginPath();
        for (let v = x; v <= stop; v += 1.7)
          c.lineTo(v, surface(v + k * 1.43) + k * 1.3 + rough(v * 0.054 + j) * 2.1);
        c.strokeStyle = k < 2 ? '#d9f7ff99' : rnd() > 0.5 ? '#aacad740' : '#030409aa';
        c.lineWidth = rnd() + 0.23;
        c.stroke();
        x = stop + rnd() * 34;
      }
    }
    for (let i = 0; i < w * 1.6; i++) {
      const x = rnd() * w;
      circle(c, x, surface(x) + rnd() * 56, 0.2 + 0.94 * rnd(), rnd() < 0.25 ? '#f4e9d689' : '#000312ba');
    }
    c.restore();
  }
  for (let i = 0; i < 1150; i++) {
    const x = rnd() * w,
      y = rnd() * h;
    if (abs(x - cx) < min(w * 0.38, 354) && y < ridge) continue;
    circle(c, x, y, rnd() ** 3 * 1.3 + 0.15, rnd() > 0.6 ? '#bdeef065' : '#e2cbef54');
  }
  grainOver(c, w, h, 0.55);
  c.globalCompositeOperation = 'destination-in';
  c.fillStyle = grad(c, 0, 0, 0, 170, 'transparent', '#000');
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'source-over';
}

export function lastAnchor(c: Context, w: number, h: number, t: number) {
  const s = min(w / 460, h / 238);
  c.translate(w / 2, h / 2);
  c.scale(s, s);
  glow(c, 0, 0, 121, '#91cad331');
  for (const radius of [82, 88, 101]) {
    circle(c, 0, 0, radius, '#bce1eb70', 0.8);
  }
  ticks(c, 0, 0, 88, 96, '#cdd2deb0', 8, 11);
  line(c, -220, 0, 220, 0, grad(c, -220, 0, 220, 0, '#bdeef000', '#bdeef086', '#bdeef000'), 0.9);
  line(c, 0, -120, 0, -34, '#ddf9ff9a', 1.35);
  for (const sign of [-1, 1]) {
    diamond(c, sign * 101, 0, 5, pearl);
    star(c, sign * 144, 0, 10, aqua);
  }
  star(c, 0, -88, 12, pearl);
  star(c, 0, 88, 8 + 2 * cos(t), pearl);
  anchor(c, 0, 0, 0.97, t, 0.035 * sin(t));
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const a = sign * (t * 0.19 + (j * TAU) / 3);
      star(c, 101 * cos(a), 101 * sin(a), 5, aqua);
    }
  }
}
