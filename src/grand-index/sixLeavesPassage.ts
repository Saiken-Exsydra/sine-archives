import { motionTokens } from '../motion/system';
import type { BranchId } from '../sine/routes';

const duration = 2000 * (motionTokens.settle + motionTokens.selection);
// Both rooms are invisible between .30 and .665. Mount the destination
// early in that interval to give the lazy route time to lay itself out.
const handoff = .33;
const edge = .665;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
function ramp(t: number, a: number, b: number) {
  const u = clamp((t-a)/(b-a));
  return u*u*(3-2*u);
}
const peak = (t: number, a: number, b: number, c: number) => ramp(t,a,b)*(1-ramp(t,b,c));
const px = (n: number) => n.toFixed(2) + 'px';
const place = (x: number, y: number) => `translate(${px(x)},${px(y)}) translate(-50%,-50%)`;
const opacity = (el: HTMLElement, n: number) => { el.style.opacity = String(clamp(n)); };

function indexScene(branch: BranchId) {
  const room = document.querySelector<HTMLElement>('#archive-index[data-domain="sine"]');
  const plate = room?.querySelector<HTMLElement>('.vitrine-plate');
  const stack = plate?.querySelector<HTMLElement>('.vitrine-stack');
  const row = room?.querySelector<HTMLElement>(`.vitrine-register [data-branch="${branch}"] .sine-branch-emblem`);
  if (!room || !plate || !stack || !row) return;
  const rect = plate.getBoundingClientRect();
  const matrix = new DOMMatrix(getComputedStyle(stack).transform);
  // On narrow screens the register can scroll past the glass. Lift the
  // corresponding branch seal from the row if the plate is out of view.
  const fromRow = rect.top + rect.height * .48 < 60;
  const origin = fromRow ? row.getBoundingClientRect() : rect;
  return {
    room, plate, fromRow, width: origin.width,
    x: origin.left + origin.width / 2,
    y: origin.top + origin.height / 2 + (fromRow ? 0 : matrix.m42),
    a: fromRow ? 0 : Math.atan2(-matrix.m13, matrix.m11) * 180 / Math.PI,
    b: fromRow ? 0 : Math.atan2(matrix.m23, matrix.m22) * 180 / Math.PI,
  };
}

