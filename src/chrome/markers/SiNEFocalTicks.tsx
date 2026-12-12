export function SiNEFocalTicks({ x, y }: { x: number; y: number }) {
  return <span aria-hidden="true" className="sine-focal">
    <span style={{ left: x + '%' }}>X {x.toFixed(1)}</span>
    <span style={{ top: y + '%' }}>Y {y.toFixed(1)}</span>
  </span>;
}
