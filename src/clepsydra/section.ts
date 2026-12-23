import { along, blackGlass, crimson, glassRim, line, pale, Projection, ramp, steel, tau, voidInk } from './drafting';

// A survey illustration, without site coordinates or measured dimensions.
const grade = 154;
const aperture = 1.22;
const ice = '#b6e3e5';
const graphite = '#151a23';

// Cache a relief mesh in local space. Its ridges stay fixed as the observer
// turns, including during the pitch from a plan view to the surface.
const relief = Array.from({ length: 55 }, (_, i) => {
  const r = 149 + i * 10 + i * i * .32;
  return Array.from({ length: 121 }, (_, j): [number, number, number] => {
    const a = tau * j / 120;
    const slope = Math.sin(3 * a + r / 224) + .48 * Math.sin(7 * a - r / 83)
      + .21 * Math.cos(15 * a + r / 49) + .075 * Math.cos(39 * a + r / 30);
    const dist = r * (1 + .077 * slope);
    const h = grade + ramp(r, 160, 510) * (slope * 23 + 5 * Math.cos(r / 32));
    return [dist * Math.sin(a), dist * Math.cos(a), h];
  });
});

function terrain(p: Projection) {
  const c = p.ctx;
  const last = relief.length - 1;
  const ground = p.shade([-450, -220], [320, 190], '#34404a', '#19222d', '#0e121b');
  c.beginPath();
  const outer = relief[last];
  for (let j = 0; j < outer.length; j++) {
    const pt = outer[j];
    p.worldLineTo(pt[0], pt[1], pt[2]);
  }
  c.closePath();
  c.fillStyle = ground;
  c.fill();
  const strength = c.globalAlpha;
  for (let i = last; i >= 0; i--) {
    const ridge = relief[i];
    c.beginPath();
    for (let j = 0; j < ridge.length; j++) {
      const pt = ridge[j];
      p.worldLineTo(pt[0], pt[1], pt[2]);
    }
    c.globalAlpha = strength * (1 - .75 * ramp(i, 29, last));
    c.strokeStyle = i % 5 ? '#91a2b072' : '#bfcedaa1';
    c.lineWidth = i % 5 ? .65 : 1.1;
    c.stroke();
  }
  c.globalAlpha = strength * .32;
  c.beginPath();
  for (let j = 0; j < 120; j += 6) {
    for (let i = 2; i <= last - 4; i++) {
      const pt = relief[i][j];
      if (i === 2) p.worldMoveTo(pt[0], pt[1], pt[2]);
      else p.worldLineTo(pt[0], pt[1], pt[2]);
    }
  }
  c.strokeStyle = '#8fa3b1';
  c.lineWidth = .65;
  c.stroke();
  c.globalAlpha = strength;
}

function ticks(p: Projection, radius: number, h: number, n: number, ink: string) {
  const c = p.ctx;
  for (const major of [false, true]) {
    c.beginPath();
    for (let i = 0; i < n; i++) {
      if ((i % 6 === 0) !== major) continue;
      const a = tau * i / n - p.yaw;
      c.moveTo(...p.polar(radius, a, h));
      c.lineTo(...p.polar(radius - (major ? 11 : 4), a, h));
    }
    c.strokeStyle = ink;
    c.lineWidth = major ? 1.6 : .8;
    c.stroke();
  }
}

