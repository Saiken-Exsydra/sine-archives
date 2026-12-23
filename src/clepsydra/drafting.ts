// Local coordinates are in plate units. Height zero is the glass rim, and
// positive depth is towards the viewer. The cut plane follows the camera.
export type XY = [number, number];
export type Ink = string | CanvasGradient;
export const tau = Math.PI * 2;
export const line = '#a8b7c6';
export const pale = '#e3e5e5';
export const steel = '#596574';
export const voidInk = '#090d15';
// Shared by the orbital SVGs and the buried terminal on the section canvas.
export const blackGlass = '#050506';
export const crimson = '#bc203e';
export const glassRim = [
  [0, '#740e23'], [.24, '#d93550'], [.52, '#881129'], [.8, crimson], [1, '#8e132a'],
] as const;

export function ramp(t: number, a = 0, b = 1) {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}

export class Projection {
  readonly ctx: CanvasRenderingContext2D;
  readonly yaw: number;
  readonly sin: number;
  readonly cos: number;
  readonly up: number;
  readonly forward: number;
  readonly level: number;
  constructor(ctx: CanvasRenderingContext2D, yaw: number, elevation: number, level: number) {
    this.ctx = ctx;
    this.yaw = yaw;
    this.sin = Math.sin(yaw);
    this.cos = Math.cos(yaw);
    this.up = Math.sin(elevation);
    this.forward = Math.cos(elevation);
    this.level = level;
  }

  project(x: number, depth: number, h: number): XY {
    const y = h - this.level;
    const scale = 2140 / (2140 - depth * this.forward - y * this.up);
    return [x * scale, (depth * this.up - y * this.forward) * scale];
  }

  depth(x: number, z: number) { return z * this.cos + x * this.sin; }
  world(x: number, z: number, h: number) {
    return this.project(x * this.cos - z * this.sin, this.depth(x, z), h);
  }

  worldMoveTo(x: number, z: number, h: number) {
    const depth = z * this.cos + x * this.sin;
    const y = h - this.level;
    const scale = 2140 / (2140 - depth * this.forward - y * this.up);
    this.ctx.moveTo((x * this.cos - z * this.sin) * scale, (depth * this.up - y * this.forward) * scale);
  }

  worldLineTo(x: number, z: number, h: number) {
    const depth = z * this.cos + x * this.sin;
    const y = h - this.level;
    const scale = 2140 / (2140 - depth * this.forward - y * this.up);
    this.ctx.lineTo((x * this.cos - z * this.sin) * scale, (depth * this.up - y * this.forward) * scale);
  }

  polar(r: number, a: number, h: number) {
    return this.project(r * Math.sin(a), r * Math.cos(a), h);
  }

  polarMoveTo(r: number, a: number, h: number) {
    const depth = r * Math.cos(a);
    const y = h - this.level;
    const scale = 2140 / (2140 - depth * this.forward - y * this.up);
    this.ctx.moveTo(r * Math.sin(a) * scale, (depth * this.up - y * this.forward) * scale);
  }

  polarLineTo(r: number, a: number, h: number) {
    const depth = r * Math.cos(a);
    const y = h - this.level;
    const scale = 2140 / (2140 - depth * this.forward - y * this.up);
    this.ctx.lineTo(r * Math.sin(a) * scale, (depth * this.up - y * this.forward) * scale);
  }

  arc(r: number, h: number, a = 0, b = tau, count = Math.max(1, Math.ceil(Math.abs(b - a) * 13))) {
    const points: XY[] = [];
    for (let i = 0; i <= count; i++) points.push(this.polar(r, a + (b - a) * i / count, h));
    return points;
  }

  arcToPath(r: number, h: number, a = 0, b = tau, count = Math.max(1, Math.ceil(Math.abs(b - a) * 13)), moveFirst = false) {
    const span = b - a;
    for (let i = 0; i <= count; i++) {
      const angle = a + span * i / count;
      if (i === 0 && moveFirst) this.polarMoveTo(r, angle, h);
      else this.polarLineTo(r, angle, h);
    }
  }

  path(points: XY[]) {
    const c = this.ctx;
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
  }

  stroke(points: XY[], ink: Ink = line, weight = 1) {
    this.path(points);
    const c = this.ctx;
    c.strokeStyle = ink;
    c.lineWidth = weight;
    c.stroke();
  }

  face(points: XY[], fill: Ink, ink?: Ink, weight = 1) {
    this.path(points);
    const c = this.ctx;
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    if (ink) {
      c.strokeStyle = ink;
      c.lineWidth = weight;
      c.stroke();
    }
  }

  shade(a: XY, b: XY, ...stops: string[]) {
    const ink = this.ctx.createLinearGradient(...a, ...b);
    stops.forEach((colour, i) => ink.addColorStop(i / (stops.length - 1), colour));
    return ink;
  }

  disc(r: number, h: number, ink: Ink, edge: Ink = line, weight = 1) {
    this.face(this.arc(r, h), ink, edge, weight);
  }

  drum(r: number, h: number, height: number, face: Ink, edge: Ink = line, bevel?: Ink) {
    const half = Math.acos(Math.min(1, r * this.forward / 2140));
    const side = bevel ?? this.shade([-r, 0], [r, 0], '#36404e', '#121722', '#080a12', '#242936');
    this.face([...this.arc(r, h, -half, half), ...this.arc(r, h - height, half, -half)], side, edge);
    this.disc(r, h, face, edge);
  }

  // Corners run around the footprint. Only draw faces with outward normals
  // towards the viewer. Lines on a facade follow the same projected edges.
  block(x: number, z: number, width: number, depth: number, h: number, height: number, ribs = 0) {
    const w = width / 2, d = depth / 2;
    const corners: XY[] = [[x - w, z - d], [x + w, z - d], [x + w, z + d], [x - w, z + d]];
    const top = corners.map(([u, v]) => this.world(u, v, h));
    const bottom = corners.map(([u, v]) => this.world(u, v, h - height));
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, a = top[i], b = top[j], c = bottom[j];
      if ((b[0] - a[0]) * (c[1] - a[1]) > (b[1] - a[1]) * (c[0] - a[0])) continue;
      this.face([a, b, c, bottom[i]], i % 2 ? '#10151f' : '#242d3b', line, .9);
      if (ribs > 0) {
        const ctx = this.ctx;
        ctx.beginPath();
        for (let n = 1; n <= ribs; n++) {
          const t = n / (ribs + 1);
          ctx.moveTo(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
          ctx.lineTo(bottom[i][0] + (c[0] - bottom[i][0]) * t, bottom[i][1] + (c[1] - bottom[i][1]) * t);
        }
        ctx.strokeStyle = '#8c9caf';
        ctx.lineWidth = .65;
        ctx.stroke();
      }
    }
    this.face(top, this.shade(top[0], top[2], '#495360', '#171d2a', '#313948'), pale, 1.1);
    return top;
  }
}

export function along(a: XY, b: XY, t: number): XY {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
