import { useLocale } from '../../site';
import { useId } from 'react';
import {
  instruments,
  type FormFactorId,
  type InstrumentLayerId,
} from './instruments-data';

interface PointWireframeProps {
  activeLayer: InstrumentLayerId;
  onSelectLayer: (layer: InstrumentLayerId) => void;
  formFactor: FormFactorId;
  exploded: boolean;
  leafEjected: boolean;
  purityAlertOpen: boolean;
  openingGateActive: boolean;
}

export function PointWireframe({
  activeLayer,
  onSelectLayer,
  formFactor,
  exploded,
  leafEjected,
  purityAlertOpen,
  openingGateActive,
}: PointWireframeProps) {
  const uid = useId();
  const locale = useLocale();
  const pt = locale === 'pt-br';
  const { instrumentLayers } = instruments[locale];
  const hatchId = `${uid}-hatch`;
  const crystalHatchId = `${uid}-crystal-hatch`;

  const casingY = exploded ? -28 : 0;
  const leafBayY = exploded ? 18 : 0;
  const registerY = exploded ? 38 : 0;
  const leafSlideX = leafEjected ? -62 : 0;

  // Per-form-factor casing leader attachment point so leader lines never float detached
  const casingAttach =
    formFactor === 'pin'
      ? { x: 252, y: 116 + casingY }
      : formFactor === 'lapel-ring'
        ? { x: 244, y: 145 + casingY }
        : { x: 266, y: 146 + casingY };

  // Dynamic hotspot coordinates synced cleanly to SVG leader endpoints
  const hotspotCoords: Record<InstrumentLayerId, { xPct: number; yPct: number; align: 'left' | 'right' }> = {
    casing: {
      xPct: 78,
      yPct: (casingAttach.y / 560) * 100,
      align: 'right',
    },
    core: {
      xPct: 19,
      yPct: (250 / 560) * 100,
      align: 'left',
    },
    leaf: {
      xPct: 79,
      yPct: ((347 + leafBayY) / 560) * 100,
      align: 'right',
    },
    register: {
      xPct: 20,
      yPct: ((406 + registerY) / 560) * 100,
      align: 'left',
    },
  };

  return (
    <div
      className="ins-stage"
      data-form-factor={formFactor}
      data-exploded={exploded}
      data-active-layer={activeLayer}
      data-purity-alert={purityAlertOpen}
      data-gate-active={openingGateActive}
    >
      {/* Top-left / top-right calibration micro-readout */}
      <div className="ins-stage-telemetry" aria-hidden="true">
        <span>{pt ? 'FIG. 01 // CORTE' : 'FIG. 01 // SECTION'}</span>
        <span>
          {formFactor === 'pin' ? (pt ? 'ALFINETE DA ACADEMIA' : 'ACADEMY PIN') : formFactor === 'lapel-ring' ? (pt ? 'LAPELA / ANEL' : 'LAPEL / RING') : (pt ? 'IMPLANTE SUBCUTÂNEO' : 'SUBDERMAL IMPLANT')}
          {exploded ? (pt ? ' · DESMONTADO' : ' · EXPLODED') : (pt ? ' · MONTADO' : ' · ASSEMBLED')}
        </span>
      </div>

      <div className="ins-svg-frame">
        <svg
          viewBox="0 0 460 560"
          className="ins-pin-svg"
          role="img"
          aria-labelledby={`${uid}-svg-title ${uid}-svg-desc`}
        >
          <title id={`${uid}-svg-title`}>
            {pt
              ? 'Partes de um Point da Academia'
              : 'Parts of an Academy Point'}
          </title>
          <desc id={`${uid}-svg-desc`}>
            {pt
              ? 'Desenho técnico em corte do Point, com carcaça intercambiável, núcleo fixo de BrightCrystal, encaixe de um centímetro para a Folha e anel do registro protegido.'
              : 'Technical wireframe cross-section of a Redactory Point showing its interchangeable outer casing, locked BrightCrystal routing lattice core, 1 centimeter Leaf Bay, and Protected Register collar.'}
          </desc>

          <defs>
            <pattern id={hatchId} width="7" height="7" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" strokeWidth="0.65" strokeOpacity="0.22" />
            </pattern>
            <pattern id={crystalHatchId} width="6" height="6" patternTransform="rotate(-35)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.32" />
            </pattern>
          </defs>

          {/* Calibrated vertical drafting scale on left margin */}
          <g className="ins-draft-scale" aria-hidden="true">
            <line x1="28" y1="54" x2="28" y2="506" className="ins-scale-line" />
            {[54, 110, 166, 222, 250, 278, 334, 390, 446, 506].map((y, idx) => (
              <g key={y}>
                <line x1={y === 250 ? 20 : 24} y1={y} x2="28" y2={y} className="ins-scale-tick" />
                {idx % 3 === 0 && (
                  <text x="18" y={y + 3} textAnchor="end" className="ins-scale-num">
                    {String(Math.round(((y - 54) / 452) * 142)).padStart(3, '0')}
                  </text>
                )}
              </g>
            ))}
            {/* Center axial datum line */}
            <line x1="230" y1="30" x2="230" y2="532" className="ins-centerline" />
            {/* Horizontal core datum */}
            <line x1="70" y1="250" x2="390" y2="250" className="ins-core-datum" />
          </g>

          {/* Concentric sonar / resonance rings anchored to the locked Core at (230, 250) */}
          <g className="ins-resonance-rings" aria-hidden="true">
            <circle cx="230" cy="250" r="64" className="ins-ring ins-ring--inner" />
            <circle cx="230" cy="250" r="108" className="ins-ring ins-ring--mid" />
            <circle cx="230" cy="250" r="154" className="ins-ring ins-ring--outer" />
            {/* Cardinal alignment ticks on mid ring */}
            <path d="M 230 136 V 146 M 230 354 V 364 M 116 250 H 126 M 334 250 H 344" className="ins-ring-ticks" />
          </g>

          {/* Exploded-view vertical alignment rails */}
          <g className="ins-exploded-rails" opacity={exploded ? 0.65 : 0} aria-hidden="true">
            <line x1="196" y1="158" x2="196" y2="452" className="ins-explode-rail" />
            <line x1="264" y1="158" x2="264" y2="452" className="ins-explode-rail" />
          </g>

          {/* ====================================================================
              LAYER 1: OUTER CASING (Morphs cleanly between Pin / Lapel-Ring / Implant)
             ==================================================================== */}
          <g
            className="ins-part ins-part--casing"
            data-selected={activeLayer === 'casing'}
            style={{ transform: `translateY(${casingY}px)` }}
            onClick={() => onSelectLayer('casing')}
          >
            {/* 1A: ACADEMY PIN (DEFAULT) */}
            <g className="ins-chassis" data-active={formFactor === 'pin'}>
              {/* Upper finial & precision crown */}
              <polygon
                points="230,54 242,76 242,102 252,114 252,188 208,188 208,114 218,102 218,76"
                fill={`url(#${hatchId})`}
                className="ins-wire-primary"
              />
              <line x1="218" y1="76" x2="242" y2="76" className="ins-wire-secondary" />
              <line x1="218" y1="102" x2="242" y2="102" className="ins-wire-secondary" />
              <line x1="208" y1="126" x2="252" y2="126" className="ins-wire-secondary" />
              <line x1="208" y1="176" x2="252" y2="176" className="ins-wire-secondary" />
              {/* Crown registration diamond */}
              <polygon points="230,136 239,150 230,164 221,150" className="ins-wire-detail" />
              {/* Open core cutaway struts flanking the locked BrightCrystal core */}
              <path d="M 208 188 L 198 202 L 198 298 L 208 312" className="ins-wire-primary" />
              <path d="M 252 188 L 262 202 L 262 298 L 252 312" className="ins-wire-primary" />
              <line x1="198" y1="226" x2="205" y2="226" className="ins-wire-tick" />
              <line x1="255" y1="226" x2="262" y2="226" className="ins-wire-tick" />
              <line x1="198" y1="274" x2="205" y2="274" className="ins-wire-tick" />
              <line x1="255" y1="274" x2="262" y2="274" className="ins-wire-tick" />
              {/* Dimensional width callout */}
              <line x1="208" y1="114" x2="208" y2="96" className="ins-dim-line" />
              <line x1="252" y1="114" x2="252" y2="96" className="ins-dim-line" />
            </g>

            {/* 1B: LAPEL / SIGNET RING MOUNT */}
            <g className="ins-chassis" data-active={formFactor === 'lapel-ring'}>
              {/* Circular/octagonal signet bezel framing the exact same core */}
              <circle cx="230" cy="250" r="88" className="ins-wire-secondary" strokeDasharray="4 4" />
              <polygon
                points="230,152 298,182 326,250 298,318 230,348 162,318 134,250 162,182"
                fill={`url(#${hatchId})`}
                className="ins-wire-primary"
              />
              <polygon
                points="230,174 282,196 304,250 282,304 230,326 178,304 156,250 178,196"
                className="ins-wire-detail"
              />
              {/* Ring band isometric side profile arcs */}
              <path d="M 134 232 C 94 232, 92 268, 134 268" className="ins-wire-primary" />
              <path d="M 326 232 C 366 232, 368 268, 326 268" className="ins-wire-primary" />
              <path d="M 140 242 C 110 242, 110 258, 140 258" className="ins-wire-secondary" />
              <path d="M 320 242 C 350 242, 350 258, 320 258" className="ins-wire-secondary" />
              {/* Top bezel clasp */}
              <rect x="216" y="138" width="28" height="14" className="ins-wire-primary" />
              <line x1="230" y1="138" x2="230" y2="152" className="ins-wire-secondary" />
            </g>

            {/* 1C: SUBDERMAL / OPERATIONAL IMPLANT CRADLE */}
            <g className="ins-chassis" data-active={formFactor === 'implant'}>
              {/* Low-profile chamfered surgical cradle */}
              <polygon
                points="204,132 256,132 276,154 276,346 256,368 204,368 184,346 184,154"
                fill={`url(#${hatchId})`}
                className="ins-wire-primary"
              />
              <polygon
                points="210,144 250,144 264,160 264,340 250,356 210,356 196,340 196,160"
                className="ins-wire-secondary"
              />
              {/* Four biocompatible suture anchoring eyelets */}
              {[
                [184, 176],
                [276, 176],
                [184, 324],
                [276, 324],
              ].map(([ex, ey], i) => (
                <g key={i} transform={`translate(${ex}, ${ey})`}>
                  <rect x="-10" y="-6" width="20" height="12" className="ins-wire-primary" />
                  <circle r="2.2" className="ins-wire-detail" />
                </g>
              ))}
              {/* Sealed dorsal calibration bars */}
              <line x1="208" y1="168" x2="252" y2="168" className="ins-wire-detail" />
              <line x1="208" y1="176" x2="252" y2="176" className="ins-wire-detail" />
              {/* Epidermal horizon line */}
              <line x1="120" y1="132" x2="188" y2="132" className="ins-dim-line" strokeDasharray="3 4" />
              <line x1="272" y1="132" x2="340" y2="132" className="ins-dim-line" strokeDasharray="3 4" />
            </g>
          </g>

          {/* ====================================================================
              LAYER 2: BRIGHTCRYSTAL ROUTING LATTICE CORE (FIXED AT 230, 250)
             ==================================================================== */}
          <g
            className="ins-part ins-part--core"
            data-selected={activeLayer === 'core'}
            onClick={() => onSelectLayer('core')}
          >
            {/* Core alignment brackets (shows Core stays locked across form factors) */}
            <path d="M 192 198 H 184 V 210 M 268 198 H 276 V 210 M 192 302 H 184 V 290 M 268 302 H 276 V 290" className="ins-core-lock" />

            {/* Faceted BrightCrystal prism */}
            <polygon
              points="230,192 252,216 252,284 230,308 208,284 208,216"
              fill={`url(#${crystalHatchId})`}
              className="ins-crystal-outer"
            />
            {/* Inner crystallographic lattice facets */}
            <polygon points="230,206 244,224 244,276 230,294 216,276 216,224" className="ins-crystal-inner" />
            <line x1="230" y1="192" x2="230" y2="308" className="ins-crystal-axis" />
            <line x1="208" y1="216" x2="252" y2="284" className="ins-crystal-lattice" />
            <line x1="252" y1="216" x2="208" y2="284" className="ins-crystal-lattice" />
            <line x1="208" y1="250" x2="252" y2="250" className="ins-crystal-lattice" />

            {/* Central focal resonance point */}
            <circle cx="230" cy="250" r="10" className="ins-crystal-halo" />
            <circle cx="230" cy="250" r="3.4" className="ins-crystal-node" />

            {/* Purity Ceiling Alert Ring (Alert Crimson when expanded) */}
            <g className="ins-purity-overlay" data-visible={purityAlertOpen} aria-hidden="true">
              <polygon
                points="230,183 261,213 261,287 230,317 199,287 199,213"
                className="ins-purity-boundary"
              />
              <line x1="261" y1="250" x2="290" y2="250" className="ins-purity-tick" />
              <rect x="290" y="240" width="96" height="20" className="ins-purity-badge-bg" />
              <text x="338" y="253" textAnchor="middle" className="ins-purity-label">
                {pt ? 'FOLHA ≤ 98,0%' : 'LEAF ≤ 98.0%'}
              </text>
            </g>

            {/* Opaline Lilac Opening Gate halo between Core and Leaf Bay */}
            <g className="ins-core-gate-halo" data-visible={openingGateActive} aria-hidden="true">
              <polygon points="230,304 242,316 230,328 218,316" className="ins-lilac-gate" />
              <line x1="208" y1="316" x2="218" y2="316" className="ins-lilac-gate-line" />
              <line x1="242" y1="316" x2="252" y2="316" className="ins-lilac-gate-line" />
            </g>
          </g>

          {/* ====================================================================
              LAYER 3: LEAF BAY COLLAR & SLIDE-OUT ~1 CM LEAF CHIP
             ==================================================================== */}
          <g
            className="ins-part ins-part--leaf"
            data-selected={activeLayer === 'leaf'}
            style={{ transform: `translateY(${leafBayY}px)` }}
            onClick={() => onSelectLayer('leaf')}
          >
            {/* Collar housing */}
            <rect x="206" y="324" width="48" height="46" className="ins-wire-primary" />
            <line x1="206" y1="334" x2="254" y2="334" className="ins-wire-secondary" />
            <line x1="206" y1="360" x2="254" y2="360" className="ins-wire-secondary" />
            {/* Bay recess slot */}
            <rect x="213" y="339" width="34" height="16" className="ins-bay-slot" />

            {/* Ejection guide track (slides cleanly to the left open pocket) */}
            <line
              x1="154"
              y1="347"
              x2="213"
              y2="347"
              className="ins-eject-track"
              opacity={leafEjected ? 0.72 : 0}
            />

            {/* Miniature wireframe Leaf (~1 cm BrightCrystal chip) */}
            <g
              className="ins-leaf-chip"
              data-ejected={leafEjected}
              style={{ transform: `translateX(${leafSlideX}px)` }}
            >
              {/* Chamfered chip wafer */}
              <polygon
                points="218,340 244,340 244,354 214,354 214,344"
                className="ins-leaf-wafer"
              />
              {/* Inscribed Script micro-route on the chip */}
              <polyline points="218,347 224,347 227,344 233,344 236,347 240,347" className="ins-leaf-trace" />
              <circle cx="218" cy="347" r="1.4" className="ins-leaf-pin" />
              <circle cx="240" cy="347" r="1.4" className="ins-leaf-pin" />

              {/* ~1 cm callout dimension bracket when slid out */}
              <g className="ins-leaf-dim" opacity={leafEjected ? 1 : 0}>
                <line x1="214" y1="362" x2="244" y2="362" className="ins-dim-line-aqua" />
                <line x1="214" y1="358" x2="214" y2="365" className="ins-dim-line-aqua" />
                <line x1="244" y1="358" x2="244" y2="365" className="ins-dim-line-aqua" />
                <text x="229" y="376" textAnchor="middle" className="ins-leaf-dim-text">
                  {pt ? 'FOLHA ~1 CM' : '~1 CM LEAF'}
                </text>
              </g>
            </g>
          </g>

          {/* ====================================================================
              LAYER 4: PROTECTED REGISTER (AUDIT COLLAR & PROXIMITY SENSOR)
             ==================================================================== */}
          <g
            className="ins-part ins-part--register"
            data-selected={activeLayer === 'register'}
            style={{ transform: `translateY(${registerY}px)` }}
            onClick={() => onSelectLayer('register')}
          >
            {/* Register collar block */}
            <polygon
              points="208,382 252,382 248,430 212,430"
              fill={`url(#${hatchId})`}
              className="ins-wire-primary"
            />
            {/* Audit telemetry hash bands */}
            <line x1="214" y1="394" x2="246" y2="394" className="ins-reg-hash" />
            <line x1="215" y1="402" x2="245" y2="402" className="ins-reg-hash" />
            <line x1="216" y1="410" x2="244" y2="410" className="ins-reg-hash" />
            <line x1="218" y1="418" x2="242" y2="418" className="ins-reg-hash" />

            {/* Lower stylus taper (visible in Pin mode; compact sealed endcap in Ring/Implant) */}
            {formFactor === 'pin' ? (
              <>
                <polygon points="212,430 248,430 234,492 226,492" className="ins-wire-primary" />
                <polygon points="226,492 234,492 230,512" className="ins-wire-detail" />
                <line x1="217" y1="454" x2="243" y2="454" className="ins-wire-secondary" />
              </>
            ) : (
              <polygon points="212,430 248,430 242,444 218,444" className="ins-wire-primary" />
            )}

            {/* Proximity sensor hairline arc */}
            <path d="M 188 406 A 44 44 0 0 0 272 406" className="ins-proximity-arc" />
            <path d="M 176 410 A 58 58 0 0 0 284 410" className="ins-proximity-arc ins-proximity-arc--outer" />
            <circle cx="230" cy="406" r="3" className="ins-reg-node" />
          </g>

          {/* ====================================================================
              PALE PLATINUM LEADER LINES TO INTERACTIVE HOTSPOT ANCHORS
             ==================================================================== */}
          <g className="ins-leaders" aria-hidden="true">
            {/* Layer 1: Casing leader */}
            <polyline
              points={`${casingAttach.x},${casingAttach.y} 312,${casingAttach.y} 348,${casingAttach.y}`}
              className="ins-leader-line"
              data-active={activeLayer === 'casing'}
            />
            <circle cx={casingAttach.x} cy={casingAttach.y} r="2.6" className="ins-leader-anchor" data-active={activeLayer === 'casing'} />

            {/* Layer 2: Core leader */}
            <polyline
              points="208,250 132,250 100,250"
              className="ins-leader-line"
              data-active={activeLayer === 'core'}
            />
            <circle cx="208" cy="250" r="2.6" className="ins-leader-anchor" data-active={activeLayer === 'core'} />

            {/* Layer 3: Leaf Bay leader */}
            <polyline
              points={`254,${347 + leafBayY} 320,${347 + leafBayY} 352,${347 + leafBayY}`}
              className="ins-leader-line"
              data-active={activeLayer === 'leaf'}
            />
            <circle cx="254" cy={347 + leafBayY} r="2.6" className="ins-leader-anchor" data-active={activeLayer === 'leaf'} />

            {/* Layer 4: Protected Register leader */}
            <polyline
              points={`210,${406 + registerY} 136,${406 + registerY} 102,${406 + registerY}`}
              className="ins-leader-line"
              data-active={activeLayer === 'register'}
            />
            <circle cx="210" cy={406 + registerY} r="2.6" className="ins-leader-anchor" data-active={activeLayer === 'register'} />
          </g>
        </svg>

        {/* Accessible Ice Aqua Hotspot Nodes overlaid at calibrated coordinates */}
        <div className="ins-hotspot-layer">
          {instrumentLayers.map((layer) => {
            const pos = hotspotCoords[layer.id];
            const selected = activeLayer === layer.id;
            return (
              <button
                key={layer.id}
                type="button"
                className={`ins-hotspot ins-hotspot--${pos.align}`}
                style={{ left: `${pos.xPct}%`, top: `${pos.yPct}%` }}
                aria-pressed={selected}
                data-selected={selected}
                data-layer-hotspot={layer.id}
                onClick={() => onSelectLayer(layer.id)}
              >
                <span className="ins-hotspot-dot" aria-hidden="true" />
                <span className="ins-hotspot-label">
                  <span className="ins-hotspot-code">{layer.code}</span>
                  <span>{layer.hotspot.callout}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