function site(p: Projection) {
  // A low rectilinear service enclosure, distinct from the buried glass.
  p.drum(178, grade + 2, 10, '#111722', steel);
  ticks(p, 173, grade + 2, 96, line);
  p.block(0, 0, 242, 180, grade + 9, 7);
  p.block(0, 0, 216, 152, grade + 26, 17, 18);
  p.block(0, 0, 224, 160, grade + 30, 4);
  const units = [
    [-78, 0, 40, 132, 16], [78, 0, 40, 132, 16],
    [0, -51, 100, 33, 12], [0, 50, 100, 36, 14], [0, 0, 102, 56, 32],
  ].sort(([x, z], [u, v]) => p.depth(x, z) - p.depth(u, v));
  for (const [x, z, w, d, height] of units) {
    const h = grade + 30 + height;
    p.block(x, z, w, d, h, height, 6);
    const [a, b, c, e] = p.block(x, z, w - 7, d - 7, h + 3, 3);
    const vents = Math.floor(Math.max(d, w) / 8);
    if (vents > 1) {
      const ctx = p.ctx;
      ctx.beginPath();
      for (let j = 1; j < vents; j++) {
        const t = j / vents;
        if (w > d) {
          ctx.moveTo(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
          ctx.lineTo(e[0] + (c[0] - e[0]) * t, e[1] + (c[1] - e[1]) * t);
        } else {
          ctx.moveTo(a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t);
          ctx.lineTo(b[0] + (c[0] - b[0]) * t, b[1] + (c[1] - b[1]) * t);
        }
      }
      ctx.strokeStyle = '#0e121c';
      ctx.lineWidth = 3.8;
      ctx.stroke();
    }
  }
}

// Each ring is cut against the viewing plane. Radial joints are attached
// to the building, so individual bays rotate into and out of the section.
function gallery(p: Projection, r: number, h: number, rows: number, height: number) {
  const start = aperture, end = tau - start;
  const lip = r - 16;
  const bottom = h - height;
  const step = tau / rows;
  const c = p.ctx;
  c.beginPath();
  p.arcToPath(r, h, start, end);
  p.arcToPath(r, bottom, end, start);
  c.closePath();
  c.fillStyle = voidInk;
  c.fill();
  c.strokeStyle = steel;
  c.lineWidth = 1;
  c.stroke();
  const first = Math.floor((start + p.yaw) / step);
  for (let i = first; i * step - p.yaw < end; i++) {
    const a = Math.max(start, i * step - p.yaw);
    const b = Math.min(end, (i + 1) * step - p.yaw);
    const u = p.polar(r, a, h), v = p.polar(r, b, h);
    const w = p.polar(r, b, bottom), x = p.polar(r, a, bottom);
    const bright = i % 4 === 0;
    p.face([u, v, w, x], bright ? '#313c4c' : '#191f2b', steel, .9);
    if (bright) {
      c.beginPath();
      for (let k = 1; k <= 5; k++) {
        const s = k / 6;
        c.moveTo(u[0] + (v[0] - u[0]) * s, u[1] + (v[1] - u[1]) * s);
        c.lineTo(x[0] + (w[0] - x[0]) * s, x[1] + (w[1] - x[1]) * s);
      }
      c.strokeStyle = '#aebccc';
      c.lineWidth = .85;
      c.stroke();
    } else {
      c.beginPath();
      for (const k of [.32, .56, .8]) {
        c.moveTo(u[0] + (x[0] - u[0]) * k, u[1] + (x[1] - u[1]) * k);
        c.lineTo(v[0] + (w[0] - v[0]) * k, v[1] + (w[1] - v[1]) * k);
      }
      c.strokeStyle = '#5c6978';
      c.lineWidth = .85;
      c.stroke();
      if (i % 2) p.stroke([along(u, v, .16), along(u, v, .61)], ice, 1.5);
    }
  }
  c.beginPath();
  p.arcToPath(lip, h, start, end);
  p.arcToPath(lip, h - 6, end, start);
  c.closePath();
  c.fillStyle = '#090d15';
  c.fill();
  c.strokeStyle = line;
  c.lineWidth = .85;
  c.stroke();
  c.beginPath();
  p.arcToPath(lip, h, start, end);
  p.arcToPath(r + 32, h, end, start);
  c.closePath();
  c.fillStyle = p.shade([-r, 0], [r, 0], '#515e6c', '#1e2837', '#404b5b');
  c.fill();
  c.strokeStyle = line;
  c.lineWidth = 1.05;
  c.stroke();
  p.stroke(p.arc(lip + 7, h, start, end), pale, .8);
  c.beginPath();
  for (let i = first + 1; i * step - p.yaw < end; i++) {
    const a = i * step - p.yaw;
    p.polarMoveTo(lip + 7, a, h);
    p.polarLineTo(r + 30, a, h);
  }
  c.strokeStyle = '#10141e';
  c.lineWidth = 1.6;
  c.stroke();
}

function strata(p: Projection) {
  const low = -210;
  const profile = [[400, grade], [398, 67], [336, -47], [286, -111], [202, low]];
  const bounds = [p.polar(400, aperture, grade), ...p.arc(400, grade, aperture, tau - aperture),
    ...profile.map(([r, h]) => p.polar(r, -aperture, h)),
    ...p.arc(202, low, -aperture, aperture),
    ...[...profile].reverse().map(([r, h]) => p.polar(r, aperture, h))];
  p.face(bounds, '#0d111a', steel, 1.3);
  p.drum(191, -184, 22, '#0b111c', steel);
  p.drum(166, -179, 5, graphite, line);
  ticks(p, 161, -179, 96, steel);
  p.drum(129, -172, 7, voidInk, line);
  p.drum(88, -163, 9, '#060711', steel);
  p.stroke(p.arc(67, -163), line, 1.2);
  ticks(p, 115, -172, 48, line);
  for (let i = 0; i < 7; i++) gallery(p, 164 + i * 22, -116 + i * 43, 32, 44);
  // Braced sections sweep behind the exposed aperture.
  for (let i = 0; i < 12; i++) {
    const a = i * tau / 12;
    const view = Math.acos(Math.cos(a - p.yaw));
    if (view < aperture + .05) continue;
    const c = p.ctx;
    c.save();
    c.globalAlpha *= ramp(view, aperture + .05, aperture + .16);
    const side = (offset: number, r: number, h: number) => p.polar(r, a - p.yaw + offset, h);
    p.face([side(-.046, 280, 154), side(.046, 280, 154), side(.05, 171, -123), side(-.05, 171, -123)],
      '#101622', line, 1.5);
    for (const offset of [-.024, .024]) p.stroke([side(offset, 280, 154), side(offset, 171, -123)], steel, 1);
    c.restore();
  }
}

function terminal(p: Projection) {
  // Expose the radial supports behind the cut. Their far ends disappear
  // behind the casing as the camera comes around the room.
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8 - p.yaw;
    const angle = Math.acos(Math.cos(a));
    if (angle < aperture) continue;
    const c = p.ctx;
    c.save();
    c.globalAlpha *= ramp(angle, aperture, aperture + .18);
    const corner = (r: number, offset: number, h: number) => p.polar(r, a + offset / r, h);
    const top = [corner(142, -17, grade), corner(318, -17, grade),
      corner(318, 17, grade), corner(142, 17, grade)];
    for (const side of [-17, 17]) {
      p.face([corner(142, side, grade), corner(142, side, 124), corner(320, side, 124),
        corner(320, side, grade)], '#222835', steel);
    }
    p.face(top, '#384051', line);
    for (const side of [-10, 10]) p.stroke([corner(164, side, grade), corner(314, side, grade)], '#10151f', 2);
    p.face([corner(158, -12, 141), corner(158, 12, 141),
      corner(139, 12, -38), corner(139, -12, -38)], '#1c2331', line, 1.45);
    for (const side of [-6, 6]) p.stroke([corner(158, side, 141), corner(139, side, -38)], steel, 1.3);
    c.restore();
  }
  // The stepped routing deck and the alignment assembly sit above the rim.
  for (let i = 0; i < 4; i++) p.drum(80 + 23 * i, 99 + 14 * i, 10, graphite, line);
  for (const h of [58, 66, 78]) {
    p.stroke(p.arc(102, h), h === 66 ? ice : steel, h === 66 ? 1.8 : 1);
  }
  ticks(p, 106, 66, 60, line);
}

