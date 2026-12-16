// All paths share a 1440 × 360 shore, with y = 0 at the horizon.
// A seeded surface keeps the same grains, glints and inlets across visits.
// Only the finished layers move. No per-frame sampling or path interpolation.
function surface() {
  let seed = 73;
  function random() {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
    return seed / 4294967296;
  }
  function noise(x: number, period: number, phase: number) {
    const u = x / period + phase;
    const t = u - Math.floor(u);
    const a = Math.sin(Math.floor(u) * 356.13 + phase);
    const b = Math.sin(Math.ceil(u) * 356.13 + phase);
    return a + (b - a) * t * t * (3 - 2 * t);
  }
  function line(height: (x: number) => number, step = 2) {
    let path = '';
    for (let x = -48; x <= 1488; x += step) {
      path += (path ? 'L' : 'M') + x + ' ' + height(x).toFixed(1);
    }
    return path;
  }
  // Long swells break into small, branching tongues of foam.
  const coast = (x: number) => 261 - x * .09 + 25 * Math.sin(x / 98 + .25)
    + 11 * noise(x, 76, 12) + 4 * noise(x, 26, 4) + 1.6 * noise(x, 9, 9);
  // Keep the first break's one-unit samples for Saltfall, in the same space as the SVG.
  const profile: number[] = [];
  const edges = Array.from({ length: 12 }, (_, i) => line(x => {
    const y = coast(x)
      - i * (2.2 + 1.7 * noise(x, 95, i + 12))
      + noise(x, 13, 29 + i) * (1 + i * .25) + (random() - .5) * (2.5 + i * .12);
    if (i === 0 && x >= 0 && x <= 1440) profile.push(y);
    return y;
  }, i < 4 ? 1 : 2));
  const ridges = Array.from({ length: 3 }, (_, i) => line(x => {
    const falloff = Math.max(0, Math.abs(x - 720) / 720 - .3 - i * .16);
    return -falloff * (50 + 26 * noise(x, 93, i * 7) + 13 * noise(x, 23, i) + random() * 4) - 1;
  }));

  // Batch short strokes by depth and light level instead of mounting thousands of nodes.
  const flecks = ['', '', ''];
  const reflection = ['', '', ''];
  const foam = ['', '', ''];
  const sand = ['', '', ''];
  for (let i = 0; i < 4800; i++) {
    const y = random() ** 2 * 290;
    const x = random() * 1480 - 20;
    const size = (.2 + y / 150) * (random() * 22 + 1);
    const shade = i % 3;
    flecks[shade] += 'M' + Math.round(x) + ' ' + y.toFixed(1) + 'q' + (size / 2).toFixed(1)
      + ' ' + (-random() * y / 75).toFixed(1) + ' ' + size.toFixed(1) + ' 0';
    const px = i % 1440 + random();
    const py = coast(px) + (random() - .84) * random() ** 2 * 44;
    foam[shade] += 'M' + px.toFixed(1) + ' ' + py.toFixed(1) + 'h' + (random() * 2.6).toFixed(1);
    if (i < 1100) {
      const center = 720 + (random() - random()) * (34 + y * .94);
      reflection[shade] += 'M' + Math.round(center - size / 2) + ' ' + y.toFixed(1) + 'h' + size.toFixed(1);
      sand[shade] += 'M' + Math.floor(random() * 192) + ' ' + Math.floor(random() * 120) + 'h' + random().toFixed(1);
    }
  }
  return { edges, profile, ridges, flecks, reflection, foam, sand, wash: line(coast, 6) };
}

export const tide = surface();
