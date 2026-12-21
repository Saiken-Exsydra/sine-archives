import { useLayoutEffect, useRef, useState } from 'react';
import { useLocale } from '../site';
import './Filaments.css';

const SHOW_CONVERGENCE_LABELS = false;
type Waterline = (x: number, width: number, height: number) => number;
type Thread = { id: string; path: string; x: number; y: number; labelX: number; labelY: number };

function measure(svg: SVGSVGElement, waterline: Waterline): Thread[] {
  const sheet = svg.parentElement!;
  const bounds = svg.getBoundingClientRect();
  if (!bounds.width) return [];
  // Undo the Archive's uniform pullback without rounding fractional widths to clientWidth.
  const scale = 1 / (svg.getScreenCTM()?.a || 1);
  const width = bounds.width * scale;
  function box(selector: string) {
    const rect = sheet.querySelector(selector)!.getBoundingClientRect();
    const left = (rect.left - bounds.left) * scale;
    const top = (rect.top - bounds.top) * scale;
    return { left, top, cx: left + rect.width * scale / 2, cy: top + rect.height * scale / 2,
      right: left + rect.width * scale, bottom: top + rect.height * scale };
  }
  const seam = box('.ef-coast');
  const contact = (x: number) => seam.top + waterline(x, width, seam.bottom - seam.top);
  const red = box('.ef-redactory .ef-caption');
  const div = box('.ef-divination .ef-caption');
  const bloom = box('.ef-bloom .ef-concept');
  const shores = box('.ef-shores');
  const stacked = div.top > red.bottom;

  // On a stacked page the long descents use the clear margin beside the engravings.
  const first = box('.ef-redactory .ef-engraving');
  const second = box('.ef-divination .ef-engraving');
  const rx = stacked ? first.left + 5 : red.cx;
  const ry = contact(rx);
  // Pick up the lowest engraved tick at (-94, 60) on the stacked Redactory plate.
  const redStart = stacked
    ? `M${first.left + (first.right - first.left) * 56 / 300} ${first.top + (first.bottom - first.top) * 145 / 170}H${rx}`
    : `M${rx} ${red.bottom + 9}`;

  const dx = stacked ? Math.min(shores.left - 13, rx + 36) : shores.left - 32;
  const dy = contact(dx);
  const start = stacked ? second.bottom : div.bottom + 9;
  const bend = stacked ? start + 20 : start + (dy - start) * .56;
  const prism = stacked
    ? `M${second.cx} ${start}L${rx + 8} ${bend}V${dy - 32}L${dx} ${dy - 16}V${dy}`
    : `M${div.cx} ${start}V${start + 10}L${dx} ${bend}V${dy}`;

  const bx = stacked ? Math.max(shores.right + 12, width * .86) : bloom.cx;
  const by = contact(bx);
  const rootY = bloom.bottom + 8;
  const bendX = Math.min(36, (by - rootY) * .26);
  const root = `M${bloom.cx} ${rootY} C${bloom.cx + bendX} ${rootY + (by - rootY) * .35}
    ${bx - bendX} ${by - (by - rootY) * .35} ${bx} ${by}`;

  const compact = width < 600;
  return [
    { id: 'redactory', path: redStart + 'V' + ry, x: rx, y: ry,
      labelX: 7, labelY: compact ? shores.top - 10 - ry : -18 },
    { id: 'divination', path: prism, x: dx, y: dy,
      labelX: compact ? 24 : -8, labelY: compact ? shores.top + 5 - dy : 24 },
    { id: 'bloom', path: root, x: bx, y: by,
      labelX: -8, labelY: compact ? shores.top - 5 - by : -27 },
  ];
}

export function Filaments({ waterline }: { waterline: Waterline }) {
  const overlay = useRef<SVGSVGElement>(null);
  const pt = useLocale() === 'pt-br';
  const [threads, setThreads] = useState<Thread[]>([]);
  useLayoutEffect(() => {
    const svg = overlay.current!;
    const resize = new ResizeObserver(() => setThreads(measure(svg, waterline)));
    resize.observe(svg);
    svg.parentElement!.querySelectorAll('.ef-caption, .ef-engraving, .ef-coast, .ef-shores')
      .forEach(element => resize.observe(element));
    return () => resize.disconnect();
  }, [waterline]);

  return <svg className="ef-filaments" ref={overlay} aria-hidden="true" fill="none">
    {threads.map(({ id, path, x, y, labelX, labelY }, i) =>
      <g key={id} className={`ef-thread ef-thread-${id}`}>
        <path className="ef-trace" d={path} pathLength="1" stroke="currentColor" />
        <g className="ef-contact" transform={`translate(${x} ${y})`}>
          <g className="ef-spark">
            <path d="M-9 0H9M0 -11V11" stroke="currentColor" />
            <path d="M0 -6 3 0 0 6 -3 0Z" fill="currentColor" />
          </g>
          {SHOW_CONVERGENCE_LABELS &&
            <text className="ef-annotation" textAnchor={i === 0 ? 'start' : 'end'} x={labelX} y={labelY}>
              {(pt ? ['Palimpsesto', 'Teofania', 'Walking Root'] : ['Palimpsest', 'Theophany', 'The Walking Root'])[i]}
            </text>}
        </g>
      </g>)}
  </svg>;
}
