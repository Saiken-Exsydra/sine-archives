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
    <path d="M-66-146-28-147-13-154H13L32-146 62-138 31-134 12-123H-12L-27-130H-66M-27-154v32m12-40-2 47m30-47v47m16-38-1 27M-79-152v28M-9-105 9-98-9-91 9-84-8-77 8-70-8-63 9-55-9-48 10-39-10-30 11-21-12-12 13-3-10 5" />
  </g> : <g className="hammer-metal">
    <defs>
      <linearGradient id={head} x2=".03" y2="1">
        <stop stopColor="#d3e0e2" /><stop offset=".12" stopColor="#9fadad" />
        <stop offset=".33" stopColor="#6e8388" /><stop offset=".52" stopColor="#a6b7b9" />
        <stop offset=".74" stopColor="#4c6068" /><stop offset="1" stopColor="#273943" />
      </linearGradient>
      <linearGradient id={handle}>
        <stop stopColor="#31454c" /><stop offset=".29" stopColor="#82969b" />
        <stop offset=".47" stopColor="#adbec0" /><stop offset=".72" stopColor="#62757a" />
        <stop offset="1" stopColor="#283b46" />
      </linearGradient>
      <linearGradient id={face} x2=".2" y2="1">
        <stop stopColor="#e3e8e6" /><stop offset=".4" stopColor="#b3c3c8" />
        <stop offset=".52" stopColor="#637b86" /><stop offset="1" stopColor="#465960" />
      </linearGradient>
    </defs>
    <path d={metal.handle} fill={'url(#' + handle + ')'} />
    <path d={metal.handleBevel} fill="#1d3139" opacity=".65" />
    <path d="M3-116 3-79Q2-66 4-49L9 3M-12-43 11-43M-13-34 12-34M-14-25 13-25M-15-16 13-16M-16-7 14-7"
      fill="none" stroke="#d5e4e5" strokeOpacity=".37" />
    <path d={metal.head} fill={'url(#' + head + ')'} />
    <path d="M-65-127-27-128-13-122H12L29-132 47-132 70-139V-130L46-125 28-126 13-115H-17L-29-122H-65Z"
      fill="#34454b" opacity=".72" />
    <path d="M-65-151-28-151-14-158H12L28-150 51-146 67-140M25-146 43-140 57-138M-55-146h24m-17 13h14"
      fill="none" stroke="#e2ebeb" strokeOpacity=".7" />
    <path d={metal.face} fill={'url(#' + face + ')'} />
    <path d="M-78-153v30m9-27v25" stroke="#e1eaea" strokeOpacity=".55" />
    <path d="M-1-147 4-142-1-137-6-142Z" fill="none" stroke="#d5dedb" strokeOpacity=".56" />
  </g>;
}

function WoodBlock() {
  const id = useId();

  return <g className="hammer-wood">
    <defs>
      <linearGradient id={id} x2=".13" y2="1">
        <stop stopColor="#62574b" /><stop offset="1" stopColor="#302b28" />
      </linearGradient>
    </defs>
    <path d="M232 247 435 247 504 268 282 270Z" fill="#837464" />
    <path d="M282 270 504 268V300L282 306Z" fill={'url(#' + id + ')'} />
    <path d="M232 247 282 270V306L232 282Z" fill="#403931" />
    <path d="M233 247 282 270 503 268M282 271v35" fill="none" stroke="#c1ab8d" opacity=".62" />
    <path d="M252 252C317 247 363 257 434 253M268 258C322 253 350 264 455 259M283 263C326 259 366 268 474 264M287 278C337 269 380 283 421 275S473 273 499 274M287 286C350 275 369 293 428 283S482 279 499 284M287 296C338 283 364 300 414 292S474 289 500 291"
      fill="none" stroke="#ccae8d" opacity=".29" />
    <path d="M236 256 277 276m-41-11 41 21m-41-12 41 22" fill="none" stroke="#d8c8b4" opacity=".18" />
  </g>;
}

