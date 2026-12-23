import { cubicBezier } from 'motion/react';
import { motionTokens } from '../motion/system';

type Ink = string | CanvasGradient;
type Layer = CanvasRenderingContext2D;
const settle = cubicBezier(...motionTokens.ease);

// The study uses a 900 × 1440 plate with its origin at the throat of the glass.
// The frame and lens are drawn once, only the narrow stream changes at rest.
export function createHourglass(back: Layer, bed: Layer, stream: Layer, front: Layer) {
  for (const layer of [back, front]) {
    layer.canvas.width = 900;
    layer.canvas.height = 1440;
    layer.translate(450, 720);
  }
  bed.canvas.width = 480;
  bed.canvas.height = 1120;
  bed.translate(240, 560);
  stream.canvas.width = 180;
  stream.canvas.height = 560;
  stream.translate(90, 0);
  const tau = Math.PI * 2;
  let seed = 1568;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const cold = '189,238,240',
    warm = '245,233,208',
    white = '248,247,244';
  const ivory = '#f5e9d0',
    pearl = '#f8f7f4',
    aqua = '#bdeef0';
  let c = back;
  function gradient(x1: number, y1: number, x2: number, y2: number, colors: Record<number, string>) {
    const g = c.createLinearGradient(x1, y1, x2, y2);
    for (const [k, color] of Object.entries(colors)) g.addColorStop(+k, color);
    return g;
  }
  function metal(r: number) {
    return gradient(-r, 0, r, 0, {
      0: '#8f9299',
      0.015: '#d4d1c2',
      0.025: '#34363d',
      0.044: '#191b22',
      0.103: '#50515b',
      0.16: '#f5e9d0',
      0.177: '#fff',
      0.205: '#76747a',
      0.29: '#292b33',
      0.41: '#111217',
      0.46: '#34363e',
      0.56: '#15151d',
      0.67: '#0e0f15',
      0.8: '#31353f',
      0.89: '#b7ced9',
      0.91: '#f8f7f4',
      0.93: '#696e7a',
      0.969: '#21222e',
      0.992: '#a2a3af',
      1: '#e2cbef',
    });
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
  function line(x1: number, y1: number, x2: number, y2: number, stroke: Ink, w = 1) {
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.strokeStyle = stroke;
    c.lineWidth = w;
    c.stroke();
  }
  function band(y: number, r: number, h: number, depth: number, fill: Ink) {
    oval(0, y + h, r, depth, fill, metal(r), 1.5);
    c.fillStyle = fill;
    c.fillRect(-r, y, r * 2, h);
    oval(0, y, r, depth, '#11131a', metal(r), 2);
  }
  // The cap has a fluted outer bezel, a polished lip and an inset dark disk.
  function cap(y: number) {
    band(y + 29, 293, 9, 52, metal(293));
    band(y + 8, 286, 21, 51, metal(286));
    c.fillStyle = '#08090c8f';
    for (let i = 0; i < 160; i++) {
      const t = (i * Math.PI) / 160;
      c.fillRect(Math.cos(t) * 285, y + 11 + Math.sin(t) * 51, i % 5 ? 1.8 : 3, 14);
    }
    band(y - 2, 302, 12, 53, metal(302));
    band(y - 6, 295, 4, 51, metal(295));
    oval(
      0,
      y - 7,
      287,
      50,
      gradient(-260, y - 60, 90, y + 60, {
        0: '#62636e',
        0.27: '#333540',
        0.32: '#43454c',
        0.53: '#1d2029',
        0.87: '#101017',
        1: '#292d37',
      }),
      metal(290),
      2,
    );
    for (const r of [230, 238, 266]) oval(0, y - 7, r, r * 0.17, null, metal(r), 1.3);
    for (let i = 0; i < 144; i++) {
      const a = (tau * i) / 144,
        r = i % 6 ? 274 : 268;
      line(
        r * Math.cos(a),
        y - 7 + r * 0.17 * Math.sin(a),
        282 * Math.cos(a),
        y - 7 + 48 * Math.sin(a),
        '#f5e9d08c',
        i % 6 ? 1 : 2.6,
      );
    }
  }
  // Radius at each section of the blown glass.
  function radius(y: number) {
    const t = Math.min(1, Math.abs(y) / 470);
    return 12 + 224 * (1 - Math.cos(Math.PI * t ** 0.79)) * 0.5;
  }
  function bowl(side: number) {
    c.beginPath();
    for (let y = 0; y <= 520; y += 2) c.lineTo(radius(y), y * side);
    c.ellipse(0, side * 520, radius(520), 40, 0, 0, Math.PI * side, side < 0);
    for (let y = 520; y >= 0; y -= 2) c.lineTo(-radius(y), y * side);
    c.closePath();
  }
  glow(0, -440, 425, 480, warm, 0.1);
  glow(0, 365, 402, 434, cold, 0.11);
  glow(0, 664, 435, 31, cold, 0.14);
  glow(0, 664, 298, 4, white, 0.24);
  for (let i = 0; i < 1350; i++) {
    const x = (random() - 0.5) * 886,
      y = (random() - 0.5) * 1250;
    c.fillStyle = 'rgba(223,224,239,' + random() * 0.49 + ')';
    const s = random() ** 5 * 2.7 + 0.52;
    c.fillRect(x, y, s, s);
    if (i % 38 === 0) glow(x, y, 10, 10, warm, 0.24);
  }
  // The suspended plates float between two calibrated uprights.
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    line(304, -570, 304, 570, '#cdd2de68');
    line(325, -384, 325, 384, '#cdd2de4d');
    for (let i = -51; i <= 51; i++) {
      line(304, i * 10, i % 5 ? 311 : 320, i * 10, '#cdd2de75', i % 5 ? 1 : 1.7);
    }
    for (let i = -3; i <= 3; i++) {
      const y = i * 128;
      c.save();
      c.translate(325, y);
      c.rotate(Math.PI / 4);
      c.fillStyle = i === 0 ? ivory : '#161820';
      c.strokeStyle = i === 0 ? ivory : '#cdd2de96';
      c.fillRect(-5, -5, 10, 10);
      c.strokeRect(-5, -5, 10, 10);
      c.restore();
    }
    c.restore();
    for (const a of [-1, 1]) {
      c.save();
      c.translate(272 * a, 0);
      if (side === -1) {
        c.fillStyle = metal(4);
        c.fillRect(-4, -532, 8, 1076);
      }
      for (let i = 0; i < 3; i++) {
        const r = [9, 7, 5][i];
        c.fillStyle = metal(r);
        c.fillRect(-r, side > 0 ? 515 - i * 18 : -538 + i * 18, r * 2, 24);
      }
      c.restore();
    }
  }
  cap(550);
  band(493, 242, 19, 43, metal(243));
  for (const side of [-1, 1]) {
    bowl(side);
    c.fillStyle = gradient(-235, 0, 235, 0, {
      0: '#555760',
      0.055: '#181b24',
      0.22: '#262935',
      0.55: '#14151b',
      0.85: '#101117',
      0.94: '#242732',
      1: '#777d87',
    });
    c.fill();
    c.save();
    c.clip();
    glow(0, side * 50, 140, 234, side > 0 ? cold : warm, 0.15);
    for (let i = 0; i < 1500; i++) {
      const x = (random() - 0.5) * 470,
        y = random() * 525 * side;
      c.fillStyle = 'rgba(246,231,211,' + random() * 0.5 + ')';
      c.fillRect(x, y, 1.5, 1.5);
    }
    c.restore();
  }
  c = front;
  // Reflected vertical lights follow meridians of each bulb.
  for (const side of [-1, 1]) {
    bowl(side);
    c.strokeStyle = gradient(0, 0, 0, side * 524, {
      0: pearl,
      0.14: '#c5dce7',
      0.36: '#6f7584',
      0.52: ivory,
      0.8: '#757882',
      1: '#f5e9d0',
    });
    c.lineWidth = 2.7;
    c.stroke();
    c.save();
    c.clip();
    for (let i = 0; i < 184; i++) {
      const k = i / 184,
        a = (k - 0.5) * Math.PI;
      const shine = (v: number, w: number) => Math.exp(-(((k - v) / w) ** 2));
      const reflection =
        0.42 * shine(0.07, 0.036) +
        0.19 * shine(0.14, 0.07) +
        0.16 * shine(0.27, 0.028) +
        0.1 * shine(0.47, 0.04) +
        0.32 * shine(0.87, 0.053) +
        0.24 * shine(0.965, 0.02);
      c.globalAlpha = Math.min(1, 0.025 + reflection + (i % 11 === 0 ? 0.18 : 0));
      c.strokeStyle = gradient(0, 0, 0, side * 555, {
        0: '#fff',
        0.19: '#969aaa',
        0.45: side < 0 ? ivory : aqua,
        0.77: '#f7f4ff',
        1: '#222531',
      });
      c.lineWidth = i % 11 === 0 ? 1.05 : 3.65;
      c.beginPath();
      for (let y = 0; y <= 521; y += 3) c.lineTo(Math.sin(a) * radius(y), side * y + Math.cos(a) * y * 0.08);
      c.stroke();
    }
    c.globalAlpha = 1;
    for (const [q, w, opacity] of [
      [-0.966, 3, 0.94],
      [-0.73, 11, 0.33],
      [-0.66, 2, 0.49],
      [-0.62, 1, 0.4],
      [0.53, 2, 0.2],
      [0.81, 6, 0.36],
      [0.945, 5, 0.72],
    ]) {
      c.beginPath();
      for (let y = 15; y < 534; y += 3) c.lineTo(q * radius(y), side * y);
      c.strokeStyle = gradient(0, 0, 0, side * 534, {
        0: '#f5e9d000',
        0.17: pearl,
        0.48: '#f5e9d019',
        0.76: side < 0 ? pearl : aqua,
        1: '#f5e9d044',
      });
      c.globalAlpha = opacity;
      c.lineWidth = w;
      c.stroke();
    }
    c.restore();
    // Soft rings traced in perspective.
    for (let y = 455; y <= 498; y += 11) oval(0, y * side, radius(y), 38, null, metal(236), y === 477 ? 3 : 1.1);
  }
  band(-539, 243, 23, 42, metal(243));
  cap(-576);
  band(-9, 22, 14, 5, metal(22));
  oval(0, 0, 142, 30, null, '#cdd2de59', 1);
  oval(0, 0, 155, 35, null, '#cdd2de86', 1);
  for (const side of [-1, 1]) {
    glow(-191, side * 510, 156, 6, warm, 0.36);
    glow(-195, side * 509, 31, 29, warm, 0.38);
    glow(221, side * 528, 76, 3, cold, 0.5);
  }
  glow(0, 0, 122, 107, warm, 0.27);
  glow(0, 0, 294, 3.4, warm, 0.64);
  glow(0, 0, 48, 30, warm, 0.6);
  glow(0, 0, 12, 12, white, 1);

  // Cache the grain texture so a change of level only redraws the two silhouettes.
  const grains = document.createElement('canvas');
  grains.width = 480;
  grains.height = 1120;
  const texture = grains.getContext('2d');
  const surfaceGrains: number[][] = [];
  if (texture) {
    texture.translate(240, 560);
    for (let i = 0; i < 18650; i++) {
      const x = random() * 470 - 235,
        y = random() * 534,
        shine = random() ** 4,
        value = random();
      const size = shine * 2.9 + 1.2;
      texture.fillStyle = value > 0.58 ? '#251f2466' : value > 0.18 ? '#fff4df8c' : '#fff9e5';
      texture.fillRect(x, y, size, size);
      texture.fillRect(x, -y, size, size);
      if (i < 1000 && x * x + (y - 250) ** 2 < 235 ** 2) surfaceGrains.push([x, y, shine]);
    }
  }
  const mound = (fraction: number) => 511 - 210 * fraction;
  function fill(fraction: number) {
    c = bed;
    c.clearRect(-240, -560, 480, 1120);
    for (const side of [-1, 1]) {
      const upper = side < 0;
      const surface = upper ? -448 + fraction * 253 : mound(fraction);
      const rim = radius(surface);
      c.save();
      bowl(side);
      c.clip();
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
      c.fillStyle = gradient(-230, 0, 225, 0, {
        0: '#34343e',
        0.24: '#827971',
        0.49: '#c9bea6',
        0.52: '#ebe2cd',
        0.68: '#74685f',
        0.85: '#423e40',
        1: '#15161d',
      });
      c.fillRect(-240, -545, 480, 1110);
      c.fillStyle = gradient(0, surface, 0, upper ? 0 : 550, {
        0: '#fff1cead',
        0.12: '#fff0db6a',
        0.36: '#231f240a',
        1: '#17171a97',
      });
      c.fillRect(-240, -545, 480, 1110);
      c.drawImage(grains, -240, -560);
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
        for (const [x, y, k] of surfaceGrains) {
          c.fillStyle = k > 0.2 ? '#fff8e2c4' : '#44394133';
          c.fillRect((x * rim) / 235, surface + 5 + ((y - 250) * rim * 0.136) / 235, 2.2, 1.6);
        }
        glow(-rim * 0.47, surface, 111, 17, warm, 0.46);
      } else glow(0, surface, 100, 36, warm, 0.48);
    }
  }
  const falling = Array.from({ length: 1150 }, () => [random(), (random() - 0.5) * 2, random(), random() ** 3]);
  function draw(t: number, position: number) {
    c = stream;
    c.clearRect(-90, 0, 180, 560);
    const end = mound(position);
    c.globalCompositeOperation = 'lighter';
    glow(0, end * 0.47, 15, end * 0.64, warm, 0.33);
    glow(0, end, 80, 12, warm, 0.44);
    for (const [phase, drift, rate, shine] of falling) {
      const u = (phase + t * (0.51 + rate * 0.31)) % 1;
      const y = u * (0.28 + 0.72 * u) * end;
      const x = drift * (4.2 + u * (2 + 14 * shine));
      c.fillStyle = rate > 0.4 ? '#f5e9d056' : '#f8f7f48a';
      c.fillRect(x, y, 1.2 + shine * 1.7, 1 + 3 * u);
    }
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
    if (now - previous < 1000 / 31) return;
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
      for (const canvas of [back.canvas, bed.canvas, stream.canvas, front.canvas, grains])
        canvas.width = canvas.height = 0;
    },
  };
}
