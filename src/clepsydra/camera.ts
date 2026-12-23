import { useLayoutEffect, useRef, type RefObject } from 'react';
import { animate } from 'motion/react';
import { motionTokens } from '../motion/system';
import { contacts, nearest, radius, sampleContact, type Family, type Point } from './orbits';
import { bindHardware } from './hardware';
import { ramp } from './drafting';
import { bindSection } from './section';
import type { TerminalView } from './routes';

export const endpoints = [{ x: -171, y: 190 }, { x: 171, y: 190 }];
export const previewScale = .39;
export const rimHeight = 24;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function pose(x = 0, y = 0, scale = 1, opacity = 1, angle = 0) { return { x, y, scale, opacity, angle }; }
type Pose = ReturnType<typeof pose>;
type Picks = Record<Family, number>;
type Sample = ReturnType<typeof sampleContact>;
export type OrbitClock = { elapsed: number; speed: number; bearing: number; follow: ((ms: number) => void) | null };
const families: Family[] = ['glasswatchers', 'glassthreaders'];
const isPlatform = (view: TerminalView): view is Family => view === 'glasswatchers' || view === 'glassthreaders';
const orbitSpeed = .000038;

function horizon(p: Sample) {
  const scale = 3.15 + .17 * Math.cos(p.phase * 2);
  const limb = 126 + 12 * Math.sin(p.phase * 2);
  return pose(53 * Math.cos(p.phase), limb + radius * scale, scale, 1, 56 + 13 * Math.sin(p.phase));
}

function frame(view: TerminalView, pick: Picks, elapsed: number) {
  const orbital = view === 'orbit', network = view === 'crystallink';
  const underground = view.startsWith('glass-sink');
  const groundLink = view === 'glass-sink/crystallink';
  const platform = isPlatform(view) ? sampleContact(pick[view], elapsed) : null;
  const world = platform ? horizon(platform) : orbital ? pose() : network ? pose(0, 0, 1.23) : pose(0, 0, 6, 0);
  const focused = platform
    ? pose(12 * Math.cos(platform.phase), -86 + 6 * Math.sin(platform.phase * 2)) : pose();
  return {
    detail: underground ? 1 : 0,
    captions: underground ? 0 : 1,
    speed: isPlatform(view) ? contacts[pick[view]].track.rate * 1.42 : orbital ? orbitSpeed : 0,
    lock: 1,
    layers: {
      world,
      tracks: { ...world, opacity: orbital ? 1 : 0 },
      glasswatchers: view === 'glasswatchers' ? focused : pose(0, -86, .32, 0),
      glassthreaders: view === 'glassthreaders' ? focused : pose(0, -86, .32, 0),
      pair: view === 'glassthreaders' ? pose() : pose(0, 60, .3, 0),
      section: underground ? (groundLink ? pose(-205, 16, .47) : pose()) : pose(0, 0, .025, 0),
      network: network ? pose() : pose(0, 0, .8, 0),
      groundLink: groundLink ? pose() : pose(205, 0, .5, 0),
    },
  };
}

type Frame = ReturnType<typeof frame>;
type Layer = keyof Frame['layers'];
const defaultPicks = { glasswatchers: nearest('glasswatchers', 0), glassthreaders: nearest('glassthreaders', 0) };
const layers = Object.keys(frame('orbit', defaultPicks, 0).layers) as Layer[];

function between(start: Frame, end: Frame, t: number) {
  const live = {
    detail: mix(start.detail, end.detail, t),
    captions: mix(start.captions, end.captions, t),
    speed: mix(start.speed, end.speed, t),
    lock: mix(start.lock, end.lock, t),
    layers: {} as Frame['layers'],
  };
  for (const key of layers) {
    const a = start.layers[key], b = end.layers[key];
    const fade = b.opacity < a.opacity ? Math.min(1, t * 2.1) : t;
    live.layers[key] = pose(mix(a.x, b.x, t), mix(a.y, b.y, t), mix(a.scale, b.scale, t), mix(a.opacity, b.opacity, fade), mix(a.angle, b.angle, t));
  }
  return live;
}

type Pursuit = { family: Family; progress: number; bank: number; symbolScale: number };

