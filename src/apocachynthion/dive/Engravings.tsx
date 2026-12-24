import { useId, type Ref } from 'react';

export function Diver({ figure }: { figure: Ref<SVGSVGElement> }) {
  const id = useId();
  return (
    <svg ref={figure} className="folio-diver" viewBox="0 0 146 300" aria-hidden="true">
      <defs>
        <linearGradient id={id + 'brass'} x2=".8" y2=".22">
          <stop stopColor="#fff9db" />
          <stop offset=".33" stopColor="#ffe7ae" />
          <stop offset=".68" stopColor="#9b744b" />
          <stop offset="1" stopColor="#ffeec6" />
        </linearGradient>
        <linearGradient id={id + 'cloth'}>
          <stop stopColor="#fae4b9" />
          <stop offset=".2" stopColor="#7796a7" />
          <stop offset=".55" stopColor="#17334d" />
          <stop offset=".84" stopColor="#0b203b" />
          <stop offset="1" stopColor="#eac084" />
        </linearGradient>
        <pattern
          id={id + 'stitch'}
          patternUnits="userSpaceOnUse"
          width="3"
          height="4"
          patternTransform="rotate(-26)"
        >
          <path d="M0 0H3" stroke="#081d3a" strokeWidth="1.7" />
        </pattern>
      </defs>
      <g transform="rotate(6 73 154)" stroke="#f9dfaf" strokeWidth="1.05" strokeLinejoin="round">
        <path
          fill={'url(#' + id + 'brass)'}
          d="M55 39 Q54 31 51 27 C47 22 45 8 47 4 Q51 1 54 10 L60 23 Q66 25 62 36 L63 46 Z M92 61 L101 47 Q102 43 104 40 C111 35 123 23 124 29 Q122 37 114 47 L107 63 100 70 Z"
        />
        <path
          fill={'url(#' + id + 'cloth)'}
          d="M64 146 C52 137 57 117 56 105 Q49 88 53 81 C53 63 45 57 53 32 L64 33 Q66 46 70 53 C77 68 68 78 72 87 L79 105 83 85 Q84 75 95 55 L107 61 Q105 70 101 79 C100 88 94 94 95 105 L96 121 Q101 145 90 155Z"
        />
        <path fill="#081f3c" d="M81 146 Q77 127 79 104 M57 83 68 88 58 88M86 97 94 93 88 101M51 44 64 39 51 40" />
        <path
          fill={'url(#' + id + 'stitch)'}
          stroke="none"
          d="M54 33 Q63 82 72 135 L58 128 56 91Z M102 60 81 130 95 114 94 90Z"
        />
        <path
          fill={'url(#' + id + 'brass)'}
          d="M56 187 Q51 196 47 210 C44 220 38 219 34 230 L22 252 Q17 258 12 269 L15 267 10 278 19 271 25 262 26 253 C35 242 43 238 48 230 C52 220 63 220 68 203Z M94 190 Q101 203 106 208 C113 214 113 221 118 227 L129 243 Q134 248 138 254 L136 254 144 264 Q137 263 131 256 L124 247 Q108 237 104 228 L90 217 83 203Z"
        />
        <path
          fill={'url(#' + id + 'cloth)'}
          d="M57 126 Q73 135 96 127 L95 143 Q91 156 95 172 C97 181 110 189 108 199 L103 211 Q90 213 83 207 L79 213 65 211 60 214 Q45 211 44 202 Q46 189 56 178 C63 162 58 153 55 143Z"
        />
        <path
          fill={'url(#' + id + 'stitch)'}
          stroke="none"
          d="M58 141 Q79 177 104 196 L102 207 Q79 216 60 203 L48 198 61 178Z"
        />
        <path
          fill="none"
          d="M57 131 Q82 140 96 129M60 144 73 158 61 153M91 144 86 158 M60 177 Q70 190 68 204M89 174 82 191 81 203M47 199 62 208M91 206 106 201M45 224 25 249M111 223 121 240"
        />
        <path
          fill={'url(#' + id + 'brass)'}
          d="M65 204 L62 212 Q57 211 60 219 L62 221 Q65 237 76 236 Q87 235 88 219 Q93 212 87 212 L84 204Z"
        />
        <path
          fill="#10263f"
          d="M61 213 Q61 205 69 204 C83 200 89 207 88 216 Q95 226 88 231 L84 240 82 235 78 241 73 236 71 240 Q69 235 64 232 L62 228 60 232 58 222Z"
        />
        <path strokeWidth=".7" fill="none" d="M62 216Q64 232 70 232 M68 212Q67 221 73 230 M83 212Q88 220 80 234" />
        <path
          fill="#a53946"
          strokeWidth=".7"
          d="M56 136 Q77 143 96 133 L95 140 Q79 148 56 142 Q37 143 36 120 T14 94 Q27 87 29 74 Q30 89 23 93 C52 102 25 136 56 136Z"
        />
      </g>
    </svg>
  );
}

const hammerHead =
  'M-30 0L-35 -7V-21L-28 -27H-20Q-13 -38 -21 -50L-32 -57V-112L-25 -128Q-19 -158 32 -185L53 -188Q17 -150 28 -118L35 -111V-56L22 -50Q15 -39 21 -27H29L35 -21V-7L30 0Z';
