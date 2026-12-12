import { animate, useIsPresent } from 'motion/react';
import { motionTokens, useMotionPreference } from '../../motion/system';
import { useId, useLayoutEffect, useRef } from 'react';
import { useLocale } from '../../site';

// Both leaves share the sewn gutter. Their outer edges curl away from it.
const leftLeaf = 'M0 0 C-38 -29 -92 -16 -166 -30 L-166 113 C-96 130 -37 111 0 143 Z';
const rightLeaf = 'M0 0 C38 -26 109 -15 164 -26 L164 117 C97 132 44 117 0 143 Z';
const bookPlane = 'matrix(1 -.09 .34 .84 234 135)';
const feather =
  'M0 -27 C-11 -36 -22 -44 -23 -60 L-17 -57 Q-34 -75 -29 -95 L-20 -86 Q-36 -110 -26 -137 L-23 -133 Q-23 -160 -4 -188 Q-6 -170 4 -151 Q20 -125 17 -103 L10 -111 Q23 -87 13 -71 L9 -78 Q14 -52 3 -41 Z';

// Broken rules follow the curvature of each leaf. Small geometric marks punctuate the groups.
const rulePatterns = ['23 4 11 3 32 5 18 3', '13 3 29 5 19 3 8 4', '30 4 17 3 10 3 24 5'];
const quillStroke =
  'M280 210 C290 212 309 202 325 189 C348 170 336 166 325 181 C312 199 329 205 348 192 C364 181 352 179 346 188 C338 201 357 198 369 191 Q377 186 381 190';

function SyntaxRows({ right = false }: { right?: boolean }) {
  const baseline = right ? 'M24 0 C64 -13 102 -3 145 -13' : 'M-146 -13 C-103 -4 -64 -12 -23 0';
  const margin = right ? 16 : -153;
  return (
    <g fill="none" stroke="#CDD2DE" strokeOpacity=".78" strokeLinecap="round">
      {[16, 23, 30, 37, 51, 58, 65, 72, 86, 93, 100].map((y, i) => (
        <g key={y} transform={`translate(0 ${y})`}>
          <path
            d={baseline}
            pathLength="120"
            strokeWidth="1.15"
            strokeDasharray={
              i === 3 || i === 7 || i === 10 ? '17 4 35 4 13 100' : rulePatterns[(i + Number(right)) % 3]
            }
          />
          {(i === 0 || i === 4 || i === 8) && (
            <path
              transform={`translate(${margin} ${right ? 1 : -14})`}
              d={i === 4 ? 'M-2 -2L2 2M-2 2L2 -2' : 'M0 -2.6L2.2 0 0 2.6 -2.2 0Z'}
              strokeWidth=".95"
            />
          )}
        </g>
      ))}
    </g>
  );
}