function glass(p: Projection) {
  const rim = p.ctx.createLinearGradient(-131, -46, 105, -14);
  for (const [offset, color] of glassRim) rim.addColorStop(offset, color);
  const count = 12;
  const panes = Array.from({ length: count }, (_, i) => tau * i / count - p.yaw);
  const mid = (a: number) => a + Math.PI / count;
  panes.sort((a, b) => Math.cos(mid(a)) - Math.cos(mid(b)));
  for (const a of panes) {
    const b = a + tau / count;
    const u = p.polar(128, a, -6), v = p.polar(128, b, -6);
    const w = p.polar(86, b, -112), x = p.polar(86, a, -112);
    const base = p.polar(41, mid(a), -143);
    const light = Math.cos(mid(a) + .54);
    const edge = light > .88 ? '#372a2d' : light > .47 ? '#201619' : '#100d0f';
    p.face([w, x, p.project(0, 0, -181)], blackGlass, crimson, 1.4);
    p.face([w, x, base], edge, rim, 1.4);
    p.face([u, v, w, x], p.shade(u, v, edge, '#0b0a0b', blackGlass, edge), rim, 1.8);
    if (light > .34) p.face([u, along(u, v, .16), x], crimson + '45');
  }
  const face = p.shade([-131, 0], [131, 0], '#171416', blackGlass, '#100d0f');
  const bevel = p.shade([-131, 0], [131, 0], '#430b17', '#781329', '#1d080e', '#630d20');
  p.drum(131, 0, 9, face, rim, bevel);
  for (const r of [119, 112, 87, 70, 49, 25]) p.stroke(p.arc(r, .5), r === 112 ? rim : crimson, 1.3);
  ticks(p, 107, 1, 72, crimson);
  p.disc(14, 1, blackGlass, crimson, 1.1);
}

