import { useId } from 'react';
import { m, useTransform, type MotionValue } from 'motion/react';
import { DiagramSvg } from '../illustrations/AcademyFigure';

const metal = {
  handle: 'M-13-122H12L10-79Q9-65 10-49L15 1Q16 9 8 11H-9Q-17 10-16 2L-11-50Q-9-65-11-80Z',
  handleBevel: 'M-13-122H-6L-4-80Q-2-65-5-49L-9 6-5 10H-10Q-17 9-16 2L-11-50Q-9-65-11-80Z',
  head: 'M-65-154H-27L-15-162H13L29-153 51-149 70-141V-130L46-125 28-126 13-115H-17L-29-122H-65Z',
  face: 'M-78-156-66-154V-122L-78-120-84-124V-152Z',
};

function Hammer({ wire = false }: { wire?: boolean }) {
  const id = useId();
  const head = id + '-head';
  const handle = id + '-handle';
  const face = id + '-face';

  return wire ? <g className="hammer-wire" fill="none" stroke="currentColor">
    <path d={metal.handle} />
    <path d={metal.head} />
    <path d={metal.face} />
    <path className="hammer-wire-detail" d="M-66-146-28-147-13-154H13L32-146 62-138 31-134 12-123H-12L-27-130H-66M-27-154v32m12-40-2 47m30-47v47m16-38-1 27M-79-152v28M-9-105 9-98-9-91 9-84-8-77 8-70-8-63 9-55-9-48 10-39-10-30 11-21-12-12 13-3-10 5" />
  </g> : <g className="hammer-metal">
    <defs>
      <linearGradient id={head} x2=".03" y2="1">
        <stop stopColor="#F8F7F4" /><stop offset=".16" stopColor="#CDD2DE" />
        <stop offset=".38" stopColor="#7C8597" /><stop offset=".56" stopColor="#B8C0D0" />
        <stop offset=".78" stopColor="#464E5E" /><stop offset="1" stopColor="#1B1F29" />
      </linearGradient>
      <linearGradient id={handle}>
        <stop stopColor="#1E222D" /><stop offset=".28" stopColor="#8E96A8" />
        <stop offset=".48" stopColor="#E6E8EE" /><stop offset=".72" stopColor="#6E7688" />
        <stop offset="1" stopColor="#1A1E27" />
      </linearGradient>
      <linearGradient id={face} x2=".2" y2="1">
        <stop stopColor="#F8F7F4" /><stop offset=".42" stopColor="#CDD2DE" />
        <stop offset=".58" stopColor="#70788A" /><stop offset="1" stopColor="#353B48" />
      </linearGradient>
    </defs>
    <path d={metal.handle} fill={'url(#' + handle + ')'} stroke="#F8F7F4" strokeOpacity=".58" strokeWidth=".9" />
    <path d={metal.handleBevel} fill="#101115" opacity=".52" />
    <path d="M3-116 3-79Q2-66 4-49L9 3M-12-43 11-43M-13-34 12-34M-14-25 13-25M-15-16 13-16M-16-7 14-7"
      fill="none" stroke="#F8F7F4" strokeOpacity=".42" strokeWidth=".85" />
    <path d={metal.head} fill={'url(#' + head + ')'} stroke="#F8F7F4" strokeOpacity=".65" strokeWidth=".9" />
    <path d="M-65-127-27-128-13-122H12L29-132 47-132 70-139V-130L46-125 28-126 13-115H-17L-29-122H-65Z"
      fill="#101115" opacity=".58" />
    <path d="M-65-151-28-151-14-158H12L28-150 51-146 67-140M25-146 43-140 57-138M-55-146h24m-17 13h14"
      fill="none" stroke="#F8F7F4" strokeOpacity=".78" strokeWidth=".9" />
    <path d={metal.face} fill={'url(#' + face + ')'} stroke="#F8F7F4" strokeOpacity=".72" strokeWidth=".9" />
    <path d="M-78-153v30m9-27v25" stroke="#F8F7F4" strokeOpacity=".62" strokeWidth=".9" />
    <path d="M-1-147 4-142-1-137-6-142Z" fill="none" stroke="#BDEEF0" strokeOpacity=".78" strokeWidth=".9" />
  </g>;
}

