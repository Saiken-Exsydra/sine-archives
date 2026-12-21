import type { Locale } from '../../content';

export function SiNEFocalTicks({ x, y, locale = 'en' }: { x: number; y: number; locale?: Locale }) {
  const coordinate = (value: number) => value.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return <span aria-hidden="true" className="sine-focal">
    <span style={{ left: x + '%' }}>X {coordinate(x)}</span>
    <span style={{ top: y + '%' }}>Y {coordinate(y)}</span>
  </span>;
}