// SiNE is the seventh plate in the stack. Keep the chosen branch at the
// hinge and distribute its six neighbours on a shallow, staggered arc.
function fan(stage: HTMLElement) {
  const w = innerWidth, h = innerHeight;
  const light = stage.querySelector<HTMLElement>('.leaf-glint')!;
  const halo = stage.querySelector<HTMLElement>('.leaf-halo')!;
  const leaves = Array.from(stage.querySelectorAll<HTMLElement>('.sine-leaf'), el => ({
    el, slot: Number(el.dataset.slot),
    seal: el.querySelector<HTMLElement>('.leaf-seal')!,
    edge: el.querySelector<HTMLElement>('.leaf-spine')!,
    label: el.querySelector<HTMLElement>('.leaf-label')!,
    wash: el.querySelector<HTMLElement>('.leaf-wash')!,
    shine: el.querySelector<HTMLElement>('.vitrine-shine')!,
    lastSpecular: '',
    hidden: false,
  }));
  const portrait = w < h*.94;
  const size = Math.min(w*(portrait ? .43 : .247),h*.384);
  const pitch = Math.min(w*(portrait ? .132 : .129),size*.84);
  const focal = Math.max(w,h)*1.34;
  for (const item of leaves) {
    item.el.style.width = px(size);
    item.el.style.height = px(size/.735);
    item.el.style.setProperty('--type',px(size*.074));
    item.el.style.setProperty('--angle', (111 - item.slot*5) + 'deg');
    item.seal.style.width = item.slot ? '74%' : '88%';
  }
  let pageHidden = false;
  // While the register is unmounted the spread is already centred.
  const center = { x: w / 2, y: h / 2, width: size, a: 0, b: 0 };
  return (t: number, origin: ReturnType<typeof indexScene>, page: HTMLElement | null) => {
    const { x, y, width, a, b } = origin ?? center;
    const lift = ramp(t, 0, .078);
    opacity(stage, lift);
    opacity(halo, peak(t, 0, .357, .828));
    if (origin) {
      opacity(origin.room, 1 - ramp(t, .004, .30));
      if (!origin.fromRow) opacity(origin.plate, 1 - lift);
    }
    const turn = ramp(t,.456,.874);
    const flip = t < edge ? turn : .5;
    const open = ramp(t,edge,.999);
    const release = ramp(t,.479,.845);
    const shine = peak(t,.528,edge,.824);
    for (const item of leaves) {
      const {el,slot,seal,edge:spine,label,wash,shine:leafShine} = item;
      const depth = Math.abs(slot);
      const delay = depth*.032;
      if (slot) {
        const leafOpacity = (.94-.05*depth) * (1-ramp(t,.51,.79));
        if (leafOpacity <= 0) {
          if (!item.hidden) {
            item.hidden = true;
            opacity(el, 0);
          }
          continue;
        }
        item.hidden = false;
        const align = ramp(t,0,.258);
        const spread = ramp(t,delay,.313+delay);
        const leave = ramp(t,.473+(3-depth)*.036,.826+(3-depth)*.033);
        const theta = -slot*11*spread - Math.sign(slot)*leave*42;
        const curl = slot*(portrait ? 8.6 : 5.5)*spread;
        const dx = slot*pitch*spread + Math.sign(slot)*(leave*w*.36 + spread*size*.115);
        const depthY = portrait ? -depth*.255 : depth*depth*.02;
        const dy = size*(depthY*spread - .16*Math.sin(Math.PI*spread) + .14*leave);
        const cx = mix(x,w/2,align) + dx;
        const cy = mix(y,h/2,align) + dy + (portrait ? size*.32*peak(t,0,.34,.666) : 0);
        const scaleAt = mix((width/size)*(1-.042*depth), 1-depth*.079,spread) * (1-leave*.22);
        el.style.transform = `${place(cx,cy)} perspective(${px(focal)}) rotateZ(${curl}deg) rotateX(${b*(1-align)}deg) rotateY(${a*(1-align)+theta}deg) scale(${scaleAt})`;
        const specular = (mix(32,112,ramp(t,delay,.68+delay)) - 9*slot).toFixed(1) + '%';
        if (specular !== item.lastSpecular) {
          item.lastSpecular = specular;
          wash.style.setProperty('--specular', specular);
          leafShine.style.setProperty('--specular', specular);
        }
        opacity(label, ramp(t,.058,.247)*(1-ramp(t,.50,.65)));
        opacity(el, leafOpacity);
        opacity(seal,ramp(t,delay,.185+delay));
      } else {
        const centerOpacity = 1-ramp(t,edge-.012,edge);
        if (centerOpacity <= 0) {
          if (!item.hidden) {
            item.hidden = true;
            opacity(el, 0);
          }
          continue;
        }
        item.hidden = false;
        const align = ramp(t,0,.258);
        const theta = -flip*180;
        const cx = mix(x,w/2,align);
        const cy = mix(y,h/2,align) - size*.04*peak(t,.05,.35,.63) + (portrait ? size*.32*peak(t,0,.34,.666) : 0);
        const scaleAt = mix(width/size,1,align)*(1+release*.245);
        el.style.transform = `${place(cx,cy)} perspective(${px(focal)}) rotateZ(0deg) rotateX(${b*(1-align)}deg) rotateY(${a*(1-align)+theta}deg) scale(${scaleAt})`;
        if (t < edge) {
          const specular = mix(32,112,ramp(t,delay,.68+delay)).toFixed(1) + '%';
          if (specular !== item.lastSpecular) {
            item.lastSpecular = specular;
            wash.style.setProperty('--specular', specular);
            leafShine.style.setProperty('--specular', specular);
          }
        }
        opacity(label, ramp(t,.058,.247)*(1-ramp(t,.50,.65)));
        seal.style.transform = `translate3d(-50%,-50%,2px) scale(${((88-10*align)/88).toFixed(4)})`;
        opacity(spine, 1-ramp(t,.597,edge));
        opacity(el, centerOpacity);
      }
    }
    // At the edge-on pose the reverse of the leaf is the live page, cropped
    // to the shape of the leaf. Open its margins as it turns to face the reader.
    const tilt = 180*(1-Math.max(.5,turn));
    const startH = size/.735*(1+release*.245);
    const startW = startH*.735;
    light.style.transform = `${place(w/2,h/2)} rotate(90deg) scale(${startH*1.5/Math.max(w,h)},${.6+shine})`;
    opacity(light,shine);
    if (!page) return;
    if (t < edge) {
      if (!pageHidden) {
        pageHidden = true;
        opacity(page, 0);
      }
      return;
    }
    pageHidden = false;
    const z = mix(Math.max(startW/w,startH/h),1,open);
    page.style.transform = `perspective(${px(focal)}) rotateY(${tilt}deg) scale(${z})`;
    const cropX = Math.max(0,(w-startW/z)/2)*(1-open);
    const cropY = Math.max(0,(h-startH/z)/2)*(1-open);
    page.style.clipPath = `inset(${px(cropY)} ${px(cropX)})`;
    page.style.setProperty('--turn-shine',String(.9*(1-open)));
    opacity(page, 1);
  };
}