// The marker and the close-up share a projected centre and a matching apparent
// radius. As the camera comes alongside, the horizon swings under the platform.
function pursue(path: Pursuit, picks: Picks, elapsed: number) {
  const { family, progress } = path;
  const p = sampleContact(picks[family], elapsed);
  const live = frame(family, picks, elapsed);
  const t = ramp(progress), pan = ramp(progress, 0, .82);
  const layer = live.layers;
  const x = mix(p.x, layer[family].x, pan);
  const y = mix(p.y, layer[family].y, pan) - 32 * Math.sin(pan * Math.PI);
  const initial = (family === 'glasswatchers' ? .086 : .126) * p.scale ** 1.45 * path.symbolScale;
  const size = initial ** (1 - ramp(progress, 0, .96));
  const zoom = size / initial;
  const turn = ramp(progress, .09, .87);
  const cx = x - p.x * zoom, cy = y - p.y * zoom;
  const ground = layer.world;
  // Ease out the sideways component before the limb can leave the plate.
  const parallax = 1 - ramp(progress, .10, .61);
  layer.world = pose(cx * parallax + ground.x * turn, cy * parallax + ground.y * turn,
    mix(1, ground.scale, t), 1, ground.angle * turn);
  layer.tracks = { ...layer.world, angle: 0, opacity: 1 - ramp(progress, .075, .31) };
  layer[family] = pose(x, y, size, ramp(progress, .015, .14));
  live.lock = ramp(progress, .12, .85);
  const reveal = ramp(progress, .72, 1);
  live.captions = 1 - ramp(progress, 0, .14) + reveal;
  if (family === 'glassthreaders') {
    layer.pair = pose(0, 42 * (1 - reveal), .75 + .25 * reveal, reveal);
  }
  live.speed = mix(orbitSpeed, live.speed, turn);
  return live;
}

type Dive = {
  origin: 'orbit' | Family | 'crystallink';
  source: Frame;
  ground: Frame;
  site: Point;
  progress: number;
};

// Keep the same point on the rim under the camera, including on the return
// journey. The orbital marker and the Threader previews use different scales.
function descend({ origin, source, ground, site, progress }: Dive) {
  if (progress <= 0) return source;
  if (progress >= 1) return ground;
  const t = ramp(progress, 0, .545);
  const live = between(source, ground, t);
  const pair = origin === 'glassthreaders';
  const base = pair ? source.layers.pair : origin === 'glasswatchers' ? pose() : source.layers.world;
  const focus = { x: base.x + site.x * base.scale, y: base.y + site.y * base.scale };
  const x = focus.x * (1 - ramp(t, 0, .85));
  const y = mix(focus.y, rimHeight, t) - Math.sin(t * Math.PI) * 30;
  const initial = (pair ? previewScale : .038) * base.scale;
  const size = initial ** ((1 - t) ** (pair ? 1 : 1.42));
  const zoom = size / initial;
  const picture = live.layers;
  live.captions = source.captions * (1 - ramp(t, 0, .16));
  live.detail = progress;
  live.speed = 0;

  // Both the preview and the cutaway contain the very same bowl geometry.
  // Match their projected rims throughout the approach, down to subpixels.
  picture.section = pose(x, y - rimHeight * size, size, pair ? base.opacity + (1 - base.opacity) * t : ramp(t, 0, .2));
  if (pair) {
    const s = size / previewScale;
    picture.pair = pose(x - site.x * s, y - site.y * s, s, base.opacity * (1 - ramp(t, .32, .72)));
  }

  function magnify(layer: Pose, factor: number, opacity: number) {
    return pose(x + (layer.x - focus.x) * factor, y + (layer.y - focus.y) * factor,
      layer.scale * factor, layer.opacity * opacity, layer.angle);
  }

  // Near hardware sweeps past first. As the sight pitches down, the horizon
  // rises out of the frame and the section opens out of the surface relief.
  picture.glassthreaders = magnify(source.layers.glassthreaders, 1 + t * 2, 1 - ramp(t, .06, .38));
  picture.glasswatchers = magnify(source.layers.glasswatchers, 1 + t * 2, 1 - ramp(t, .06, .38));
  picture.tracks = magnify(source.layers.tracks, zoom, 1 - ramp(t, .025, .34));
  const worldZoom = pair ? zoom : 1 + 6 * Math.tanh((zoom - 1) / 6);
  picture.world = magnify(source.layers.world, worldZoom, 1 - ramp(progress, .25, .41));
  if (isPlatform(origin)) picture.world.y -= 520 * ramp(t, 0, .9);
  return live;
}