type Pose = { x: number; y: number; scale: number; opacity: number };

// The section plane starts directly under the camera. Its two boundaries
// sweep around the site, exposing the near faces of the soil and floor bands.
function excavate(p: Projection, open: number) {
  const cut = aperture * ramp(open, .025, .9);
  const shell = [[400, grade], [398, 67], [336, -47], [286, -111], [202, -210]];
  const inner = 300 * ramp(open, .02, .92);
  const c = p.ctx;
  for (const side of [-1, 1]) {
    const edge = side * cut;
    const end = side * aperture;
    for (let i = 1; i < shell.length; i++) {
      const [r, h] = shell[i - 1], [s, y] = shell[i];
      c.beginPath();
      p.arcToPath(r, h, edge, end, 24);
      p.arcToPath(s, y, end, edge, 24);
      c.closePath();
      c.fillStyle = '#1a202c';
      c.fill();
      c.strokeStyle = steel;
      c.lineWidth = 1;
      c.stroke();
      c.beginPath();
      for (let j = 1; j < 7; j++) {
        p.arcToPath(r + (s - r) * j / 7, h + (y - h) * j / 7, edge, end, 24, true);
      }
      c.strokeStyle = '#455061';
      c.lineWidth = .9;
      c.stroke();
    }
    const outer = shell.map(([r, h]) => p.polar(r, edge, h));
    const face = [...outer, p.polar(131, edge, -210), p.polar(142, edge, -154),
      p.polar(288, edge, grade)];
    p.face(face, p.shade(outer[0], outer[4], '#323d50', '#171c27', '#111421'), line, 1.35);
    c.save();
    p.path(face);
    c.clip();
    c.beginPath();
    for (let i = 0; i <= 820; i += 7) {
      c.moveTo(side * i, -200);
      c.lineTo(side * (i - 330), 320);
    }
    c.strokeStyle = '#8695a769';
    c.lineWidth = .8;
    c.stroke();
    for (const major of [false, true]) {
      c.beginPath();
      for (let i = 0; i < 31; i++) {
        if ((i % 5 === 0) !== major) continue;
        const h = grade - i * 12;
        p.polarMoveTo(128, edge, h);
        p.polarLineTo(304, edge, h + 12 * Math.sin(i / 5));
        p.polarLineTo(420, edge, h - 14);
      }
      c.strokeStyle = major ? '#7d899c' : '#303743';
      c.lineWidth = 1;
      c.stroke();
    }
    c.restore();
    // Cut ends of the terraced galleries.
    for (let i = 0; i < 7; i++) {
      const h = -116 + i * 43, r = 164 + i * 22;
      p.face([p.polar(r - 16, edge, h), p.polar(r + 30, edge, h), p.polar(r + 30, edge, h - 7),
        p.polar(r - 16, edge, h - 7)], '#536172', line, 1.05);
    }
  }
  c.beginPath();
  p.arcToPath(400, grade, cut, tau - cut);
  p.arcToPath(inner, grade, tau - cut, cut);
  c.closePath();
  c.fillStyle = '#222b37';
  c.fill();
  c.strokeStyle = line;
  c.lineWidth = 1.3;
  c.stroke();
  for (const major of [false, true]) {
    c.beginPath();
    for (let i = 0; i < 11; i++) {
      if ((i % 3 === 0) !== major) continue;
      p.arcToPath(299 + i * 9, grade, cut, tau - cut, undefined, true);
    }
    c.strokeStyle = major ? '#8392a2' : '#4f5a69';
    c.lineWidth = .9;
    c.stroke();
  }
}

