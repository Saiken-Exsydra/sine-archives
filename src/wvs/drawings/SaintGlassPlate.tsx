import { repeat } from './Shipwright';

// Two different wards share the same shaft. The teeth face the witness station.
export function KeyDrawing({ second = false }: { second?: boolean }) {
  return (
    <svg
      className="w-key-drawing"
      viewBox="-44 -40 210 80"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    >
      <path d="M-42 0H-31M29 0H161" strokeDasharray="1 3" />
      <path d="M25-5H134L143 0 134 5H25Z" fill="var(--church-deep)" />
      <path d="M33 0H134M40-7H47V7H40ZM51-6H55V6H51ZM91-6H95V6H91Z" />
      <path
        className="w-key-bit"
        d={second ? 'M100 5V18H109V12H115V22H122V14H131V5Z' : 'M100 5V13H106V21H114V10H121V19H131V5Z'}
      />
      <path d="M102 9H104M124 9H128M137-4V4" />
      <g className="w-key-bow">
        <circle r="34" strokeWidth=".9" strokeDasharray="14 4 2 4" />
        <circle r="30" strokeWidth="3.5" strokeDasharray="1 3" />
        {second ? (
          <>
            <path d="M0-35 11-23 23-19 30 0 23 19 11 23 0 35-11 23-23 19-30 0-23-19-11-23Z" />
            <path d="M0-26 20 0 0 26-20 0ZM0-19 13 0 0 19-13 0Z" />
            <circle r="9" />
          </>
        ) : (
          <>
            <circle r="26" />
            <circle r="20" />
            {repeat(6, (i) => (
              <path key={i} transform={'rotate(' + i * 60 + ')'} d="M-5-19 0-26 5-19 0-12Z" />
            ))}
            <circle r="12" />
          </>
        )}
        <circle r="4.5" className="w-key-bit" />
      </g>
      <path d="M148-4 153 0 148 4" />
    </svg>
  );
}

export function WitnessDrawing() {
  return (
    <svg className="w-witness-drawing" viewBox="-54 -54 108 108" fill="none" stroke="currentColor" aria-hidden="true">
      <circle r="49" strokeDasharray="21 5 1 4" />
      <circle r="45" strokeWidth="4" strokeDasharray="1 4" />
      <path d="M-51 0H-30M30 0H51M-33-25Q0-58 33-25M-33 25Q0 58 33 25" />
      <path d="M0-39 32 0 0 39-32 0Z" fill="var(--w-gunmetal)" strokeWidth="1.7" />
      <path d="M0-39-13 0 0 39 13 0ZM-32 0-7-15H7L32 0 7 15H-7ZM-13 0H13" />
      <path d="M0-11 7 0 0 11-7 0Z" className="w-key-bit" />
      <path d="M-42-4-37 0-42 4M39-4 44 0 39 4" />
    </svg>
  );
}

export function ApertureDrawing() {
  return (
    <svg viewBox="-76 -45 152 90" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle r="42" strokeDasharray="2 5" />
      <path d="M-73 0H-53M53 0H73M-59-5-53 0-59 5M59-5 53 0 59 5" />
      {[-1, 1].map((dir) => (
        <g key={dir} transform={'scale(' + dir + ' 1)'}>
          <g className="w-bearing">
            <circle cx="-19" r="27" />
            <circle cx="-19" r="22" strokeDasharray="44 5 2 5" />
            <ellipse cx="-19" rx="10" ry="27" />
            <path d="M-18-34A34 34 0 0 0-18 34M-24-37-18-34-24-31" />
            <circle cx="-19" r="4" className="w-key-bit" />
          </g>
        </g>
      ))}
      <path d="M0-21Q15 0 0 21Q-15 0 0-21Z" fill="var(--w-gold-wash)" />
    </svg>
  );
}

export function InterfaceDrawing() {
  return (
    <svg viewBox="-76 -45 152 90" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      {[-1, 1].map((dir) => (
        <g key={dir} transform={'scale(' + dir + ' 1)'}>
          <path d="M0-39-20-14V15L0 39M0-39-8-12V10L0 39M0-22-20-14-8 10-20 15M-20-14-8-12 0 0-20 15" />
          <path d="M-69-19H-51L-37-33H-15M-69 19H-51L-37 33H-15" strokeDasharray="4 3" />
          <path className="w-signal" d="M-73 0H-62L-55-9-47 10-39-18-31 19-25 0H0" />
          <circle cx="-14" cy="-33" r="3" className="w-key-bit" />
          <circle cx="-14" cy="33" r="3" className="w-key-bit" />
        </g>
      ))}
    </svg>
  );
}

// Only the thread paths stretch. All engravings and labels retain their proportions.
const circuits = [
  ['M183 76 H213 L272 168 300 180', 'M90 116 V121 L151 151 H180'],
  ['M183 256 H224 L272 192 300 180', 'M270 116 V121 L209 151 H180'],
  ['M300 180 H351 L375 156 H497', 'M180 151 V253'],
  ['M528 180 H600', 'M180 253 V300'],
  ['M600 180 H664 L731 60 H788', 'M180 300 V417 H85 L60 439 V450'],
  ['M600 180 H788', 'M180 300 V450'],
  ['M600 180 H664 L731 300 H788', 'M180 300 V417 H275 L300 439 V450'],
];

export function Threads({ step, mobile = false }: { step: number; mobile?: boolean }) {
  return (
    <svg
      className={mobile ? 'w-threads w-threads-mobile' : 'w-threads w-threads-wide'}
      viewBox={mobile ? '0 0 360 529' : '0 0 1000 360'}
      preserveAspectRatio="none"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
    >
      {circuits.map(([wide, narrow], index) => (
        <g key={wide} data-lit={index < step} className={index === 2 ? 'w-external' : undefined}>
          <path d={mobile ? narrow : wide} />
          <path d={mobile ? narrow : wide} className="w-trace" pathLength="1" />
        </g>
      ))}
    </svg>
  );
}