function WoodBlock() {
  const id = useId();
  const frontClip = id + '-front';
  const sideClip = id + '-side';

  // Crisp isometric parallel hatch strokes for front & left end faces
  const frontHatches: string[] = [];
  for (let x = 258; x <= 528; x += 11) {
    frontHatches.push(`M${x} 308 L${x + 28} 266`);
  }
  const sideHatches: string[] = [];
  for (let y = 248; y <= 306; y += 7) {
    sideHatches.push(`M230 ${y} L284 ${y + 24}`);
  }

  return <g className="hammer-wood">
    <defs>
      <clipPath id={frontClip}>
        <path d="M282 270 504 268V300L282 306Z" />
      </clipPath>
      <clipPath id={sideClip}>
        <path d="M232 247 282 270V306L232 282Z" />
      </clipPath>
    </defs>

    {/* Subtle obsidian occlusion veil so background guide axes don't clutter inside the solid wireframe */}
    <path d="M232 247 435 247 504 268V300L282 306 232 282Z" className="hammer-wood-veil" />

    {/* Isometric wireframe hatching on front and left faces */}
    <g clipPath={`url(#${frontClip})`} className="hammer-wood-hatch">
      <path d={frontHatches.join(' ')} />
    </g>
    <g clipPath={`url(#${sideClip})`} className="hammer-wood-hatch hammer-wood-hatch--side">
      <path d={sideHatches.join(' ')} />
    </g>

    {/* Delicate top-plane drafting contour lines */}
    <path
      className="hammer-wood-grain"
      d="M254 252C317 248 363 256 434 253M270 258C324 254 352 263 455 259M285 264C328 260 368 267 474 264"
    />

    {/* Hidden back isometric edges (dashed drafting reference) */}
    <path className="hammer-wood-hidden" d="M435 247V279 M232 282L435 279L504 300" />

    {/* Primary Pearl White isometric wireframe silhouette & spine */}
    <path className="hammer-wood-outline" d="M232 247 435 247 504 268V300L282 306 232 282Z" />
    <path className="hammer-wood-edge" d="M232 247 282 270 504 268 M282 270V306" />

    {/* Ice Aqua entry target ring at nail impact point */}
    <ellipse cx="303" cy="247" rx="11" ry="3.2" className="hammer-wood-target" />
  </g>;
}

function Nail({ travel }: { travel?: MotionValue<number> }) {
  const clip = useId();

  return <>
    <defs><clipPath id={clip}><path d="M270 168H337V248H270Z" /></clipPath></defs>
    <g clipPath={'url(#' + clip + ')'}>
      <m.g style={{ y: travel }} className="hammer-nail">
        <path d="M300 191h6v53l-3 5-3-5Z" className="hammer-nail-body" />
        <path d="M300 199l6-3M300 209l6-3M300 219l6-3M300 229l6-3M300 239l6-3" className="hammer-nail-hatch" />
        <path d="M301.5 192v52" className="hammer-nail-highlight" />
        <path d="M292 186h22l2 2v5h-26v-5Z" className="hammer-nail-head" />
        <path d="M290 189.5h26" className="hammer-nail-seam" />
      </m.g>
    </g>
  </>;
}

function BenchGuides() {
  return <g className="hammer-guides">
    <path className="figure-guide" d="M36 51H564 M36 246H564 M36 307H564 M303 43V270" />
    <path className="figure-rule" d="M36 62V44h18m492 0h18v18M36 289v18h18m492 0h18v-18M63 318H537" />
    <path className="figure-rule" d="M93 313v10m43-8v5m43-5v5m43-5v5m43-5v5m43-8v10m43-8v5m43-5v5m43-5v5m43-5v5m43-8v10" />
  </g>;
}

export function AssignmentDrawing({ label, description }: { label: string; description: string }) {
  return <DiagramSvg className="hammer-plate" viewBox="0 0 600 336" label={label} description={description}>
    <BenchGuides />
    <WoodBlock />
    <Nail />
    <g transform="translate(210 265) rotate(-22) scale(1.18)" className="hammer-blueprint"><Hammer wire /></g>
    <path className="figure-rule hammer-dimension" d="M61 103V263m-5-160h10m-10 160h10M288 183l34-31h92m-90 94 39-31h85" />
    <circle cx="288" cy="183" r="6.5" className="hammer-focal-ring" />
    <circle cx="288" cy="183" r="2.4" className="hammer-focal-dot" />
    <circle cx="324" cy="246" r="6.5" className="hammer-focal-ring" />
    <circle cx="324" cy="246" r="2.4" className="hammer-focal-dot" />
  </DiagramSvg>;
}

