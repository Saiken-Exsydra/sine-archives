import { threadCount, watchCount } from './doctrine';

export type Point = { x: number; y: number };
export type Family = 'glasswatchers' | 'glassthreaders';
export const radius = 212;
const distance = 1540;
const deg = Math.PI / 180;

// Illustration units and playback periods only. Each plane is spanned by two
// orthogonal unit vectors, the second inclined towards the viewer (+z).
function plane(family: Family, count: number, r: number, tilt: number, incline: number, phase: number, seconds: number) {
  return {
    family, count, r, phase: phase * deg, rate: 2 * Math.PI / (1000 * seconds),
    cos: Math.cos(tilt * deg), sin: Math.sin(tilt * deg),
    flat: Math.cos(incline * deg), depth: Math.sin(incline * deg),
  };
}
export const tracks = [
  plane('glasswatchers', watchCount, 422, -24, 77, 22, 54),
  plane('glassthreaders', threadCount, 373, 27, 62, 30, -72),
];

type Track = typeof tracks[number];
function project(track: Track, t: number, offset = 0) {
  const { cos, sin, flat, depth, r } = track;
  const u = r * Math.cos(t), v = r * Math.sin(t);
  const y = v * flat + offset * depth;
  const z = v * depth - offset * flat;
  const scale = distance / (distance - z);
  return { x: (u * cos - y * sin) * scale, y: (u * sin + y * cos) * scale, z, scale };
}

function position(track: Track, index: number, elapsed: number) {
  const t = track.phase + index * 2 * Math.PI / track.count + elapsed * track.rate;
  const p = project(track, t);
  // Foreshorten the aperture and bank the wings with the projected tangent.
  const next = project(track, t + .001);
  const bank = track.family === 'glasswatchers'
    ? Math.atan2(next.y - p.y, next.x - p.x) / deg
    : 18 + 32 * Math.cos(t);
  return { ...p, phase: t, bank, aspect: .68 + .32 * Math.abs(Math.sin(t)) };
}

// Sample the same projection for the guide rails. Split at the nodes of the
// plane so only the rear arcs are masked by Terra.
export function rail(track: Track, rear: boolean, offset = 0) {
  return Array.from({ length: 97 }, (_, i) => {
    const p = project(track, (i / 96 + Number(rear)) * Math.PI, offset);
    return (i ? 'L' : 'M') + p.x.toFixed(2) + ' ' + p.y.toFixed(2);
  }).join('');
}

export const contacts = tracks.flatMap(track =>
  Array.from({ length: track.count }, (_, index) => ({ track, index })));

export function sampleContact(id: number, elapsed: number) {
  const { track, index } = contacts[id];
  return position(track, index, elapsed);
}

// A family link acquires the nearest member of that family. An individual
// anchor always retains its index, even when the painter sorts by depth.
export function nearest(family: Family, elapsed: number) {
  let best = -Infinity, selected = 0;
  contacts.forEach(({ track }, id) => {
    if (track.family !== family) return;
    const { z } = sampleContact(id, elapsed);
    if (z > best) { best = z; selected = id; }
  });
  return selected;
}

export const leads = tracks.map((track, i) => {
  const { x, y } = project(track, (i ? 207 : 335) * deg);
  return { x, y };
});

export function bindOrbit(group: SVGGElement) {
  const bodies = contacts.map(({ track, index }, id) => {
    const node = group.querySelector<SVGGElement>(`[data-body="${id}"]`)!;
    const target = node.querySelector<SVGAElement>('a')!;
    const glyph = node.querySelector<SVGGElement>('.cp-attitude')!;
    return {
      track,
      index,
      node,
      glyph,
      target,
      z: 0,
      hidden: undefined as boolean | undefined,
      rear: undefined as boolean | undefined,
    };
  });

  return (elapsed: number) => {
    for (const body of bodies) {
      const { track, index, node, glyph, target } = body;
      const { x, y, z, scale, bank, aspect } = position(track, index, elapsed);
      body.z = z;
      const rear = z < 0;
      const hidden = rear && Math.hypot(x, y) < radius - 40;
      if (body.hidden !== hidden) {
        body.hidden = hidden;
        node.toggleAttribute('data-occluded', hidden);
      }
      if (hidden) continue;
      if (body.rear !== rear) {
        body.rear = rear;
        if (rear) node.setAttribute('clip-path', 'url(#cp-limb)');
        else node.removeAttribute('clip-path');
      }
      target.setAttribute('transform', `translate(${x} ${y})`);
      const size = scale ** 1.45;
      glyph.setAttribute('transform', `rotate(${bank}) scale(${size} ${size * aspect})`);
      glyph.setAttribute('opacity', String(Math.min(1, .86 + z / 970)));
    }
    // Only exchange siblings when their depth order changes. The anchors keep
    // their identities and handlers even when the two orbital paths cross.
    bodies.sort((a, b) => a.z - b.z);
    bodies.forEach(({ node }, i) => {
      const child = group.children[i];
      if (node !== child) group.insertBefore(node, child);
    });
  };
}
