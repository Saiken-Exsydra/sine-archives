import type { ReactNode } from 'react';

export type Drawing = {
  shell: string;
  upper: ReactNode;
  armor: ReactNode;
  rite: ReactNode;
  systems: ReactNode;
  inner: ReactNode;
  vault?: [number, number, number];
};

export const repeat = (n: number, draw: (i: number) => ReactNode) => Array.from({ length: n }, (_, i) => draw(i));

// Project the shaft, bearing and rudder beneath the afterbody, behind the armor.
export function SternGear({ x, y, scale = 1, mini }: { x: number; y: number; scale?: number; mini: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path className="w-metal" d="M-38-81H-19L-16-13-19 13-41 10-45-29ZM12-7 56-70H73L28-7Z" />
      <path className="w-plate" d="M-9 0 3-5H126L175-13H212L221-3 130 4H6Z" />
      <path className="w-metal" d="M2-3Q-12-29-4-26Q11-22 10-4L6 5Q19 28 9 23Q-7 18 1 4Z" />
      {!mini && (
        <>
          <path className="w-fine" d="M-37-60-32 8M-41-6H-19M3 0H127M21-7 58-60M33-4V3M38-4V3M97-4V3M100-4V3" />
          <path className="w-dark" d="M-9 0 1-5H13V5H1ZM14-6H19V6H14Z" />
          <path className="w-hatch" d="M-37-41H-25L-23 5-37 4Z" />
        </>
      )}
    </g>
  );
}

export function Bulkheads({ x, y, n, pitch }: { x: number; y: number; n: number; pitch: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {repeat(n, (i) => (
        <g key={i} transform={`translate(${i * pitch} 0) scale(${pitch / 56} 1)`}>
          <path className="w-metal" d="M1 0V-37L7-43H53V0Z" />
          <path className="w-dark" d="M8-4V-31L12-35H23L27-31V-4ZM31-32H48V-20H31Z" />
          <path className="w-fine" d="M4-2H51M10-38H49M14-7V-31H21V-7M33-16H49M33-12H49M33-8H49" />
          <circle cx="18" cy="-21" r="4" className="w-gilt" />
        </g>
      ))}
    </g>
  );
}
export const ringPoint = (cx: number, cy: number, r: number, degrees: number) => {
  const angle = (degrees * Math.PI) / 180;
  return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
};

export function Engraving({ uid }: { uid: string }) {
  return (
    <defs>
      <linearGradient id={uid + 'steel'} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="var(--w-steel)" />
        <stop offset=".12" stopColor="var(--w-gunmetal)" />
        <stop offset=".55" stopColor="var(--w-shadow)" />
        <stop offset=".82" stopColor="var(--w-gunmetal)" />
        <stop offset="1" stopColor="var(--bg)" />
      </linearGradient>
      <linearGradient id={uid + 'plate'} x1="0" y1="0" x2=".2" y2="1">
        <stop stopColor="var(--w-silver)" />
        <stop offset=".23" stopColor="var(--w-steel)" />
        <stop offset=".85" stopColor="var(--w-gunmetal)" />
        <stop offset="1" stopColor="var(--bg)" />
      </linearGradient>
      <pattern id={uid + 'hatch'} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
        <path d="M0 0V5" stroke="var(--sine-platinum)" strokeWidth="1" opacity=".45" />
      </pattern>
      <pattern id={uid + 'rivets'} width="42" height="25" patternUnits="userSpaceOnUse">
        <path d="M0 0H42V25" fill="none" stroke="var(--sine-platinum)" strokeWidth=".8" opacity=".4" />
        <path d="M3 2h1m34 0h1" stroke="var(--sine-pearl)" opacity=".68" />
      </pattern>
    </defs>
  );
}

export function Windows({
  x,
  y,
  n,
  pitch = 9,
  h = 4,
}: {
  x: number;
  y: number;
  n: number;
  pitch?: number;
  h?: number;
}) {
  return (
    <path
      transform={'translate(' + x + ' ' + y + ')'}
      stroke="none"
      fill="currentColor"
      d={repeat(n, (i) => 'M' + i * pitch + ' 0h' + pitch * 0.64 + 'v' + h + 'h-' + pitch * 0.64 + 'Z').join('')}
    />
  );
}

export function Rail({ x, y, w, pitch = 9 }: { x: number; y: number; w: number; pitch?: number }) {
  return (
    <path
      className="w-fine"
      transform={'translate(' + x + ' ' + y + ')'}
      d={
        'M0 0h' +
        w +
        'M0 -5h' +
        w +
        'M0 -9h' +
        w +
        repeat(Math.ceil(w / pitch), (i) => 'M' + i * pitch + ' 0v-9').join('')
      }
    />
  );
}

// Each tier is projected from the same sill. Narrow bands recess the glazed bridge.
export function Bridge({ x, y, tiers, mini }: { x: number; y: number; tiers: number[]; mini: boolean }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      {tiers
        .map((width, level) => ({ width, height: -18 * level }))
        .map(({ width, height }) => (
          <g key={height} transform={`translate(${-width / 2} ${height})`}>
            <path className="w-plate" d={'M0 0l4-14h' + (width - 8) + 'l4 14Z'} />
            <path className="w-dark" d={'M-3-19h' + (width + 6) + 'l-4 5H1Z'} />
            {!mini && (
              <>
                <Windows x={6} y={-12} n={Math.floor((width - 9) / 8)} pitch={8} />
                <path className="w-fine" d={'M4-5H' + (width - 4) + 'M12-4v4m' + (width - 24) + '-4v4'} />
                <path className="w-fine" d={`M-3-16H${width + 3}M3-3H${width - 3}M4-15V-24H${width - 4}V-15`} />
              </>
            )}
          </g>
        ))}
    </g>
  );
}