function bindPlate(plate: HTMLDivElement, picks: Picks, clock: OrbitClock, drawSection: ReturnType<typeof bindSection>) {
  const hardware = families.map(family => {
    const root = plate.querySelector<SVGGElement>(`[data-layer="${family}"]`)!;
    const id = picks[family];
    root.dataset.platform = String(id);
    const anchor = plate.querySelector<SVGGElement>(`[data-body="${id}"]`)!;
    return { family, id, anchor, paint: bindHardware(root, family) };
  });
  const nodes = layers.map(key => plate.querySelector<HTMLElement | SVGElement>(`[data-layer="${key}"]`)!);
  const surface = plate.querySelector<SVGCircleElement>('#cp-surface circle')!;
  const orbitNoteTargets = [
    plate.querySelector<HTMLElement | SVGElement>('[data-layer="pair"] .cp-caption'),
    plate.querySelector<HTMLElement | SVGElement>('[data-layer="tracks"] .cp-caption'),
  ].filter((el): el is HTMLElement | SVGElement => Boolean(el));
  const surveyEl = plate.querySelector<SVGElement>('.cp-survey');
  const previewEls = Array.from(plate.querySelectorAll<SVGElement>('.cp-preview'));
  const exposeEl = plate.querySelector<SVGElement>('.cp-section-phase');
  const groundNotesEl = plate.querySelector<SVGElement>('[data-layer="section"] .cp-caption');
  const lastOpacity = new Float64Array(layers.length).fill(NaN);
  const lastHidden: (boolean | undefined)[] = new Array(layers.length);
  const lastAnchorOpacity: (string | undefined)[] = new Array(hardware.length);
  let lastCaptions = NaN;
  let lastSurvey = NaN;
  let lastPreview = NaN;
  let lastExpose = NaN;
  let lastGroundNotes = NaN;
  return ({ layers: poses, detail, captions, speed, lock }: Frame, pursuit?: Pursuit) => {
    clock.speed = speed;
    hardware.forEach(({ family, id, anchor, paint }, index) => {
      const following = pursuit?.family === family;
      const nextAnchorOpacity = following ? String(1 - poses[family].opacity) : '';
      if (lastAnchorOpacity[index] !== nextAnchorOpacity) {
        lastAnchorOpacity[index] = nextAnchorOpacity;
        anchor.style.opacity = nextAnchorOpacity;
      }
      if (!poses[family].opacity) return;
      const p = sampleContact(id, clock.elapsed);
      const reference = following ? pursuit.bank : 0;
      // The bilateral wings have the same silhouette after half a turn.
      const bank = p.bank - Math.round((p.bank - reference) / 180) * 180;
      paint(p.phase, bank, p.aspect, lock, following ? ramp(pursuit.progress, .74, 1) : captions);
    });
    if (lastCaptions !== captions) {
      lastCaptions = captions;
      const value = String(captions);
      for (const el of orbitNoteTargets) el.style.setProperty('--orbit-notes', value);
    }
    drawSection(poses.section, poses.groundLink, detail, clock.bearing);
    const survey = ramp(detail, .045, .15) * (1 - ramp(detail, .24, .39));
    if (lastSurvey !== survey) {
      lastSurvey = survey;
      surveyEl?.style.setProperty('--survey', String(survey));
    }
    if (survey) {
      const { world, section } = poses;
      surface.cx.baseVal.value = (world.x - section.x) / section.scale;
      surface.cy.baseVal.value = (world.y - section.y) / section.scale - rimHeight;
      surface.r.baseVal.value = radius * world.scale / section.scale;
    }
    const preview = 1 - ramp(detail, .18, .29);
    if (lastPreview !== preview) {
      lastPreview = preview;
      const value = String(preview);
      for (const el of previewEls) el.style.setProperty('--preview', value);
    }
    const expose = ramp(detail, .8, .96);
    if (lastExpose !== expose) {
      lastExpose = expose;
      exposeEl?.style.setProperty('--expose', String(expose));
    }
    const groundNotes = ramp(detail, .85, 1);
    if (lastGroundNotes !== groundNotes) {
      lastGroundNotes = groundNotes;
      groundNotesEl?.style.setProperty('--ground-notes', String(groundNotes));
    }
    layers.forEach((key, index) => {
      const p = poses[key], node = nodes[index];
      if (lastOpacity[index] !== p.opacity) {
        lastOpacity[index] = p.opacity;
        node.style.opacity = String(p.opacity);
      }
      const hidden = p.opacity === 0;
      if (lastHidden[index] !== hidden) {
        lastHidden[index] = hidden;
        node.toggleAttribute('data-hidden', hidden);
      }
      if (hidden) return;
      if (node instanceof SVGElement) node.setAttribute('transform', `translate(${p.x} ${p.y}) scale(${p.scale})`);
      else node.style.transform = `translate(${p.x / 10}%, ${p.y / 6.8}%) scale(${p.scale}) rotate(${p.angle}deg)`;
    });
  };
}

