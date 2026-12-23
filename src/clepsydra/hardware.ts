import type { Family } from './orbits';

type Vertex = [number, number, number];
type Face = { vertices: Vertex[]; finish: 'glass' | 'edge' | 'metal' | 'rib' };
type Project = (v: Vertex) => Vertex;
const tau = 2 * Math.PI;

// Local +z points out of the plate. The optical assembly uses parallel
// projection so its concentric parts meet exactly at every viewing angle.
function rotate(yaw: number, pitch: number): Project {
  const c = Math.cos(yaw), s = Math.sin(yaw), u = Math.cos(pitch), v = Math.sin(pitch);
  return ([x, y, z]) => {
    const depth = z * c - x * s;
    return [x * c + z * s, y * u - depth * v, depth * u + y * v];
  };
}

function barrel(): Face[] {
  const count = 64;
  const at = (i: number, z: number): Vertex =>
    [151 * Math.cos(tau * i / count), 151 * Math.sin(tau * i / count), z];
  return Array.from({ length: count }, (_, i) => ({
    vertices: [at(i, -54), at(i + 1, -54), at(i + 1, 24), at(i, 24)],
    finish: i % 4 === 0 ? 'rib' : 'metal',
  }));
}

function wings(): Face[] {
  const outline = [[118, -34], [192, -28], [244, -54], [363, -9], [395, 0],
    [363, 9], [244, 54], [192, 28], [118, 34]];
  return [1, -1].flatMap(side => {
    const at = (index: number, z: number): Vertex => {
      const [x, y] = outline[index % outline.length];
      return [x * side, y * side, z];
    };
    return outline.map((_, i): Face => ({
      vertices: [at(i, -42), at(i + 1, -42), at(i + 1, -16), at(i, -16)],
      finish: 'metal',
    }));
  });
}

// The double-ended solid is cut from two slightly offset polygonal sections.
// Both halves retain the pointed silhouette used at orbital distance.
function crystal(): Face[] {
  const faces: Face[] = [];
  const at = (i: number, bevel: boolean): Vertex => {
    const a = tau * i / 6 + (bevel ? .035 : 0);
    return [(bevel ? 131 : 139) * Math.cos(a), bevel ? -106 : -119, 116 * Math.sin(a)];
  };
  for (let i = 0; i < 6; i++) {
    const a = at(i, false), b = at(i + 1, false);
    const c = at(i, true), d = at(i + 1, true);
    faces.push(
      { vertices: [[0, -184, 0], a, b], finish: 'glass' },
      { vertices: [a, c, d, b], finish: 'edge' },
      { vertices: [[0, -13, 0], d, c], finish: 'glass' },
    );
  }
  return faces;
}

export const casing = barrel();
export const spars = wings();
export const facets = crystal();

// These are convex shells. Winding culls the rear faces. The rotated normals
// control reflections independently of the engraved edges.
function shell(group: SVGGElement, mesh: Face[]) {
  const paths = Array.from(group.querySelectorAll('path:not(.cp-sheen)'));
  const reflections = Array.from(group.querySelectorAll<SVGPathElement>('.cp-sheen'));
  const wasRear: (boolean | undefined)[] = new Array(mesh.length);
  return (project: Project) => {
    mesh.forEach(({ vertices, finish }, index) => {
      const points = vertices.map(project);
      const [a, b, c] = points;
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const nz = ux * vy - uy * vx;
      const rear = nz <= 0;
      const path = paths[index];
      const reflection = reflections[index];
      if (wasRear[index] !== rear) {
        wasRear[index] = rear;
        path.toggleAttribute('data-rear', rear);
        reflection?.toggleAttribute('data-rear', rear);
      }
      if (rear) return;
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz;
      const light = Math.max(0, (.52 * nx - .69 * ny + .5 * nz) / Math.hypot(nx, ny, nz));
      const glint = light ** 6;
      const value = finish === 'metal' ? 20 + light * 88 : finish === 'rib' ? 94 + 134 * light
        : finish === 'edge' ? 36 + 108 * light : 3 + 13 * light + 31 * glint;
      const n = Math.round(value);
      // The bevel catches crimson light while the broad faces stay black.
      path.setAttribute('fill', finish === 'glass' ? `rgb(${n} ${n} ${n + 1})`
        : finish === 'edge' ? `rgb(${n} ${Math.round(n * .14)} ${Math.round(n * .31)})`
        : `rgb(${n - 3} ${n + 4} ${n + 17})`);
      const shape = 'M' + points.map(([x, y, z]) => {
        const k = finish === 'glass' || finish === 'edge' ? 1420 / (1420 - z) : 1;
        return (x * k).toFixed(2) + ' ' + (y * k).toFixed(2);
      }).join('L') + 'Z';
      path.setAttribute('d', shape);
      if (reflection) {
        const highlight = Math.max(0, (.34 * nx + .23 * ny + .91 * nz) / Math.hypot(nx, ny, nz));
        reflection.setAttribute('d', shape);
        reflection.setAttribute('opacity', String(.29 + .68 * highlight ** 12));
      }
    });
  };
}

function watch(root: SVGGElement) {
  const walls = shell(root.querySelector<SVGGElement>('.cp-barrel')!, casing);
  const sides = shell(root.querySelector<SVGGElement>('.cp-spars')!, spars);
  const planes = Array.from(root.querySelectorAll<SVGGElement>('[data-plane]'), node =>
    ({ node, z: Number(node.dataset.plane) }));
  return (phase: number, lock: number) => {
    const yaw = (.39 * Math.sin(phase * 2) + .1 * Math.cos(phase)) * lock;
    const pitch = (-.39 + .16 * Math.cos(phase * 3)) * lock;
    const project = rotate(yaw, pitch);
    const x = project([1, 0, 0]), y = project([0, 1, 0]);
    for (const { node, z } of planes) {
      const [dx, dy] = project([0, 0, z]);
      node.setAttribute('transform', `matrix(${x[0]} ${x[1]} ${y[0]} ${y[1]} ${dx} ${dy})`);
    }
    walls(project);
    sides(project);
  };
}

function thread(root: SVGGElement) {
  const [upper, lower] = Array.from(root.querySelectorAll<SVGGElement>('.cp-facet'), node => shell(node, facets));
  return (phase: number, lock: number) => {
    const pitch = .18 * Math.cos(phase * 2) * lock;
    upper(rotate(phase * 2 - .42, pitch));
    lower(rotate(phase * 2 + .11, -pitch));
  };
}

export function bindHardware(root: SVGGElement, family: Family) {
  const body = root.querySelector<SVGGElement>('.cp-hardware')!;
  const reticle = root.querySelector<SVGGElement>('.cp-instrument')!;
  const legend = root.querySelector<SVGGElement>('.cp-caption')!;
  const watcher = family === 'glasswatchers';
  const draw = watcher ? watch(root) : thread(root);
  return (phase: number, bank: number, aspect: number, lock: number, captions: number) => {
    const roll = watcher ? 9 * Math.cos(phase * 2) : 10 * Math.sin(phase * 2);
    const angle = bank * (1 - lock) + roll * lock;
    body.setAttribute('transform', `rotate(${angle}) scale(1 ${aspect + (1 - aspect) * lock})`);
    reticle.style.opacity = String(Math.max(0, (lock - .79) / .21));
    legend.style.opacity = String(captions);
    draw(phase, lock);
  };
}
