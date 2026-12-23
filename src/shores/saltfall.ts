import { glow, ink, mix, step, type Brush } from '../infinite-index/parallaxLight';
import { tide } from './tide';

const { sin, cos, PI } = Math;
const tones = [
  ['#d3d7df', ink[3], ink[1]], ['#cca56a', '#f4d398', ink[0]], ['#b6c7bb', '#e6eccb', ink[3]],
];
const range = (a: number, b: number, t: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const pulse = (a: number, b: number, d: number, t: number) => step(a, b, t) * (1 - step(b, d, t));

// Only the salt is visible here. Each room supplies its own end of the path.
export const handoff = .32;

function sequence(seed: number) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
}

function scatter(width: number, height: number) {
  const random = sequence(207);
  const count = Math.round(Math.min(3150, Math.max(1250, width * 2.15)));
  const stacked = width <= 900;
  return tones.map((colors, j) => {
    const dropX = width * [.204, .5, .796][j];
    const peakY = height * (stacked ? [.214, .285, .329][j] : [.282, .225, .277][j]);
    const peakX = width * (stacked ? [.188, .493, .804][j] : [.239, .5, .761][j]);
    const grains = Array.from({ length: count }, (_, i) => ({
      dx: 0, dy: 0, ribbon: i % 4, shade: i % 3,
      delay: .068 + j * .024 + random() * .158 + random() * .122,
      span: .375 + .071 * random() + .031 * sin(random() * PI),
      dest: dropX + (random() - .5) * width * .433, land: 0,
      spray: (random() - .68) * random() ** 2 * 35,
      size: .46 + random() ** 3 * 1.24, beat: random() * 2 * PI,
      drift: (random() - .5) * random() ** 1.8, scatter: i % 13 === 0,
    }));
    return { colors, grains, j, dropX, dropY: 0, peakX, peakY, x: peakX, y: peakY,
      k: Math.min(128, width * .126), sweep: [1, -.62, -1][j] };
  });
}

type Stream = ReturnType<typeof scatter>[number];

// Sampling never gates navigation. A late or unreadable image still has a measured plate.
// Separate seeds keep the free-falling grains identical in either direction.
const maskSize = 144;
let sharedMask: { canvas: HTMLCanvasElement; brush: CanvasRenderingContext2D | null } | undefined;
function getMask() {
  if (!sharedMask) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = maskSize;
    sharedMask = { canvas, brush: canvas.getContext('2d', { willReadFrequently: true }) };
  }
  return sharedMask;
}

function imprint(stream: Stream, image: HTMLImageElement, box: DOMRect) {
  let alpha: Uint8ClampedArray | undefined;
  if (image.complete && image.naturalWidth) {
    const { brush } = getMask();
    try {
      brush?.clearRect(0, 0, maskSize, maskSize);
      brush?.drawImage(image, 0, 0, maskSize, maskSize);
      alpha = brush?.getImageData(0, 0, maskSize, maskSize).data;
    } catch { /* A restricted canvas can still draw the fall. */ }
  }
  const random = sequence(73 + stream.j);
  for (const grain of stream.grains) {
    let u = 0, v = 0;
    for (let tryNo = 0; tryNo < 36; tryNo++) {
      u = random();
      v = random();
      if (alpha ? alpha[(Math.floor(u * maskSize) + maskSize * Math.floor(v * maskSize)) * 4 + 3] > 55
        : (u - .5) ** 2 + (v - .5) ** 2 < .12) break;
    }
    grain.dx = (u - .5) * box.width;
    grain.dy = (v - .5) * box.height;
  }
}

function stroke(c: Brush, path: Path2D, color: string | CanvasGradient, width: number, opacity: number) {
  c.globalAlpha = opacity;
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke(path);
  c.globalAlpha = 1;
}

const star = new Path2D('M0 -1.4L.084 -.1 1 0 .084 .1 0 1.4 -.084 .1 -1 0 -.084 -.1Z');
function glint(c: Brush, x: number, y: number, r: number, strength: number, color: string) {
  if (strength <= 0.005) return;
  glow(c, x, y, r * 2.4, r * 1.6, color, strength * .44);
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  c.globalAlpha = strength;
  c.fillStyle = color;
  c.fill(star);
  c.restore();
}

