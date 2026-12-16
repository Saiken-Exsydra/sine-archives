import { core, dust, ellipse, glow, ink, mix, spark, step, tau, type Frame } from './light';

// The four ends line up with the ledger ticks on the spine. On phones the
// same construction runs downwards from the horizontal binding.
export function convergence({ c, g, t, hover, clock }: Frame) {
  const { horizontal, width, height, sheet, stack, cx, cy, sx, sy, rule, my, k } = g;
  const move = step(.015, .535, t);
  const open = step(0, .28, t);
  const squeeze = step(.32, .54, t);
  const lift = Math.sin(move * Math.PI);
  const flare = step(.43, .54, t) * (1 - step(.54, .84, t));
  const origin = horizontal ? my + 23 : sx;
  const center = horizontal ? cx : sy;
  const edge = horizontal ? sheet.top : sheet.left;
  const extent = horizontal ? height : width;
  const reach = horizontal ? cy : cx;
  const spacing = horizontal ? Math.min(width * .18, 78) : rule * .24;
  const start = mix(origin, edge, .69);
  const x = mix(start, reach, move);
  const y = mix(center, horizontal ? cx : cy, move) - 32 * k * lift;
  const power = Math.max(hover, step(0, .16, t));
  const fade = 1 - step(.52, .76, t);

  c.save();
  if (horizontal) c.transform(0, 1, 1, 0, 0, 0);
  c.globalAlpha = power * (1 - open);
  // Highlights run the length of each exposed glass edge in sequence.
  stack.forEach((plane, i) => {
    const px = horizontal ? plane.top : plane.left;
    if (px > edge + 2) return;
    const p = step(i * .066, i * .066 + .46, power);
    const span = spacing * 2.5 * p;
    glow(c, px, center, 12, span, ink[1], .22 * p);
    glow(c, px, center, 1.3, span, ink[3], p);
    for (const sign of [-1, 1]) spark(c, px, center + sign * span * .76, .5 * p);
  });

  for (const sign of [1, -1]) {
    if (sign === -1 && !open) continue;
    const right = sign === -1;
    const from = right ? extent : mix(origin, 0, open);
    const tip = right ? mix(extent - start, reach, move) : x;
    const range = tip - from;
    const startY = mix(right ? (horizontal ? cx : cy) : center, y, squeeze);
    const presence = right ? step(.08, .31, t) : power;

    // Multiple fibers leave each ruled line. They stay together at the tip,
    // then flatten into the equator of the incoming star field.
    function ribbon(u: number, lane: number, scatter: number) {
      const fold = (lane - 1.5) * spacing;
      const bow = (fold * 1.32 + sign * 58 * k) * Math.sin(tau * u * .82) * (1 - u);
      return mix(startY, y, step(.05, 1, u))
        + (1 - squeeze) * (fold * (1 - step(.04, .98, u)) + open * bow
        + scatter * Math.sin(Math.PI * u) * (4 + 54 * k * open));
    }
    for (let j = 0; j < 4; j++) {
      const color = ink[j];
      const lead = Math.max(open, step(j * .095, .65 + j * .095, power));
      if (lead === 0) continue;
      for (let p = 0; p <= 14 && open > 0; p++) {
        const u = p / 14;
        c.globalAlpha = fade * presence * open;
        glow(c, from + range * u, ribbon(u, j, 0), Math.abs(range) / 6, 34 * k, color, .048);
      }
      const gradient = c.createLinearGradient(from, 0, tip, 0);
      gradient.addColorStop(0, open > .95 ? color + '00' : color + 'a4');
      gradient.addColorStop(.57, color + 'b5');
      gradient.addColorStop(1, '#fffaf1');
      c.strokeStyle = gradient;
      const threads = 2 + Math.round(open * 14);
      for (let q = 0; q < threads; q++) {
        c.globalAlpha = fade * presence * (q ? .115 : .78);
        c.lineWidth = q ? .6 : 1;
        c.beginPath();
        for (let i = 0; i <= 64; i++) {
          const u = i * lead / 64;
          c.lineTo(from + range * u, ribbon(u, j, q ? dust[j * 17 + q].spread : 0));
        }
        c.stroke();
      }
      c.globalAlpha = fade * presence;
      if (!right) spark(c, from, ribbon(0, j, 0), .72 * (1 - open), color);
      const u = lead < 1 ? lead : (clock * .48 + .25 * j + .14) % 1;
      spark(c, from + range * u, ribbon(u, j, 0), .68 + open * .9, color);
    }
    if (right) {
      c.globalAlpha = presence * fade * (1 - squeeze);
      core(c, tip, y, presence * .47, Math.abs(range) * .58);
    }
    const count = Math.round(85 + 1150 * open);
    for (let i = 0; i < count; i++) {
      const { u, v, w, z, spread, tint } = dust[i];
      const at = (u + clock * .11 + (open * .35 + t * 1.23) * w) % 1;
      const px = from + at * range;
      const py = ribbon(at, i % 4, spread) + (1 - squeeze) * spread * (4 + v * v * open * 92 * k);
      c.globalAlpha = fade * presence * (.16 + v * .75) * Math.sin(Math.PI * at);
      c.fillStyle = tint;
      c.fillRect(px, py, (.48 + z ** 4 * 3) * (1 + lift * 3), .55 + z);
    }
  }
  c.globalAlpha = power * fade;
  const scale = Math.min(1, (edge - origin) / 96) * .37 + .17 * lift + .32 * move;
  glow(c, x, y, 64 + 255 * move, 85 * k, ink[1], .25);
  if (open > 0) {
    for (let j = 0; j < 5; j++) {
      const r = (j * 27 + 34) * k * open * (1 - squeeze);
      ellipse(c, x, y, r, r, ink[j % 4] + '58', .65, 0, clock * .5 + j, clock * .5 + j + 4.5);
    }
  }
  core(c, x, y, scale * power, (x - origin) * .83);
  c.restore();
  core(c, cx, cy, 1.32 * flare * k, width * flare);
}