export function Battery({
  x,
  y,
  size = 1,
  aft = false,
  mini,
  elevation = 5,
}: {
  x: number;
  y: number;
  size?: number;
  aft?: boolean;
  mini: boolean;
  elevation?: number;
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + (aft ? -size : size) + ' ' + size + ')'}>
      <path className="w-dark" d="M-44 0v-7l8-5h69l10 5v7Z" />
      <path className="w-plate" d="M-52-9l2-21 14-8h50l17 7 14 21-5 2h-84Z" />
      <g transform={'rotate(' + -elevation + ' 32 -25)'}>
        <path className="w-metal" d="M30-29l37 1 51 1v4l-51 1-37 1ZM118-27h5v4h-5Z" />
        {!mini && <path className="w-fine" d="M33-26h83M65-28v6m4-6v6m23-5v4m-51-6v8m4-8v8" />}
      </g>
      {!mini && (
        <>
          <path className="w-fine" d="M-49-28h68l12 18m-65-27-7 9-1 18m50-27 10 9M-29-19v5h13v-5ZM-51-12h91M-41-4h80" />
          <path className="w-dark" d="M-30-38v-5h17v5m-26 10v7h6v-7ZM-8-28v17H7v-17" />
          <Windows x={-29} y={-25} n={4} pitch={4} h={2} />
          <path className="w-gilt" d="M-38-32H9l10 4m-26 7 6-4 5 4-5 5Z" />
          <path
            className="w-fine"
            d="M-43-17V-26H-13V-16H-22M12-24H19L26-14H11ZM-32-8V-3M-29-8V-3M23-8V-3M26-8V-3M31-9V-3M-44-29-31-35H7M49-28V-22M53-28V-22"
          />
        </>
      )}
    </g>
  );
}

export function Nave({
  x,
  y,
  w,
  h,
  bays,
  mini,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  bays: number;
  mini: boolean;
}) {
  const bay = w / bays;
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <path className="w-sanctum" d={'M0 0V-' + (h - 6) + 'l6-6H' + (w - 6) + 'l6 6V0Z'} />
      {!mini && (
        <>
          {repeat(bays, (i) => (
            <g key={i} transform={'translate(' + i * bay + ' 0) scale(' + bay / 24 + ' ' + h / 50 + ')'}>
              <path d="M2-1V-30Q2-38 12-45Q22-38 22-30V-1Z" fill="var(--church-field)" />
              <path d="M6-3V-29Q6-34 12-39Q18-34 18-29V-3ZM12-38V-3M0-44V0" className="w-fine" />
              <path d="M9-7V-27L12-32V-7Z" fill="var(--church-light)" stroke="none" opacity=".75" />
            </g>
          ))}
          <path d={'M-3 0H' + (w + 3) + 'M-1-4H' + (w + 1) + 'M-2-' + h + 'H' + (w + 2)} className="w-gilt" />
        </>
      )}
    </g>
  );
}

export function Armillary({
  x,
  y,
  r,
  mini,
  slant = -38,
}: {
  x: number;
  y: number;
  r: number;
  mini: boolean;
  slant?: number;
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'} fill="none" className="w-armillary">
      <circle r={r} strokeWidth={mini ? 4 : 1.6} />
      <ellipse rx={r * 1.19} ry={r * 0.28} transform={'rotate(' + slant + ')'} />
      {!mini && (
        <>
          <circle r={r - 5} />
          <circle r={r - 2} strokeWidth="3" strokeDasharray="1 4" />
          <circle r={r * 0.72} strokeDasharray="12 3" />
          <ellipse rx={r * 0.36} ry={r * 0.98} transform={'rotate(' + slant + ')'} />
          <circle r={r * 0.24} />
          <circle r={r * 0.14} fill="var(--church-deep)" />
          <circle r={2.3} fill="var(--church-ivory)" />
          {repeat(6, (i) => (
            <path key={i} transform={'rotate(' + (i * 60 + 15) + ')'} d={'M0-' + (r + 5) + 'v12'} />
          ))}
        </>
      )}
    </g>
  );
}

export function Lattice({ x, y, h, w = 40, mini }: { x: number; y: number; h: number; w?: number; mini: boolean }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + w / 40 + ' ' + h / 120 + ')'}>
      <path d="M-20 0-4-120H4L20 0M-14 0-2-120M14 0 2-120" fill="none" />
      {!mini &&
        repeat(6, (i) => {
          const a = 20 - (i * 8) / 3;
          const b = a - 8 / 3;
          return (
            <path
              key={i}
              transform={'translate(0 ' + -20 * i + ')'}
              className="w-fine"
              d={'M-' + a + ' 0H' + a + 'L-' + b + '-20H' + b + 'L-' + a + ' 0'}
            />
          );
        })}
    </g>
  );
}

export function Machinery({ x, y, w, n }: { x: number; y: number; w: number; n: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + w / (n * 60) + ' 1)'}>
      {repeat(n, (i) => (
        <g transform={'translate(' + i * 60 + ' 0)'} key={i}>
          <path className="w-dark" d="M0 0V-40L6-46H51L57-40V0Z" />
          <path className="w-plate" d="M7-6V-29H13L18-35H40L46-29H51V-6Z" />
          <path className="w-fine" d="M0-21H57M11-26V-9M45-26V-9M14-40H43M17-38H39M3-3H52" />
          <circle className="w-dark" cx="29" cy="-20" r="12" />
          <circle cx="29" cy="-20" r="8" className="w-gilt" strokeDasharray="2 2" strokeWidth="3" />
        </g>
      ))}
    </g>
  );
}