function drawStream(c: Brush, stream: Stream, width: number, height: number, t: number) {
  const { x, y, peakX, peakY, dropX, k, j, grains, colors, sweep } = stream;
  const dust = step(.02, .149 + j * .024, t) * (1 - step(.67, .886, t));
  if (!dust) return;
  const up = step(.055, handoff, t);
  const a = mix(x, peakX, up), b = mix(y, peakY, up);
  const anchor = 1 - step(.243, handoff, t);
  const dropY = mix(height * .64, stream.dropY, step(handoff, .45, t));
  const loosen = step(.15, .334, t - j * .018);
  glow(c, a, b, k * 1.33, k * 1.56, colors[0], pulse(.024, .193, .512, t) * .195);

  // The four fine lines and their grains follow the same curves.
  function bend(u: number, ribbon: number) {
    return sin(PI * u) * k * ((ribbon - 1.5) * .18 + sin(u * 6.65 + 4.36 * ribbon + t * 3.6 + 2 * j) * .302
      + .45 * sweep * sin(u * 6.1 - t * 3));
  }
  const first = pulse(.157, .398, .642, t - j * .019);
  if (first > 0) {
    const progress = (t - .113 - j * .024) / .425;
    const from = range(.66, 1.66, progress), to = range(-.066, .934, progress);
    if (to > from) {
      const trail = c.createLinearGradient(0, mix(b, dropY, step(0, 1, from)), 0, mix(b, dropY, step(0, 1, to)));
      trail.addColorStop(0, colors[1] + '00');
      trail.addColorStop(.62, colors[1]);
      trail.addColorStop(1, colors[1] + '00');
      for (let ribbon = 0; ribbon < 4; ribbon++) {
        const curve = new Path2D();
        for (let u = from; u < to; u += .009) {
          const p = step(0, 1, u);
          curve.lineTo(mix(a, dropX, p) + bend(u, ribbon), mix(b, dropY, p));
        }
        stroke(c, curve, trail, 8, .075 * first);
        stroke(c, curve, trail, .83, .45 * first);
      }
    }
  }

  const shine = pulse(.465, .607, .815, t - j * .021);
  glow(c, dropX, dropY, k * 1.26, k * .72, colors[0], .39 * shine);
  glow(c, dropX, dropY, k * 1.6, 6, colors[2], .42 * shine);
  for (let q = 0; q < 3; q++) {
    const p = range(.444, .773, t - q * .051 - j * .022);
    if (!p || p === 1) continue;
    const r = (1 - (1 - p) ** 2) * Math.min(width * .173, 205);
    const ring = new Path2D();
    ring.ellipse(dropX, dropY, r, r * .107, 0, 0, 2 * PI);
    stroke(c, ring, colors[1], .92, (1 - p) ** 2 * .83);
  }
  glint(c, dropX, dropY, 19 * shine, shine, colors[2]);

  const paths = colors.map(() => new Path2D()), light = colors.map(() => new Path2D());
  for (let i = 0; i < grains.length; i++) {
    const g = grains[i];
    const p = range(g.delay, g.delay + g.span, t);
    const travel = step(0, 1, p), air = sin(PI * p);
    const clump = (1 - range(0, .54, p)) ** 3, fan = step(.735, 1, p);
    const jitter = loosen * clump;
    const px = mix(peakX, dropX, travel) + bend(p, g.ribbon) + (a - peakX + g.dx * anchor) * clump
      + k * (jitter * .18 * cos(g.beat + t * 12) + g.drift * air * (g.scatter ? 2.5 : .57)) + (g.dest - dropX) * fan;
    const end = g.delay + g.span;
    const residual = range(end, end + .15, t);
    const py = mix(peakY, dropY, travel) + (b - peakY + g.dy * anchor) * clump + (g.land - dropY) * fan
      + k * (jitter * .2 * sin(g.beat + t * 12) + air * (g.drift * .42 + .045 * sin(g.beat + t * 9)))
      - (g.scatter ? sin(residual * PI) * g.size * 23 : 0);
    const size = g.size * (1 - .48 * residual);
    const path = (cos(g.beat + 20 * t) > .31 ? light : paths)[g.shade];
    path.rect(px, py, size, size * (1 + air * .86));
    if (i % 197 === 0 && p > .05 && p < .95) glint(c, px, py, 2 + g.size * 1.88, dust * air, colors[2]);
  }
  colors.forEach((color, i) => {
    c.fillStyle = color;
    c.globalAlpha = dust * (.36 + i * .066);
    c.fill(paths[i]);
    c.globalAlpha = dust * .93;
    c.fill(light[i]);
  });
  c.globalAlpha = 1;
}

export function saltfall(c: Brush, width: number, height: number) {
  const streams = scatter(width, height);
  const pearl = c.createLinearGradient(0, 0, width, 0);
  [ink[3], ink[3], ink[0], '#cdd2de', ink[1], ink[2]].forEach((color, i) =>
    pearl.addColorStop([0, .27, .43, .6, .78, 1][i], color));
  let horizon = 0, contour: Path2D | undefined;
  return {
    imprint(image: HTMLImageElement, i: number) {
      const stream = streams[i];
      const box = image.getBoundingClientRect();
      stream.x = box.left + box.width / 2;
      stream.y = box.top + box.height / 2;
      // Returning plates are newly mounted. Use their original box even if
      // the browser supplies the SVG pixels after the engraving starts moving.
      const sample = () => imprint(stream, image, box);
      sample();
      if (!image.complete) image.addEventListener('load', sample, { once: true });
      return {
        x: stream.peakX - stream.x, y: stream.peakY - stream.y,
        release: () => image.removeEventListener('load', sample),
      };
    },
    land(foam: DOMRect, sky: DOMRect) {
      horizon = sky.bottom;
      function edge(x: number) {
        const u = range(foam.left, foam.right, x) * 1440;
        const i = Math.min(1439, Math.floor(u));
        return foam.top + (mix(tide.profile[i], tide.profile[i + 1], u - i) - 100) * foam.height / 200;
      }
      contour = new Path2D();
      for (let x = 0; x <= width; x += 2) contour.lineTo(x, edge(x));
      for (const stream of streams) {
        stream.dropY = edge(stream.dropX);
        for (const grain of stream.grains) grain.land = edge(grain.dest) + grain.spray;
      }
    },
    draw(t: number) {
      c.clearRect(0, 0, width + 1, height + 1);
      if (contour && t > handoff) {
        const ignition = pulse(handoff, .62, .887, t);
        stroke(c, contour, '#be6878', 20, .13 * ignition);
        stroke(c, contour, pearl, 1.3, .8 * ignition);
        const flash = pulse(.568, .66, .847, t);
        glow(c, width / 2, horizon, width * .45, 48, ink[0], flash * .65);
        glint(c, width / 2, horizon, 31, flash, ink[0]);
      }
      for (const stream of streams) drawStream(c, stream, width, height, t);
    },
  };
}