const hammerGrip =
  'M22 -110L75 -107Q132 -101 187 -105L273 -111Q300 -113 312 -119L321 -111V-69L312 -59Q294 -62 258 -64L143 -70L28 -65Z';

export function HammerOutline({ steady }: { steady: boolean }) {
  return (
    <g fill={steady ? '#86dce627' : 'none'} stroke="#c2e5ed" strokeWidth="2" strokeLinejoin="round">
      <path pathLength="1" d={hammerGrip} />
      <path pathLength="1" d={hammerHead} />
      {steady && (
        <g fill="none" strokeWidth="1.3">
          <path d="M-32 -112L-16 -123H19L33 -112M-32 -57H25M-35 -21H35M-35 -7H35M-25 -128L24 -134L53 -188" />
          <path d="M35 -105Q159 -92 312 -110V-68Q170 -81 35 -73M77 -101L83 -73M267 -105L273 -70" />
          <path d="M0 -112 18 -90 0 -68 -18 -90Z M0 -104 11 -90 0 -76 -11 -90Z" stroke="#f5e9d0" />
          <path
            d="M-28 -62L26 -115M-28 -81L11 -120M55 -75L77 -99M80 -74L101 -98M105 -75L127 -98M130 -75L152 -98M155 -75L177 -98M180 -75L202 -98M205 -75L227 -98M230 -75L252 -98"
            opacity=".44"
          />
        </g>
      )}
    </g>
  );
}

export function Hammer({ live = false, headOnly = false }: { live?: boolean; headOnly?: boolean }) {
  const id = useId(),
    ink = live ? '#c8f4ff' : '#242a3b',
    shine = live ? '#f7ecbf' : '#f8f7f4';
  return (
    <>
      <defs>
        <linearGradient id={id + 'h'}>
          <stop stopColor={ink} />
          <stop offset=".17" stopColor={live ? '#57b8eb' : '#658099'} />
          <stop offset=".27" stopColor={shine} />
          <stop offset=".56" stopColor={live ? '#3565a0' : '#a1b2b1'} />
          <stop offset=".78" stopColor="#193a60" />
          <stop offset=".98" stopColor={ink} />
        </linearGradient>
        <linearGradient id={id + 'g'} x2=".08" y2="1">
          <stop stopColor="#153960" />
          <stop offset=".25" stopColor={live ? '#bdeef0' : '#f2e9d5'} />
          <stop offset=".48" stopColor={live ? '#506ead' : '#a1b5bd'} />
          <stop offset="1" stopColor="#142d4b" />
        </linearGradient>
        <clipPath id={id + 'a'}>
          <path d={hammerHead} />
        </clipPath>
        <clipPath id={id + 'b'}>
          <path d={hammerGrip} />
        </clipPath>
      </defs>
      <g stroke={ink} strokeWidth="1.4" strokeLinejoin="round">
        <g opacity={headOnly ? 0.12 : 1}>
          <path d={hammerGrip} fill={'url(#' + id + 'g)'} />
          <g clipPath={'url(#' + id + 'b)'}>
            <g fill="none" strokeWidth=".65" opacity=".56">
              {Array.from({ length: 30 }, (_, i) => (
                <path key={i} d={'M47 ' + (-70 - i * 1.22) + 'q108 ' + Math.sin(i * 0.4) * 7 + ' 265 -4'} />
              ))}
            </g>
            <path
              d="M61 -111 67 -64H78L73 -114M270 -119L274 -59H283L279 -119M296 -119L300 -58H311L308 -120"
              fill={'url(#' + id + 'h)'}
            />
            <path d="M81 -99Q147 -89 268 -101M78 -77L272 -74" fill="none" stroke={shine} />
            {live && (
              <path
                d="M55 -100 86 -71 177 -102 212 -69 308 -115 311 -61 267 -107 180 -67 153 -97 90 -103Z"
                stroke="#d6eeff"
                fill="#a0ddfc60"
              />
            )}
          </g>
        </g>
        <path d={hammerHead} fill={'url(#' + id + 'h)'} />
        <g clipPath={'url(#' + id + 'a)'}>
          <g opacity=".68" strokeWidth=".85">
            {Array.from({ length: 71 }, (_, i) => (
              <path key={i} d={'M-40 ' + -i * 2.7 + 'l90 -25'} />
            ))}
          </g>
          <path d="M-31 -113 -21 -125 18 -124 33 -112 24 -64 16 -58 -18 -58 -31 -66Z" fill={'url(#' + id + 'h)'} />
          <path
            d="M-30 -110 -20 -116 14 -117 24 -109 23 -69 15 -62 -22 -62 -30 -69Z"
            fill="none"
            stroke={shine}
            strokeWidth="1"
          />
          <path
            d="M-34 -26H34M-36 -19H36M-36 -6H36M-32 -50H32M-32 -58H32M-24 -126 Q-16 -148 46 -184"
            stroke={shine}
          />
          <path
            d="M0 -110 16 -89 0 -68 -16 -89Z M0 -100 9 -89 0 -78 -9 -89Z"
            stroke={shine}
            fill="#193654"
            fillRule="evenodd"
          />
          {live && (
            <path
              d="M-33 -4 23 -50 -31 -65 22 -119 -16 -134 50 -186 28 -103 -25 -116 30 -60 -22 -49 26 -3Z"
              fill="#b7dfff42"
              stroke="#fff4c9"
            />
          )}
        </g>
      </g>
    </>
  );
}