function section(p: Projection, open: number) {
  const c = p.ctx;
  if (open < 1) {
    c.save();
    c.globalAlpha *= 1 - ramp(open, .16, .95);
    terrain(p);
    c.restore();
  }
  if (open > 0) {
    c.save();
    c.globalAlpha *= ramp(open, 0, .1);
    strata(p);
    terminal(p);
    glass(p);
    excavate(p, open);
    c.restore();
  }
  site(p);
}

export function bindSection(plate: HTMLDivElement, rim: number) {
  const canvas = plate.querySelector<HTMLCanvasElement>('.cp-section-canvas')!;
  const c = canvas.getContext('2d')!;
  // Match the plate's display pixels where possible, with extra sampling for
  // narrow screens and bounded raster work on high-density displays.
  const width = Math.max(800, Math.min(1160, Math.round(plate.clientWidth * devicePixelRatio)));
  function draw(layer: Pose, t: number, angle: number) {
    const land = ramp(t, .18, .51);
    const open = ramp(t, .55, .97);
    const size = layer.scale * (.18 + 1.48 * land - .66 * open);
    const pitch = 1.07 - .83 * land + .11 * open;
    const p = new Projection(c, angle - .55 * (1 - ramp(t, .395, 1)), pitch, grade * (1 - open));
    c.save();
    c.translate(500 + layer.x, 340 + layer.y + rim * layer.scale);
    c.scale(size, size);
    c.globalAlpha = layer.opacity * ramp(t, .18, .395);
    section(p, open);
    c.restore();
  }

  return (main: Pose, handoff: Pose, detail: number, angle: number) => {
    const active = main.opacity > 0 && detail > .18;
    if (!active && !handoff.opacity) {
      if (!canvas.hidden) {
        canvas.hidden = true;
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }
    if (canvas.width !== width) {
      canvas.width = width;
      canvas.height = Math.round(width * .68);
    }
    if (canvas.hidden) canvas.hidden = false;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.scale(canvas.width / 1000, canvas.height / 680);
    c.lineJoin = 'round';
    if (active) draw(main, detail, angle);
    if (handoff.opacity) {
      draw({ x: handoff.x + 205 * handoff.scale, y: handoff.y + 16 * handoff.scale,
        scale: .47 * handoff.scale, opacity: handoff.opacity }, 1, angle + 1.17);
    }
  };
}