function Nail({ travel }: { travel?: MotionValue<number> }) {
  const clip = useId();

  return <>
    <defs><clipPath id={clip}><path d="M270 168H337V248H270Z" /></clipPath></defs>
    <g clipPath={'url(#' + clip + ')'}>
      <m.g style={{ y: travel }} className="hammer-nail">
        <path d="M300 190h6v54l-3 5-3-5Z" fill="#a6b5b7" />
        <path d="M301 191v54" stroke="#eef4ee" strokeOpacity=".64" />
        <path d="M292 186h22l2 2v5h-26v-5Z" fill="#d1dada" />
        <path d="M290 189h26" stroke="#647b85" />
      </m.g>
    </g>
  </>;
}

function BenchGuides() {
  return <g className="hammer-guides">
    <path className="figure-guide" d="M36 51H564 M36 246H564 M36 307H564 M303 43V270" />
    <path className="figure-rule" d="M36 64V44h20m488 0h20v20M36 286v21h20m488 0h20v-21M63 318H537" />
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
    <circle cx="288" cy="183" r="2" fill="var(--figure-pearl)" />
    <circle cx="324" cy="246" r="2" fill="var(--figure-pearl)" />
  </DiagramSvg>;
}

export function ManifestationDrawing({ position, label, description }: {
  position: MotionValue<number>; label: string; description: string;
}) {
  const sketch = useTransform(position, [0, 1, 1.45, 3.6, 4.45], [.32, .48, 1, .72, .18]);
  const construction = useTransform(position, [0, .95, 1.6, 3.45, 4.4], [0, 0, .85, .64, .12]);
  const route = useTransform(position, [1.9, 2.55, 3.8, 4.45], [0, 1, 1, .46]);
  const pathLength = useTransform(position, [1.9, 2.55], [0, 1]);
  const plane = useTransform(position, [2.95, 3.55, 4.1, 4.55], [0, .61, .5, 0]);
  const solid = useTransform(position, [3.86, 4.48], [0, 1]);

  return <DiagramSvg className="hammer-plate manifest-plate" viewBox="0 0 600 365" label={label} description={description}>
    <g className="hammer-guides">
      <path className="figure-rule" d="M40 70V39h31m458 0h31v31M40 294v31h31m458 0h31v-31" />
      <path className="figure-guide" d="M40 187h520M320 40v285M235 67h172M235 300h172" />
      <circle className="figure-rule" cx="320" cy="183" r="140" opacity=".56" />
      <circle className="figure-guide" cx="320" cy="183" r="151" opacity=".45" />
    </g>
    <m.g style={{ opacity: construction }} className="hammer-measure">
      <path className="figure-rule" d="M172 72v222m-6-222h12m-12 222h12M200 313h240m-240-6v12m240-12v12M235 108h166m-166 64h166M247 137l146 124m-133 0 131-124" />
      <path className="figure-guide" d="M200 76h240v219H200Z M213 87h215v197H213Z" />
    </m.g>
    <m.g style={{ opacity: route }} className="hammer-route">
      <path className="figure-rule" d="m65 255 9-9 9 9-9 9z" />
      <circle cx="74" cy="255" r="2" fill="currentColor" />
      <m.path d="M88 255H130L211 174H270L308 136M130 255l100 26h84" className="figure-trajectory figure-trajectory--draw" style={{ pathLength }} />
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
  const seated = useTransform(nail, [48, 57], [0, .68]);
  const impact = useTransform(position, [.3, .42, .69], [0, .85, 0]);
  const present = useTransform(position, [1.14, 1.59], [1, 0]);

  return <DiagramSvg className="hammer-plate" viewBox="0 -24 600 360" label={label} description={description}>
    <BenchGuides />
    <WoodBlock />
    <m.path d="M303 250v32" className="figure-guide" style={{ opacity: seated }} />
    <Nail travel={nail} />
    <m.g className="hammer-impact" style={{ opacity: impact }}>
      <path className="figure-rule" d="M286 213l-11 3m12-14-16-1m49 12 13 6m-11-18 16-2" />
      <path className="figure-trajectory" d="M244 178v44m-6-7 6 7 6-7" />
    </m.g>
    <g transform="translate(445 166)">
      <m.g style={{ opacity: present }} data-workbench-hammer>
        <m.g style={{ transform: angle }}><Hammer /></m.g>
      </m.g>
    </g>
  </DiagramSvg>;
}
