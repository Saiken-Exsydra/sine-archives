import { core, dust, ellipse, glow, ink, mix, spark, step, tau, type Frame } from './light';

// Behind the eclipse the orbits are occluded. Their near halves sweep over
// the face of the disk, then line up with the horizon of the singularity.
export function eclipse({ c, g, t, hover, clock }: Frame) {
  const { width, height, cx, cy, mx, my, k } = g;
  const enter = step(.008, .392, t);
  const grow = step(.06, .48, t);
  const fall = step(.47, .69, t);
  const alive = Math.max(hover, step(0, .11, t));
  const power = alive * (1 - step(.635, .70, t));
  const angle = clock * .63 + 2.34 * enter + fall * 1.95;
  const x = mix(mx, cx, enter) + Math.sin(enter * Math.PI) * (g.horizontal ? 30 : 0);
  const y = mix(my, cy, enter) - Math.sin(enter * Math.PI) * (g.horizontal ? 0 : 61 * k);
  const r = mix(15.5, Math.min(width * .208, height * .175), grow) * (1 - fall ** 2);
  const flare = step(.601, .697, t) * (1 - step(.705, .916, t));
  c.save();
  c.translate(x, y);
  c.rotate(-.42 + enter * .22 + .2 * fall);

  if (r > .3 && power > 0) {
    c.globalAlpha = power;
    glow(c, 0, 0, r * 3.35, r * 3, ink[1], .32);
    glow(c, 0, 0, r * 2.55, r * 2.1, ink[0], .74);
    glow(c, 0, 0, r * 1.42, r * 1.42, ink[3], .95);
    // Specks outside the disk fall in along tightening spirals.
    if (enter > 0) {
      const scale = r * 3.7 + 22;
      for (const { u, v, w, z, tint } of dust) {
        const distance = (u + 2 - angle * .075) % 1;
        const phase = tau * v + angle * (.52 + z * .25) / (1 + distance * 4);
        const radius = r + scale * distance;
        c.fillStyle = tint;
        c.globalAlpha = power * enter * (.14 + .53 * w ** 4) * (1 - distance);
        c.fillRect(Math.cos(phase) * radius, Math.sin(phase) * radius * .81, .46 + w, .46 + w);
      }
      c.globalAlpha = power;
    }
    // Beaded arcs of reflected light.
    for (let j = 0; j < 5; j++) {
      const radius = r * (1.18 + j * .193);
      const start = angle * (j % 2 ? -1 : 1) + j * 1.14;
      ellipse(c, 0, 0, radius, radius, ink[j % 4] + '61', .58, 0, start, start + Math.PI * 1.34);
      spark(c, Math.cos(start) * radius, Math.sin(start) * radius, j % 3 ? .51 : 1.12);
    }
    const band = (side: number) => {
      const near = side > 0;
      const plane = near ? 0 : Math.PI;
      const tilt = .18 + .068 * Math.sin(enter * Math.PI) - .094 * fall;
      const spread = 1 + .18 * grow;
      for (let j = 0; j < 64; j++) {
        const { u, v, w, tint } = dust[j];
        const radius = r * (1.02 + 1.88 * u ** 2) * spread;
        c.globalAlpha = power * (.023 + .18 * w ** 3) * (1 - u * .83);
        ellipse(c, 0, 0, radius, radius * tilt * (.76 + v * .53), tint, .58 + .37 * v,
          (v - .5) * .058, plane, plane + Math.PI);
      }
      // The accretion bands accelerate as their radius shrinks.
      const count = Math.floor(175 + 1560 * grow);
      for (let j = 0; j < count; j++) {
        const { u, v, w, z, tint, spread: scatter } = dust[j];
        const radius = r * (1.013 + 2.32 * v ** 2) * spread;
        const phase = u * tau + angle / (1.15 + v) + fall * 2.1;
        const s = Math.sin(phase);
        if (s * side < 0) continue;
        const dx = radius * Math.cos(phase);
        const dy = radius * s * tilt + r * scatter * (.051 + .29 * w ** 6);
        c.fillStyle = tint;
        c.globalAlpha = power * (.14 + .85 * z) * (1 - v ** 3);
        c.fillRect(dx, dy, (.56 + z * 1.28) * k, (.48 + w) * k);
        if (w > .993) spark(c, dx, dy, z + .26, tint);
      }
      c.globalAlpha = power;
    };
    band(-1);
    c.globalCompositeOperation = 'source-over';
    const disk = c.createRadialGradient(0, 0, .46 * r, 0, 0, r);
    disk.addColorStop(0, '#030408');
    disk.addColorStop(.84, '#090b12');
    disk.addColorStop(.975, '#222432');
    disk.addColorStop(1, '#635d59');
    c.fillStyle = disk;
    c.beginPath();
    c.arc(0, 0, r, 0, tau);
    c.fill();
    c.globalCompositeOperation = 'lighter';
    ellipse(c, 0, 0, r, r, ink[0], 1.24);
    ellipse(c, 0, 0, r * 1.036, r * 1.036, ink[1] + '60', .8);
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 48; j++) {
        const phase = angle + j * .032 - .72;
        const tint = sign === 1 ? ink[0] : ink[1];
        const f = Math.sin(j / 48 * Math.PI) ** 2;
        const px = Math.cos(phase) * r * sign, py = Math.sin(phase) * r * sign;
        glow(c, px, py, r * .39, r * .39, tint, f * .065);
        glow(c, px, py, r * .078, r * .078, tint, f * .36);
      }
      const glint = angle + .04;
      spark(c, Math.cos(glint) * r * sign, Math.sin(glint) * r * sign, 1.2 + grow * 2.4);
    }
    band(1);
    glow(c, 0, r * .21, r * 3.4, r * .094, ink[0], .22);
  }
  c.restore();
  if (flare > 0) {
    c.globalAlpha = flare;
    const wave = Math.min(width, height) * step(.666, .96, t);
    ellipse(c, cx, cy, wave, wave, ink[3] + '67', .75);
    glow(c, cx, cy, wave, wave, ink[1], .18);
    core(c, cx, cy, 1.8 * k * flare, width * flare);
  }
}
