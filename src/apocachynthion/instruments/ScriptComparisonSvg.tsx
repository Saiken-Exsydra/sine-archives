import { useLocale } from '../../site';
import { useId } from 'react';
import { useMotionPreference } from '../../motion/system';
import type { ScriptModeId } from './instruments-data';

export function ScriptComparisonSvg({
  mode,
  gateOpen,
}: {
  mode: ScriptModeId;
  gateOpen: boolean;
}) {
  const uid = useId();
  const pt = useLocale() === 'pt-br';
  const reduced = useMotionPreference();
  const isPrescriptive = mode === 'prescriptive';

  return (
    <div className="ins-script-diagram" data-script-mode={mode} data-gate-open={gateOpen}>
      <svg
        viewBox="0 0 420 132"
        className="ins-script-svg"
        role="img"
        aria-labelledby={`${uid}-title ${uid}-desc`}
      >
        <title id={`${uid}-title`}>
          {isPrescriptive
            ? (pt ? 'Rota de Script prescritivo com Opening Gate em lilás opalino' : 'Prescriptive Script route with Opaline Lilac Opening Gate')
            : (pt ? 'Rota de Script aberto moldada pela Anchor do Redactor' : 'Broad Script route shaped by practitioner Anchor')}
        </title>
        <desc id={`${uid}-desc`}>
          {isPrescriptive
            ? (pt ? 'Rota precisa. O Opening Gate confere se a autorização corresponde à inscrição.'
              : 'A precise route with an Opening Gate that checks whether the authorization matches the inscription.')
            : (pt ? 'O contorno tracejado mostra a parte da rota em que a Anchor determina a textura do material e a forma final.'
              : 'Flexible dashed routing envelope allowing the practitioner Anchor to supply material texture and local form.')}
        </desc>

        <defs>
          <pattern id={`${uid}-grid`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeOpacity="0.06" strokeWidth="0.7" />
          </pattern>
        </defs>

        {/* Subtle technical datum grid */}
        <rect x="6" y="8" width="408" height="116" fill={`url(#${uid}-grid)`} className="ins-datum-grid" />
        <line x1="16" y1="66" x2="404" y2="66" className="ins-datum-axis" />

        {/* Input node: Practitioner Anchor */}
        <g transform="translate(36, 66)">
          <circle r="13" className="ins-route-halo" />
          <circle r="4" className="ins-route-node" />
          <text y="28" textAnchor="middle" className="ins-svg-micro">ANCHOR</text>
        </g>

        {/* Output node: Manifestation on the Page */}
        <g transform="translate(384, 66)">
          <rect x="-11" y="-11" width="22" height="22" className="ins-route-target" />
          <circle r="3.2" className="ins-route-node" />
          <text y="28" textAnchor="middle" className="ins-svg-micro">{pt ? 'PÁGINA' : 'PAGE'}</text>
        </g>

        {/* Broad Route Layer */}
        <g className="ins-route-layer" data-visible={!isPrescriptive}>
          {/* Loose tolerance envelope */}
          <path
            d="M 52 66 C 118 22, 198 20, 270 36 C 318 46, 344 50, 368 66 C 344 82, 318 86, 270 96 C 198 112, 118 110, 52 66 Z"
            className="ins-broad-envelope"
          />
          {/* Organic dashed primary vector */}
          <path
            d="M 52 66 C 110 38, 174 90, 238 56 C 292 28, 330 62, 368 66"
            className="ins-broad-path"
          />
          {/* Secondary Anchor harmonic */}
          <path
            d="M 52 66 C 122 86, 188 38, 256 76 C 304 94, 338 72, 368 66"
            className="ins-broad-secondary"
          />
          {/* Anchor fill nodes */}
          <circle cx="146" cy="60" r="3" className="ins-route-dot" />
          <circle cx="238" cy="56" r="3" className="ins-route-dot" />
          <circle cx="308" cy="51" r="2.6" className="ins-route-dot" />
          <text x="210" y="22" textAnchor="middle" className="ins-svg-micro ins-svg-micro--aqua">
            {pt ? 'MATERIAL EM ABERTO' : 'MATERIAL LEFT OPEN'}
          </text>
        </g>

        {/* Prescriptive Route Layer + Opaline Lilac Opening Gate */}
        <g className="ins-route-layer" data-visible={isPrescriptive}>
          {/* Strict upper/lower tolerance rails */}
          <line x1="68" y1="48" x2="352" y2="48" className="ins-presc-rail" />
          <line x1="68" y1="84" x2="352" y2="84" className="ins-presc-rail" />

          {/* Dimension brackets */}
          <path d="M 96 42 L 96 48 M 96 84 L 96 90 M 324 42 L 324 48 M 324 84 L 324 90" className="ins-presc-tick" />

          {/* Locked geometric route segments */}
          <polyline
            points="52,66 116,66 130,54 180,54 192,66"
            className="ins-presc-path"
          />
          <polyline
            points="228,66 266,66 278,78 326,78 340,66 368,66"
            className="ins-presc-path"
            data-authenticated={gateOpen}
          />

          {/* Opaline Lilac Opening Gate (Script authorization) */}
          <g className="ins-opening-gate" transform="translate(210, 66)" data-open={gateOpen} data-reduced={reduced}>
            <line x1="0" y1="-34" x2="0" y2="-16" className="ins-gate-stem" />
            <line x1="0" y1="16" x2="0" y2="34" className="ins-gate-stem" />
            {/* Outer rotated seal frame */}
            <polygon points="0,-20 20,0 0,20 -20,0" className="ins-gate-outer" />
            {/* Inner sliding shutters that part when authenticated */}
            <path d="M -11 -7 L -3 0 L -11 7" className="ins-gate-leaf ins-gate-leaf--left" />
            <path d="M 11 -7 L 3 0 L 11 7" className="ins-gate-leaf ins-gate-leaf--right" />
            <circle r="3" className="ins-gate-core" />
          </g>

          <text x="210" y="22" textAnchor="middle" className="ins-svg-micro ins-svg-micro--lilac">
            {gateOpen ? (pt ? 'OPENING GATE · CONFERE' : 'OPENING GATE · MATCH')
              : (pt ? 'OPENING GATE · DIVERGÊNCIA' : 'OPENING GATE · MISMATCH')}
          </text>
        </g>
      </svg>
    </div>
  );
}