function BookPlate({ id, pt }: { id: string; pt: boolean }) {
  const paint = (name: string) => 'url(#' + id + name + ')';
  const nib = useRef<SVGGElement>(null);
  const stroke = useRef<SVGPathElement>(null);
  const present = useIsPresent();
  const settled = useRef(false);
  const reduced = useMotionPreference();
  useLayoutEffect(() => {
    if (!present) {
      settled.current = false;
      return;
    }
    if (reduced) settled.current = true;
    if (settled.current) return;
    const ink = stroke.current!;
    const quill = nib.current!;
    const length = ink.getTotalLength();
    const trace = (progress: number) => {
      const point = ink.getPointAtLength(progress * length);
      ink.style.strokeDashoffset = String(1 - progress);
      quill.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(30)`);
    };
    trace(0);
    const movement = animate(0, 1, { duration: motionTokens.settle * 2, ease: 'easeInOut', onUpdate: trace, onComplete: () => { settled.current = true; } });
    return () => {
      movement.stop();
      trace(1);
    };
  }, [present, reduced]);
  return (
    <svg
      className="plate-drawing"
      viewBox="0 0 530 310"
      role="img"
      aria-label={pt
        ? 'Uma pena prateada traça uma linha sobre os sinais da Sintaxe nas páginas de um livro aberto.'
        : 'A silver quill writes across the marks of Syntax on the open book.'}
    >
      <defs>
        <linearGradient id={id + 'left'}>
          <stop stopColor="#262934" />
          <stop offset=".64" stopColor="#454A59" />
          <stop offset=".92" stopColor="#2D303D" />
          <stop offset="1" stopColor="#171920" />
        </linearGradient>
        <linearGradient id={id + 'right'}>
          <stop stopColor="#22252F" />
          <stop offset=".16" stopColor="#4F5566" />
          <stop offset=".53" stopColor="#414654" />
          <stop offset="1" stopColor="#313542" />
        </linearGradient>
        <linearGradient id={id + 'plume'} x1="0" x2="1" y1=".7" y2=".2">
          <stop stopColor="#7C8294" />
          <stop offset=".42" stopColor="#CDD2DE" />
          <stop offset=".58" stopColor="var(--engraving-highlight, var(--sine-ivory))" />
          <stop offset=".85" stopColor="#F8F7F4" />
          <stop offset="1" stopColor="#BDEEF0" />
        </linearGradient>
        <radialGradient id={id + 'shadow'}>
          <stop stopOpacity=".6" />
          <stop offset="1" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id + 'barbs'}>
          <path d={feather} />
        </clipPath>
      </defs>
      <ellipse cx="273" cy="253" rx="207" ry="33" fill={paint('shadow')} />
      <g transform={bookPlane}>
        <path
          d="M-174 -29 L-174 128 Q-88 150 -11 155 Q-1 167 12 155 L173 133 L173 -27 L0 6Z"
          fill="#171920"
          stroke="#9CA3B5"
          strokeWidth="1.4"
        />
        <path d="M-170 124 Q-70 144 -8 151 Q0 160 10 152 Q89 132 169 130" fill="none" stroke="#6B7184" />
        {[11, 9, 7, 5, 3].map((offset) => (
          <g
            key={offset}
            transform={`translate(0 ${offset})`}
            fill="#282B36"
            stroke="#9EA4B4"
            strokeWidth=".7"
          >
            <path d={leftLeaf} />
            <path d={rightLeaf} />
          </g>
        ))}
        <path d="M-5 146 L-9 168 L-2 164 L3 169 L7 143Z" fill="#8D93A5" stroke="#343845" strokeWidth=".8" />
        <path d={leftLeaf} fill={paint('left')} stroke="#A9B0C2" />
        <path d={rightLeaf} fill={paint('right')} stroke="#CDD2DE" />
        <g fill="none" stroke="#AEB4C4" strokeWidth=".65">
          <path d="M-151 -14 C-108 -4 -61 -16 -19 1 M-151 -11 C-108 -1 -61 -13 -19 4 M20 1 C60 -14 105 -4 148 -15 M20 4 C60 -11 105 -1 148 -12" />
          <path d="M-150 105 C-106 116 -66 104 -21 117 M21 118 C63 103 105 115 148 102" />
        </g>
        <SyntaxRows />
        <SyntaxRows right />
      </g>
      <g className="plate-overlay">
        <path
          ref={stroke}
          d={quillStroke}
          fill="none"
          stroke="#F8F7F4"
          strokeWidth="2.5"
          strokeLinecap="round"
          pathLength="1"
          strokeDasharray="1 1"
          style={{ filter: 'drop-shadow(0 1px 1px #101115)' }}
        />
        <g ref={nib} transform="translate(381 190) rotate(30)">
          <path d={feather} fill={paint('plume')} stroke="#F8F7F4" strokeWidth=".85" />
          <g clipPath={paint('barbs')} fill="none" stroke="#444857" strokeWidth=".72" opacity=".8">
            {Array.from({ length: 49 }, (_, i) => {
              const y = -29 - i * 3.2;
              const spine = -9 * Math.sin((Math.PI * i) / 48);
              return (
                <path
                  key={i}
                  d={`M${spine} ${y} Q-25 ${y - 8} -38 ${y - 36} M${spine} ${y} Q8 ${y - 13} 24 ${y - 41}`}
                />
              );
            })}
          </g>
          <path
            d="M0 0 Q-4 -9 -2 -21 C1 -46 -20 -109 -4 -183 C-17 -99 4 -47 2 -22 Q3 -8 0 0Z"
            fill="var(--engraving-highlight, var(--sine-ivory))"
            stroke="#CDD2DE"
            strokeWidth=".55"
          />
        </g>
        <path d="M364 201l91 1h19" fill="none" stroke="#CDD2DE" strokeOpacity=".8" strokeWidth=".7" />
        <text x="480" y="207" fontFamily="Georgia,serif" fontSize="17" fontStyle="italic" fill="var(--engraving-highlight, var(--sine-ivory))">
          a
        </text>
      </g>
      <path d="M131 164l-55 -63H41" fill="none" stroke="#CDD2DE" strokeOpacity=".8" strokeWidth=".7" />
      <text x="28" y="105" fontFamily="Georgia,serif" fontSize="17" fontStyle="italic" fill="var(--engraving-highlight, var(--sine-ivory))">
        b
      </text>
    </svg>
  );
}

export function InscriptionPlate() {
  const pt = useLocale() === 'pt-br';
  const id = useId().replace(/[^a-z0-9]/gi, '');
  return (
    <figure className="inscription-plate">
      <BookPlate id={id} pt={pt} />
      <figcaption>
        <em>{pt ? 'A Arte da Redactory' : 'The Art of Redactory'}</em>
      </figcaption>
      <div className="plate-key">
        <span>
          <i>a</i>
          Redactory
        </span>
        <span>
          <i>b</i>
          {pt ? 'Sintaxe da Página' : 'Syntax of the Page'}
        </span>
      </div>
    </figure>
  );
}
