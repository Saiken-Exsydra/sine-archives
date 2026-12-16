import { dust as grains, type Brush } from '../../src/infinite-index/parallaxLight';
export { core, glow, ink, mix, spark, step } from '../../src/infinite-index/parallaxLight';

export const dust = grains();
export const tau = Math.PI * 2;
export function ellipse(c: Brush, x: number, y: number, rx: number, ry: number, color: string,
  lineWidth: number, angle = 0, from = 0, to = tau) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, from, to);
  c.strokeStyle = color;
  c.lineWidth = lineWidth;
  c.stroke();
}

export function geometry(stage: HTMLElement) {
  const box = (selector: string) => stage.querySelector(selector)!.getBoundingClientRect();
  const spine = box('.ef-spine');
  const mark = box('.ef-mark');
  const sheet = box('.ef-sheet');
  const stack = Array.from(stage.querySelectorAll('.ef-plane'), el => el.getBoundingClientRect());
  const point = box('.arc-point');
  const width = stage.clientWidth, height = stage.clientHeight;
  const horizontal = spine.width > spine.height;
  const rule = Math.min(288, spine.height * .52);
  return {
    width, height, sheet, stack, horizontal, rule,
    k: Math.min(1.36, Math.max(.65, width / 1440), height / 690),
    mx: mark.left + mark.width / 2, my: mark.top + mark.height / 2,
    sx: spine.left + spine.width / 2 + 28, sy: spine.top + spine.height / 2 + rule * .1,
    cx: point.left + point.width / 2, cy: point.top + point.height / 2 - box('.arrival').top,
  };
}
export type Geometry = ReturnType<typeof geometry>;
export type Frame = {
  c: Brush;
  g: Geometry;
  t: number; // Normalized travel, zero on hover
  hover: number;
  clock: number;
};