export function beginSixLeaves(branch: BranchId, enter: boolean, update: () => void, finish: () => void) {
  const root = document.documentElement;
  const app = document.getElementById('root')!;
  const stage = document.querySelector<HTMLElement>('.sine-leaves');
  const viewportFrame = document.querySelector<HTMLElement>('.sine-viewport-frame');
  const highContrast = matchMedia('(forced-colors: active)');
  if (!stage || highContrast.matches || app.inert) return;
  let origin = enter ? indexScene(branch) : undefined;
  let page = document.querySelector<HTMLElement>('.sine-page');
  if (enter ? !origin : !page) return;

  const events = new AbortController();
  const { signal } = events;
  const draw = fan(stage);
  let inBranch = !enter;
  let t = enter ? 0 : 1, frame = 0, last = 0;
  const scroll = enter ? 0 : window.scrollY;

  function holdScroll(surface: HTMLElement) {
    surface.scrollTop = scroll;
    surface.style.setProperty('--leaf-scroll', px(scroll));
  }

  function direction() {
    root.dataset.sinePassage = enter ? 'enter' : 'return';
  }
  function skip() {
    if (signal.aborted) return;
    update();
    finish();
  }
  function paint() {
    viewportFrame?.style.setProperty('--leaves-frame', String(1 - ramp(t, 0, .22) + ramp(t, .88, 1)));
    draw(t, origin, page);
  }
  function advance(now: number) {
    if (signal.aborted) return;
    const delta = last ? Math.min(64, now - last) : 0;
    last = now;
    t = clamp(t + (enter ? delta : -delta) / duration);
    if ((t >= handoff) !== inBranch) {
      update();
      if (signal.aborted) return;
      inBranch = !inBranch;
      origin = inBranch ? undefined : indexScene(branch);
      page = null;
      if (!inBranch && !origin) return skip();
    }
    // React may briefly render the ordinary lazy fallback. Do not block
    // navigation on chunk downloads or hold an empty page at the hinge.
    if (inBranch && !page) {
      page = document.querySelector<HTMLElement>('.sine-page');
      if (page) holdScroll(page);
      else if (t >= edge) return skip();
    }
    paint();
    if (enter ? t === 1 : t === 0) skip();
    else frame = requestAnimationFrame(advance);
  }

  direction();
  app.inert = true;
  if (page) holdScroll(page);
  paint();
  window.addEventListener('resize', skip, { signal });
  document.addEventListener('visibilitychange', skip, { signal });
  highContrast.addEventListener('change', skip, { signal });
  window.addEventListener('keydown', event => {
    if (['Tab', 'Escape', 'PageDown', 'PageUp', 'Home', 'End'].includes(event.key)) skip();
  }, { signal, capture: true });
  window.addEventListener('wheel', skip, { signal, passive: true, capture: true });
  frame = requestAnimationFrame(advance);
  return {
    finish: skip,
    reverse() {
      enter = !enter;
      direction();
    },
    dispose() {
      cancelAnimationFrame(frame);
      events.abort();
      app.inert = false;
      delete root.dataset.sinePassage;
      viewportFrame?.style.removeProperty('--leaves-frame');
      origin?.room.style.removeProperty('opacity');
      origin?.plate.style.removeProperty('opacity');
      if (page) {
        for (const key of ['transform', 'clip-path', 'opacity', '--turn-shine', '--leaf-scroll']) page.style.removeProperty(key);
        if (page.isConnected && scroll) window.scrollTo({ top: scroll, behavior: 'instant' });
      }
    },
  };
}
