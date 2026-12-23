import { step } from '../infinite-index/parallaxLight';
import { motionTokens } from '../motion/system';
import { handoff, saltfall } from './saltfall';

const duration = 2000 * (motionTokens.settle + motionTokens.selection);
type Field = ReturnType<typeof saltfall>;

function activeFolio() {
  return document.querySelector<HTMLElement>('.ef-folio:not([inert] *, [hidden] *, [data-custom-passage] *)');
}

function indexScene(field: Field) {
  const folio = activeFolio();
  if (!folio) return;
  const room = folio.closest<HTMLElement>('.grand-index') ?? folio;
  const images = folio.querySelectorAll<HTMLImageElement>('.ef-emblem');
  if (images.length !== 3) return;
  const plates = Array.from(images, (image, i) => ({
    image, engraving: image.parentElement!, ...field.imprint(image, i),
  }));
  const titleEls = Array.from(folio.querySelectorAll<HTMLElement | SVGElement>('.ef-title'));
  const labelEls = Array.from(folio.querySelectorAll<HTMLElement | SVGElement>(
    '.ef-caption, .ef-trail, .ef-motion, .ef-masthead, .ef-spine, .ef-shores, .ef-filaments, .ef-coast',
  ));
  const glassEls = Array.from(folio.querySelectorAll<HTMLElement | SVGElement>(
    '.ef-glass, .ef-depth, .ef-salt, .ef-motif',
  ));
  let lastTitle = '', lastLabels = '', lastGlass = '';
  const setVar = (els: (HTMLElement | SVGElement)[], name: string, value: string) => {
    for (const el of els) el.style.setProperty(name, value);
  };
  return {
    room,
    draw(t: number) {
      const lift = step(.055, handoff, t);
      room.style.opacity = String(1 - step(.157, handoff, t));
      const titleVal = String(1 - step(0, .114, t));
      if (titleVal !== lastTitle) { lastTitle = titleVal; setVar(titleEls, '--salt-title', titleVal); }
      const labelsVal = String(1 - step(.017, .20, t));
      if (labelsVal !== lastLabels) { lastLabels = labelsVal; setVar(labelEls, '--salt-labels', labelsVal); }
      const glassVal = String(1 - step(.036, .26, t));
      if (glassVal !== lastGlass) { lastGlass = glassVal; setVar(glassEls, '--salt-glass', glassVal); }
      plates.forEach(({ image, engraving, x, y }, i) => {
        engraving.style.translate = x * lift + 'px ' + y * lift + 'px';
        const dissolve = step(.083 + i * .024, .23 + i * .024, t);
        image.style.opacity = String(1 - dissolve);
        image.style.clipPath = 'inset(0 0 ' + dissolve * 100 + '% 0)';
      });
    },
    dispose() {
      room.style.removeProperty('opacity');
      for (const el of titleEls) el.style.removeProperty('--salt-title');
      for (const el of labelEls) el.style.removeProperty('--salt-labels');
      for (const el of glassEls) el.style.removeProperty('--salt-glass');
      for (const { image, engraving, release } of plates) {
        release();
        engraving.style.removeProperty('translate');
        image.style.removeProperty('opacity');
        image.style.removeProperty('clip-path');
      }
    },
  };
}

function coastScene(field: Field) {
  const room = document.querySelector<HTMLElement>('.sh');
  if (!room) return;
  const sky = room.querySelector<HTMLElement>('.sh-sky')!;
  const foam = room.querySelector('.sh-break')!;
  const labels = Array.from(room.querySelectorAll<HTMLElement>('.sh-sky small, .sh-sky h1, .sh-sky p, .sh-pin'));
  const planes = Array.from(room.querySelectorAll<HTMLElement>('.sh-planes i'));
  // Finish the direct-visit heading animation before taking over its reveal.
  for (const el of [...labels.slice(0, 3), ...planes]) el.getAnimations().forEach(animation => animation.finish());
  field.land(foam.getBoundingClientRect(), sky.getBoundingClientRect());
  const skyEls = Array.from(room.querySelectorAll<HTMLElement | SVGElement>('.sh-sky, .sh-horizon'));
  const foamEls = Array.from(room.querySelectorAll<HTMLElement | SVGElement>('.sh-break'));
  const railEls = Array.from(room.querySelectorAll<HTMLElement | SVGElement>('.sh-rail, .sh-guide, .sh-coast figcaption'));
  let lastSky = '', lastFoam = '', lastRail = '';
  const setVar = (els: (HTMLElement | SVGElement)[], name: string, value: string) => {
    for (const el of els) el.style.setProperty(name, value);
  };
  return {
    room,
    draw(t: number) {
      const p = Math.max(0, (t - .53) / .47);
      room.style.opacity = String(step(handoff, .748, t));
      const skyVal = String(step(.397, .69, t));
      if (skyVal !== lastSky) { lastSky = skyVal; setVar(skyEls, '--salt-sky', skyVal); }
      const foamVal = String(step(.51, .725, t));
      if (foamVal !== lastFoam) { lastFoam = foamVal; setVar(foamEls, '--salt-foam', foamVal); }
      const railVal = String(step(.41, 1, p));
      if (railVal !== lastRail) { lastRail = railVal; setVar(railEls, '--salt-rail', railVal); }
      labels.forEach((el, i) => {
        const time = p - [.08, 0, .22, .32, .19, .44][i];
        const distance = [16, 30, 16, -12, -12, 12][i];
        el.style.opacity = String(step(0, i < 3 ? .52 : .39, time));
        el.style.translate = '0 ' + distance * (1 - step(0, i < 3 ? .67 : .5, time)) + 'px';
      });
      planes.forEach((el, i) => {
        const open = step(i * .09, .82 + i * .09, p);
        el.style.opacity = String(open);
        el.style.translate = '0 ' + (1 - open) * 24 + 'px';
        el.style.scale = (.84 + .16 * open) + ' 1';
      });
    },
    dispose() {
      room.style.removeProperty('opacity');
      for (const el of skyEls) el.style.removeProperty('--salt-sky');
      for (const el of foamEls) el.style.removeProperty('--salt-foam');
      for (const el of railEls) el.style.removeProperty('--salt-rail');
      for (const el of [...labels, ...planes]) {
        el.style.removeProperty('translate');
        el.style.removeProperty('opacity');
        el.style.removeProperty('scale');
      }
    },
  };
}

