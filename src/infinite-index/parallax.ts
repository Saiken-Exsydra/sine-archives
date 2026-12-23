import { core, dust, glow, ink, mix, spark, step, type Frame } from './parallaxLight';

// A row of glass folios receding at equal intervals along the viewing axis.
export function parallax({ c, g, t, hover, clock }: Frame) {
  const { stack, width, height, cx, cy, k } = g;
  const near = stack[0];
  const attention = Math.max(hover, step(0, .1, t));
  const lift = step(0, .24, t);
  const light = step(.14, .52, t);
  const flight = step(.01, .79, t);
  const arrival = step(.45, .74, t);
  const vanish = 1 - step(.56, .76, t);
  const x = mix(near.left + near.width / 2, cx, lift);
  const y = mix(near.top + near.height / 2, cy, lift);
  const hw = near.width * .5, hh = near.height * .5;
  const limit = Math.min(hw, hh);
  const speed = flight * 5.8;
  const depth = 1.24;
  c.save();
  c.translate(x, y);
  c.globalAlpha = lift * vanish;
  glow(c, 0, 0, hw * .93, hh, ink[1], .1);
  glow(c, 0, 0, limit * .79, limit * .79, ink[0], .23 * light);
  // Four corners and the vanishing point define the rails of the corridor.
  for (const sign of [-1, 1]) {
    for (const side of [-1, 1]) {
      const dx = sign * hw, dy = side * hh;
      const rail = c.createLinearGradient(0, 0, dx, dy);
      rail.addColorStop(0, ink[0] + '8a');
      rail.addColorStop(.5, ink[1] + '38');
      rail.addColorStop(1, ink[2] + '06');
      c.strokeStyle = rail;
      c.lineWidth = .86;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(dx * 2, dy * 2);
      c.stroke();
    }
  }

  for (let i = lift ? 40 : stack.length - 1; i >= 0; i--) {
    const plane = stack[i];
    const offset = i / 8;
    const z = (i < stack.length ? offset * .64 : .64 + (i - 8) * .3) - speed;
    const ratio = 1 / (1 + z * depth);
    if (ratio < 0 || ratio > 2) continue;
    const initial = (1 - lift) * Number(Boolean(plane));
    const px = plane ? (plane.left + plane.width / 2 - x) * initial : 0;
    const py = plane ? (plane.top + plane.height / 2 - y) * initial : 0;
    const a = mix(hw * ratio, plane?.width / 2 || 0, initial);
    const b = mix(hh * ratio, plane?.height / 2 || 0, initial);
    const wake = plane ? step(0, .38, attention - i * .065) : 0;
    const passing = step(.085, .31, ratio) * (1 - step(1.04, 1.52, ratio));
    const alpha = vanish * mix(wake * .69, passing, lift);
    if (alpha < .005) continue;
    c.save();
    c.translate(px, py);
    const color = ink[(i + 3) % 4];
    const sweep = (.42 * clock - i * .07 + 4) % 1;
    const strip = c.createLinearGradient(-a, -b, a, b);
    strip.addColorStop(0, color + 'ef');
    strip.addColorStop(.4, ink[3] + '51');
    strip.addColorStop(.74, ink[1] + '7a');
    strip.addColorStop(1, ink[2] + '42');
    c.strokeStyle = strip;
    c.globalAlpha = alpha;
    c.lineWidth = Math.min(1.65, .52 + ratio * .7);
    c.strokeRect(-a, -b, a * 2, b * 2);
    c.globalAlpha = alpha * .21;
    c.strokeRect(-a + 4, -b + 4, a * 2 - 8, b * 2 - 8);
    c.globalAlpha = alpha;
    for (const side of [-1, 1]) {
      // A beveled edge, a line of registration marks and a travelling glint.
      const ax = a * side, by = b * side;
      const edge = c.createLinearGradient(ax, 0, ax * .74, 0);
      edge.addColorStop(0, color + '13');
      edge.addColorStop(.16, color + '06');
      edge.addColorStop(1, color + '00');
      c.fillStyle = edge;
      c.fillRect(ax, -b, -ax * .26, 2 * b);
      c.fillStyle = ink[3] + '96';
      c.fillRect(ax, by, -side * 16 * ratio, -side * 1.5);
      c.fillRect(ax, by, -side * 1.5, -side * 16 * ratio);
      if (lift > .4) {
        for (let m = -6; m <= 6; m++) {
          c.fillRect(ax, b * m / 8, -side * (m % 3 ? 3 : 8) * ratio, .76);
          c.fillRect(a * m / 8, by, .76, -side * (m % 3 ? 3 : 8) * ratio);
        }
      }
      glow(c, ax, 0, 5 * k, b, color, .21);
      const gx = mix(-a, a, sweep) * side;
      glow(c, gx, by, a * .61, 2, color, .74);
      spark(c, gx, by, (.85 + .60 * lift) * ratio, color);
      spark(c, ax, by, ratio * (1 + lift * 1.6), color);
    }
    c.restore();
  }

  // At rest the lit rims are behind the visible sheet. Withdraw this mask
  // only as the foreground type lifts out of the way.
  if (t < .17) {
    c.save();
    c.globalCompositeOperation = 'destination-out';
    c.globalAlpha = 1 - step(.028, .17, t);
    const sheet = g.sheet;
    const cut = c.createLinearGradient(0, sheet.top - y - 9, 0, sheet.top - y + 5);
    cut.addColorStop(0, '#0000');
    cut.addColorStop(1, '#000');
    c.fillStyle = cut;
    c.fillRect(sheet.left - x - 1, sheet.top - y - 9, sheet.width + 2, height);
    c.restore();
  }
  if (lift > 0 && vanish > 0) {
    const minX = -x - 4, maxX = width - x + 4;
    const minY = -y - 4, maxY = height - y + 4;
    const spanX = width * .85, spanY = height * .85;
    const fade = vanish * lift;
    const tailScale = 1 - arrival;
    const shift = speed * .32 + 1;
    for (const { u, cosA, sinA, w, spread, z, tint } of dust()) {
      const d = (u + shift) % 1;
      const alpha = fade * Math.sin(d * Math.PI) * (.09 + z ** 4 * .8);
      if (alpha < .004) continue;
      const radius = .028 + d ** 2.25;
      const dx = cosA * spanX;
      const dy = sinA * spanY;
      const tail = (.001 + d ** 4 * .054) * w * tailScale;
      const r2 = radius + tail;
      const x1 = dx * radius, y1 = dy * radius;
      const x2 = dx * r2 + spread, y2 = dy * r2;
      if ((x1 < minX && x2 < minX) || (x1 > maxX && x2 > maxX)
        || (y1 < minY && y2 < minY) || (y1 > maxY && y2 > maxY)) continue;
      c.globalAlpha = alpha;
      c.lineWidth = .38 + w;
      c.strokeStyle = tint;
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
    }
  }
  if (lift > 0 && t < .88) {
    c.globalAlpha = lift * (1 - step(.52, .88, t));
    core(c, 0, 0, k * (.14 + .41 * light + 1.86 * arrival), width * (.09 + arrival * .68));
  }
  c.restore();
}