export function ManifestationDrawing({ position, label, description }: {
  position: MotionValue<number>; label: string; description: string;
}) {
  const sketch = useTransform(position, [0, 1, 1.45, 3.6, 4.45], [.36, .54, 1, .76, .2]);
  const construction = useTransform(position, [0, .95, 1.6, 3.45, 4.4], [0, 0, .85, .64, .14]);
  const route = useTransform(position, [1.9, 2.55, 3.8, 4.45], [0, 1, 1, .52]);
  const pathLength = useTransform(position, [1.9, 2.55], [0, 1]);
  const plane = useTransform(position, [2.95, 3.55, 4.1, 4.55], [0, .55, .45, 0]);
  const solid = useTransform(position, [3.86, 4.48], [0, 1]);

  return <DiagramSvg className="hammer-plate manifest-plate" viewBox="0 0 600 365" label={label} description={description}>
    <g className="hammer-guides">
      <path className="figure-rule" d="M40 66V39h27m466 0h27v27M40 298v27h27m466 0h27v-27" />
      <path className="figure-guide" d="M40 187h520M320 40v285M235 67h172M235 300h172" />
      <circle className="figure-rule" cx="320" cy="183" r="140" opacity=".48" />
      <circle className="figure-guide" cx="320" cy="183" r="154" opacity=".42" />
      <circle className="figure-guide" cx="320" cy="183" r="96" opacity=".28" />
    </g>
    <m.g style={{ opacity: construction }} className="hammer-measure">
      <path className="figure-rule" d="M172 72v222m-6-222h12m-12 222h12M200 313h240m-240-6v12m240-12v12M235 108h166m-166 64h166M247 137l146 124m-133 0 131-124" />
      <path className="figure-guide" d="M200 76h240v219H200Z M213 87h215v197H213Z" />
    </m.g>
    <m.g style={{ opacity: route }} className="hammer-route">
      <circle cx="74" cy="255" r="16" className="hammer-focal-ring" />
      <path className="figure-rule" d="m65 255 9-9 9 9-9 9z" />
      <circle cx="74" cy="255" r="2.6" fill="currentColor" />
      <m.path d="M88 255H130L211 174H270L308 136M130 255l100 26h84" className="figure-trajectory figure-trajectory--draw" style={{ pathLength }} />
      <circle cx="308" cy="136" r="2.6" fill="currentColor" />
    </m.g>
    <g transform="translate(320 288) scale(1.32)">
      <m.g style={{ opacity: sketch }} className="hammer-blueprint"><Hammer wire /></m.g>
      <m.g style={{ opacity: plane }} className="hammer-shaded">
        <path d={metal.head} /><path d={metal.handle} /><path d={metal.face} />
      </m.g>
      <m.g style={{ opacity: solid }}><Hammer /></m.g>
    </g>
  </DiagramSvg>;
}

export function StrikeDrawing({ position, label, description }: {
  position: MotionValue<number>; label: string; description: string;
}) {
  const swing = useTransform(position, [0, .16, .31, .54, 1.22], [-38, -24, -67, -91, -44]);
  const angle = useTransform(swing, value => 'rotate(' + value + 'deg)');
  const nail = useTransform(position, [.31, .55], [0, 57]);
  const seated = useTransform(nail, [48, 57], [0, .72]);
  const impact = useTransform(position, [.3, .42, .69], [0, .9, 0]);
  const present = useTransform(position, [1.14, 1.59], [1, 0]);

  return <DiagramSvg className="hammer-plate" viewBox="0 -24 600 360" label={label} description={description}>
    <BenchGuides />
    <WoodBlock />
    <m.path d="M303 250v34" className="figure-guide hammer-seated-guide" style={{ opacity: seated }} />
    <Nail travel={nail} />
    <m.g className="hammer-impact" style={{ opacity: impact }}>
      <circle cx="303" cy="212" r="18" className="hammer-focal-ring" />
      <path className="figure-rule" d="M286 213l-12 3m13-14-17-1m49 12 14 6m-12-18 17-2" />
      <path className="figure-trajectory" d="M244 178v44m-6-7 6 7 6-7" />
    </m.g>
    <g transform="translate(445 166)">
      <m.g style={{ opacity: present }} data-workbench-hammer>
        <m.g style={{ transform: angle }}><Hammer /></m.g>
      </m.g>
    </g>
  </DiagramSvg>;
}