// One timeline runs in either direction. Back or Forward during the fall changes
// its sign, even when the URL has advanced and React is still showing the origin.
export function beginSaltfall(enter: boolean, update: () => void, finish: () => void) {
  const root = document.documentElement;
  const highContrast = matchMedia('(forced-colors: active)');
  if (highContrast.matches) return;
  if (enter) {
    const folio = activeFolio();
    const link = folio?.querySelector('.ef-shores')?.getBoundingClientRect();
    if (folio?.dataset.playing !== 'true' || !link?.width || link.bottom <= 0 || link.top >= innerHeight) return;
  } else {
    const paused = location.hash === '#archive-index' ? history.state?.folioPaused
      : document.querySelector('.ef-folio[data-paused="true"]');
    if (paused || !document.querySelector('.sh-coast[data-paused="false"]')) return;
  }
  const canvas = document.createElement('canvas');
  const c = canvas.getContext('2d');
  if (!c) return;
  const width = root.clientWidth, height = innerHeight;
  const ratio = Math.min(2, devicePixelRatio, Math.sqrt(1_950_000 / width / height));
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  c.scale(ratio, ratio);
  canvas.className = 'sh-saltfall';
  canvas.setAttribute('aria-hidden', 'true');
  const events = new AbortController();
  const { signal } = events;
  const field = saltfall(c, width, height);
  const scroller = document.querySelector<HTMLElement>('.sh-reading');
  const scroll = scroller?.scrollTop ?? 0;
  const origin = document.activeElement;
  let atCoast = !enter;
  let scene = atCoast ? coastScene(field) : indexScene(field);
  if (!scene) return;
  let t = enter ? 0 : 1;
  let frame = 0, last = 0;
  let lead = !enter && scroll > 0 ? motionTokens.selection * 1000 : 0;

  function direction() {
    root.dataset.shoresPassage = enter ? 'enter' : 'return';
  }

  function skip() {
    update();
    finish();
  }

  function advance(now: number) {
    if (signal.aborted || !scene) return;
    const delta = last ? now - last : 0;
    last = now;
    // A chapter's return link first brings the waterline back into view.
    if (lead && scroller) {
      lead = Math.max(0, lead - delta);
      scroller.scrollTop = scroll * step(0, motionTokens.selection * 1000, lead);
      if (!lead) scene = coastScene(field);
    } else {
      t += (enter ? delta : -delta) / duration;
      if ((t >= handoff) !== atCoast) {
        scene.dispose();
        update();
        if (signal.aborted) return;
        atCoast = !atCoast;
        scene = atCoast ? coastScene(field) : indexScene(field);
      }
      if (!scene || (enter ? t >= 1 : t <= 0)) { skip(); return; }
      scene.draw(t);
      field.draw(t);
    }
    frame = requestAnimationFrame(advance);
  }

  direction();
  document.body.append(canvas);
  window.addEventListener('resize', skip, { signal });
  document.addEventListener('visibilitychange', skip, { signal });
  highContrast.addEventListener('change', skip, { signal });
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' || e.key === 'Tab' || e.key === 'PageDown' || e.key === 'PageUp') skip();
  }, { signal });
  window.addEventListener('wheel', skip, { signal, passive: true });
  frame = requestAnimationFrame(advance);
  return {
    reverse() {
      enter = !enter;
      direction();
      if (lead) skip();
    },
    dispose() {
      events.abort();
      cancelAnimationFrame(frame);
      canvas.remove();
      scene?.dispose();
      delete root.dataset.shoresPassage;
      if (origin instanceof HTMLElement && origin.isConnected && document.activeElement === document.body)
        origin.focus({ preventScroll: true });
    },
  };
}