export function useCamera(view: TerminalView, still: boolean, site: RefObject<Point>, time: RefObject<OrbitClock>) {
  const stage = useRef<HTMLDivElement>(null);
  const pick = useRef<number | null>(null);
  const selected = useRef<Picks>({ ...defaultPicks });
  const target = useRef(endpoints[0]);
  const current = useRef<Frame | null>(null);
  const flight = useRef<Dive | null>(null);
  const approach = useRef<Pursuit | null>(null);
  const last = useRef(view);

  useLayoutEffect(() => {
    const plate = stage.current!;
    const clock = time.current;
    const from = last.current;
    last.current = view;
    const picks = selected.current;
    if (isPlatform(view) && from === 'orbit') {
      if (pick.current !== null && contacts[pick.current].track.family === view) picks[view] = pick.current;
      else if (approach.current?.family !== view) picks[view] = nearest(view, clock.elapsed);
    }
    pick.current = null;
    const drawSection = bindSection(plate, rimHeight);
    const paint = bindPlate(plate, picks, clock, drawSection);
    const end = frame(view, picks, clock.elapsed);
    const start = current.current ?? end;
    if (view === 'glassthreaders' && from !== 'glass-sink') target.current = endpoints[0];

    function settle() {
      const live = isPlatform(view) ? frame(view, picks, clock.elapsed) : end;
      paint(live);
      current.current = live;
    }
    function finish() {
      settle();
      if (view === 'glass-sink') {
        clock.follow = delta => {
          clock.bearing = (clock.bearing + delta * .00012) % (2 * Math.PI);
          drawSection(end.layers.section, end.layers.groundLink, end.detail, clock.bearing);
        };
      } else clock.follow = !still && isPlatform(view) ? settle : null;
      flight.current = null;
      approach.current = null;
      plate.dataset.moving = 'false';
    }
    if (still || from === view) {
      finish();
      return () => { clock.follow = null; };
    }

    const down = view === 'glass-sink';
    const origin = down ? from : view;
    const returning = from === 'glass-sink' && start.detail === 1;
    let dive: Dive | null = null;
    if (flight.current?.origin === origin && (down || from === 'glass-sink')) {
      dive = flight.current;
    } else if ((down || returning) && (origin === 'orbit' || isPlatform(origin) || origin === 'crystallink')) {
      dive = {
        origin, site: origin === 'glassthreaders' ? target.current : origin === 'glasswatchers' ? { x: 0, y: 221 } : site.current,
        source: down ? start : end, ground: down ? end : start, progress: down ? 0 : 1,
      };
    }
    flight.current = dive;

    const family = view === 'orbit' ? from : view;
    let pursuit: Pursuit | undefined;
    if (isPlatform(family) && (from === 'orbit' || view === 'orbit')) {
      const { bank } = sampleContact(picks[family], clock.elapsed);
      const symbol = plate.querySelector<SVGGElement>(`[data-body="${picks[family]}"] .cp-glyph`)!;
      pursuit = approach.current?.family === family ? approach.current : {
        family, progress: from === 'orbit' ? 0 : 1, bank: bank - Math.round(bank / 180) * 180,
        symbolScale: parseFloat(getComputedStyle(symbol).scale) || 1,
      };
    }
    approach.current = pursuit ?? null;
    const at = dive?.progress ?? pursuit?.progress ?? 0;
    const to = (dive && !down) || (pursuit && view === 'orbit') ? 0 : 1;
    function update(t: number) {
      if (dive) dive.progress = t;
      if (pursuit) pursuit.progress = t;
      const live = dive ? descend(dive) : pursuit ? pursue(pursuit, picks, clock.elapsed)
        : between(start, isPlatform(view) ? frame(view, picks, clock.elapsed) : end, t);
      current.current = live;
      paint(live, pursuit);
    }
    plate.dataset.moving = 'true';
    update(at);
    const controls = animate(at, to, {
      duration: (dive || pursuit ? (dive ? 7 : 3) * motionTokens.settle
        : motionTokens.settle + motionTokens.selection) * Math.abs(to - at),
      ease: dive || pursuit ? 'linear' : motionTokens.ease, onUpdate: update, onComplete: finish,
    });
    return () => {
      controls.stop();
      clock.follow = null;
      if (pursuit) plate.querySelector<SVGGElement>(`[data-body="${picks[pursuit.family]}"]`)!.style.opacity = '';
    };
  }, [view, still, site, time]);

  return { stage, pick, target };
}
