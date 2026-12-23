import { cubicBezier } from 'motion/react';
import { motionTokens } from '../motion/system';
import { createBowlPath, radiusAt } from './hourglassPlates';
import { getHourglassPlatesSync } from './prepareHourglass';

type Ink = string | CanvasGradient;
type Layer = CanvasRenderingContext2D;
const settle = cubicBezier(...motionTokens.ease);
const tau = Math.PI * 2;
const warm = '245,233,208';

// The study uses a 900 × 1440 plate with its origin at the throat of the glass.
// The frame and lens are blitted from the cached plates; only the narrow stream changes at rest.
export function createHourglass(back: Layer, bed: Layer, stream: Layer, front: Layer) {
  const plates = getHourglassPlatesSync();

  back.canvas.width = 900;
  back.canvas.height = 1440;
  back.drawImage(plates.back, 0, 0);

  front.canvas.width = 900;
  front.canvas.height = 1440;
  front.drawImage(plates.front, 0, 0);

  bed.canvas.width = 480;
  bed.canvas.height = 1120;
  bed.translate(240, 560);

  stream.canvas.width = 180;
  stream.canvas.height = 560;
  stream.translate(90, 0);

  const upperBowl = createBowlPath(-1);
  const lowerBowl = createBowlPath(1);
  const sandSideGrad = bed.createLinearGradient(-230, 0, 225, 0);
  for (const [stop, color] of [
    [0, '#34343e'],
    [0.24, '#827971'],
    [0.49, '#c9bea6'],
    [0.52, '#ebe2cd'],
    [0.68, '#74685f'],
    [0.85, '#423e40'],
    [1, '#15161d'],
  ] as const) {
    sandSideGrad.addColorStop(stop, color);
  }

  let c: Layer = bed;
  function gradient(x1: number, y1: number, x2: number, y2: number, colors: Record<number, string>) {
    const g = c.createLinearGradient(x1, y1, x2, y2);
    for (const [k, color] of Object.entries(colors)) g.addColorStop(+k, color);
    return g;
  }
  function glow(x: number, y: number, w: number, h: number, rgb: string, alpha: number) {
    c.save();
    c.translate(x, y);
    c.scale(w, h);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [stop, strength] of [
      [0, 1],
      [0.22, 0.55],
      [0.63, 0.13],
      [1, 0],
    ])
      g.addColorStop(stop, 'rgba(' + rgb + ',' + alpha * strength + ')');
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function oval(x: number, y: number, rx: number, ry: number, fill: Ink | null, stroke: Ink, width = 1) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, tau);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke();
    }
  }

  const mound = (fraction: number) => 511 - 210 * fraction;
  const { surfaceBright, surfaceDark, fallingWarm, fallingWhite } = plates;

  function fill(fraction: number) {
    c = bed;
    c.clearRect(-240, -560, 480, 1120);
    for (const side of [-1, 1]) {
      const upper = side < 0;
      const surface = upper ? -448 + fraction * 253 : mound(fraction);
      const rim = radiusAt(surface);
      c.save();
      c.clip(upper ? upperBowl : lowerBowl);
      c.beginPath();
      if (upper) {
        c.moveTo(-rim, surface);
        c.quadraticCurveTo(0, surface + 16, rim, surface);
        c.lineTo(rim, 0);
        c.lineTo(-rim, 0);
      } else {
        c.moveTo(-236, 548);
        c.bezierCurveTo(-113, 529, -22, surface, 0, surface);
        c.bezierCurveTo(22, surface, 120, 525, 236, 548);
        c.lineTo(236, 570);
        c.lineTo(-236, 570);
      }
      c.closePath();
      c.clip();
      c.fillStyle = sandSideGrad;
      c.fillRect(-240, -545, 480, 1110);
      c.fillStyle = gradient(0, surface, 0, upper ? 0 : 550, {
        0: '#fff1cead',
        0.12: '#fff0db6a',
        0.36: '#231f240a',
        1: '#17171a97',
      });
      c.fillRect(-240, -545, 480, 1110);
      c.drawImage(plates.grains, -240, -560);
      c.restore();
      if (upper) {
        oval(
          0,
          surface + 5,
          rim - 3,
          rim * 0.136,
          gradient(-rim, 0, rim, 0, {
            0: '#e2cbaf',
            0.28: '#fff7d9',
            0.47: '#695854',
            0.51: '#3a3135',
            0.66: '#c3b29a',
            1: '#ebdec5',
          }),
          '#fff1d7b3',
          1.5,
        );
        const scaleX = rim / 235;
        const scaleY = (rim * 0.136) / 235;
        const baseY = surface + 5;
        c.fillStyle = '#fff8e2c4';
        for (let i = 0; i < surfaceBright.length; i += 2) {
          c.fillRect(surfaceBright[i] * scaleX, baseY + (surfaceBright[i + 1] - 250) * scaleY, 2.2, 1.6);
        }
        c.fillStyle = '#44394133';
        for (let i = 0; i < surfaceDark.length; i += 2) {
          c.fillRect(surfaceDark[i] * scaleX, baseY + (surfaceDark[i + 1] - 250) * scaleY, 2.2, 1.6);
        }
        glow(-rim * 0.47, surface, 111, 17, warm, 0.46);
      } else glow(0, surface, 100, 36, warm, 0.48);
    }
  }

  function drawBatch(data: Float32Array, t: number, end: number, color: string) {
    c.fillStyle = color;
    for (let i = 0; i < data.length; i += 4) {
      const u = (data[i] + t * (0.51 + data[i + 2] * 0.31)) % 1;
      const shine = data[i + 3];
      const y = u * (0.28 + 0.72 * u) * end;
      const x = data[i + 1] * (4.2 + u * (2 + 14 * shine));
      c.fillRect(x, y, 1.2 + shine * 1.7, 1 + 3 * u);
    }
  }

  function draw(t: number, position: number) {
    c = stream;
    c.clearRect(-90, 0, 180, 560);
    const end = mound(position);
    c.globalCompositeOperation = 'lighter';
    glow(0, end * 0.47, 15, end * 0.64, warm, 0.33);
    glow(0, end, 80, 12, warm, 0.44);
    drawBatch(fallingWarm, t, end, '#f5e9d056');
    drawBatch(fallingWhite, t, end, '#f8f7f48a');
    c.globalCompositeOperation = 'source-over';
  }

  let frame = 0,
    previous = 0,
    seconds = 0;
  let current = 0.46,
    start = current,
    target = current,
    changeTime = 0;
  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    if (now - previous < 28) return;
    seconds += Math.min(0.06, (now - previous) / 1000);
    previous = now;
    if (current !== target) {
      const t = Math.min(1, Math.max(0, now - changeTime) / (motionTokens.settle * 1000));
      current = t === 1 ? target : start + (target - start) * settle(t);
      fill(current);
    }
    draw(seconds, current);
  }
  fill(current);
  draw(seconds, current);
  return {
    update(playing: boolean, level: number | null) {
      const next = level === null ? 0.46 : 0.04 + level * 0.936;
      if (target !== next) {
        start = current;
        target = next;
        changeTime = performance.now();
      }
      if (!playing) {
        cancelAnimationFrame(frame);
        frame = 0;
        if (current !== target) {
          current = target;
          fill(current);
          draw(seconds, current);
        }
      } else if (!frame) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    },
    destroy() {
      cancelAnimationFrame(frame);
      for (const canvas of [back.canvas, bed.canvas, stream.canvas, front.canvas])
        canvas.width = canvas.height = 0;
    },
  };
}
