import { motionTokens } from '../../../src/motion/system';
import type { BranchEntry } from '../../../src/sine/copy';

export type Variant = 'aperture' | 'six-leaves';
type Cue = { variant: Variant; branch: BranchEntry; reverse: boolean; half: boolean };
const node = (query: string, parent: ParentNode = document) => parent.querySelector<HTMLElement>(query)!;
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

function measure(branch: BranchEntry) {
  const w = innerWidth, h = innerHeight;
  const plate = node('.vitrine-plate').getBoundingClientRect();
  const matrix = new DOMMatrix(getComputedStyle(node('.vitrine-stack')).transform);
  const row = node(`.vitrine-register [data-branch="${branch.id}"] .sine-branch-emblem`).getBoundingClientRect();
  // If the reader has scrolled the Vitrine out of sight, unfold the
  // selected plate from its own seal in the register instead.
  const fromRow = plate.top + plate.height * .48 < 60;
  const origin = fromRow ? row : plate;
  const a = fromRow ? 0 : Math.atan2(-matrix.m13, matrix.m11) * 180 / Math.PI;
  const b = fromRow ? 0 : Math.atan2(matrix.m23, matrix.m22) * 180 / Math.PI;
  const x = origin.left + origin.width / 2;
  const y = origin.top + origin.height / 2 + (fromRow ? 0 : matrix.m42);
  const width = origin.width, height = fromRow ? width/.735 : origin.height;
  const terminal = branch.id === 'clepsydra';
  const destination = node(terminal ? '.cp-plate' : '.sine-branch-dossier-mark .sine-branch-emblem');
  const mark = destination.getBoundingClientRect();
  return { w, h, x, y, width, height, a, b, terminal, fromRow,
    endX: mark.left + mark.width/2, endY: mark.top + mark.height/2,
    endSize: terminal ? mark.width * .545 : mark.width };
}
type Geometry = ReturnType<typeof measure>;

function leaf(el: HTMLElement) {
  const glass = node('.vitrine-glass',el), seal = node('.seal',el);
  const label = node('.label',el), edge = node('.spine',el);
  const slot = Number(el.dataset.slot);
  return { el, glass, seal, label, edge, slot };
}
function bounds(el: HTMLElement, w: number, h: number) {
  el.style.width = px(w);
  el.style.height = px(h);
}
function reflect(el: HTMLElement, shine: number, angle: number) {
  el.style.setProperty('--specular', shine + '%');
  el.style.setProperty('--angle', angle + 'deg');
}

// The physical outline opens in two stages. The engraved seal travels
// independently, with a one-to-one handoff to the mark in the actual article.
function aperture(g: Geometry, page: HTMLElement, light: HTMLElement) {
  const {w,h,x,y,width,height,a,b,terminal,endX,endY,endSize} = g;
  const main = leaf(node('.lead'));
  const iris = node('.iris'), echoes = node('.echoes');
  const outer = node('.iris-outer'), inner = node('.iris-inner');
  const span = Math.min(w*.61, h*.51);
  const midW = Math.max(span*1.83, w*.57), midH = Math.min(h*.92, Math.max(span*1.61, h*.64));
  echoes.style.setProperty('--plate', px(width));
  return (t: number) => {
    const align = ramp(t, 0, .29);
    const open = ramp(t, .076, .522), expand = ramp(t, .437, .906);
    const transfer = ramp(t,.435,.868);
    const frameW = mix(mix(width,midW,open),w*1.13,expand);
    const frameH = mix(mix(height,midH,open),h*1.13,expand);
    const cx = mix(x,w/2,align), cy = mix(y,h/2,align);
    const tx = mix(cx,endX,transfer), ty = mix(cy,endY,transfer);
    const diameter = mix(mix(width*.88,span,open),endSize,transfer);
    const pose = `${place(cx,cy)} perspective(${px(width*3.9)}) rotateX(${b*(1-align)}deg) rotateY(${a*(1-align)}deg)`;
    bounds(main.el,frameW,frameH);
    main.el.style.transform = pose;
    reflect(main.el, mix(30,110,ramp(t,.08,.77)),mix(113,137,align));
    opacity(main.glass,1-ramp(t,.5,.855));
    opacity(main.edge,1-align);
    bounds(echoes,frameW*(1+open*.19),frameH*(1+open*.13));
    echoes.style.transform = pose;
    opacity(echoes,1-ramp(t,.19,.58));

    main.seal.style.left = px(frameW/2 + tx - cx);
    main.seal.style.top = px(frameH/2 + ty - cy);
    main.seal.style.width = px(diameter);
    opacity(main.seal,terminal ? 1-ramp(t,.6,.87) : 1);
    const charge = ramp(t,0,.45);
    iris.style.transform = `${place(tx,ty)} scale(${diameter/600 * (1.04 + .32*charge + .29*ramp(t,.66,1))})`;
    opacity(iris, ramp(t,.052,.28)*(1-ramp(t,.538,.885)));
    outer.setAttribute('transform',`rotate(${mix(-74,0,charge) + 45*transfer})`);
    inner.setAttribute('transform',`rotate(${mix(55,0,charge) - 51*transfer})`);

    // The clipping planes follow the bevel. The reading surface never scales its type.
    const insetY = Math.max(0,(h-frameH)/2), insetX = Math.max(0,(w-frameW)/2);
    page.style.clipPath = `inset(${px(insetY)} ${px(insetX)})`;
    opacity(page,ramp(t,.527,.873));
    const phase = ramp(t,.18,.88);
    light.style.transform = `${place(cx+(phase-.5)*frameW*.82, cy + frameH*(phase-.5)*.986)} scale(${.23 + .52*open})`;
    opacity(light,.92*peak(t,.06,.23,.44)+.73*peak(t,.48,.665,.88));
  };
}

// SiNE is the seventh plate in the stack. Keep the chosen branch at the
// hinge and distribute its six neighbours on a shallow, staggered arc.
function fan(g: Geometry, page: HTMLElement, light: HTMLElement) {
  const {w,h,x,y,width,a,b} = g;
  const leaves = Array.from(document.querySelectorAll<HTMLElement>('.leaf'),leaf);
  const portrait = w < h*.94;
  const size = Math.min(w*(portrait ? .43 : .247),h*.384);
  const pitch = Math.min(w*(portrait ? .132 : .129),size*.84);
  const focal = Math.max(w,h)*1.34;
  const edge = .665;
  for (const item of leaves) {
    bounds(item.el,size,size/.735);
    item.el.style.setProperty('--type',px(size*.074));
    item.seal.style.width = '74%';
  }
  return (t: number) => {
    const turn = ramp(t,.456,.874);
    const flip = t < edge ? turn : .5;
    const open = ramp(t,edge,.999);
    const release = ramp(t,.479,.845);
    const shine = peak(t,.528,edge,.824);
    for (const {el,slot,seal,edge:spine,label} of leaves) {
      const depth = Math.abs(slot);
      const delay = depth*.032;
      const align = ramp(t,0,.258);
      const spread = ramp(t,delay,.313+delay);
      const leave = ramp(t,.473+(3-depth)*.036,.826+(3-depth)*.033);
      const theta = slot ? -slot*11*spread - Math.sign(slot)*leave*42 : -flip*180;
      const curl = slot*(portrait ? 8.6 : 5.5)*spread;
      const dx = slot*pitch*spread + Math.sign(slot)*(leave*w*.36 + spread*size*.115);
      const depthY = portrait ? -depth*.255 : depth*depth*.02;
      const dy = size*(depthY*spread - .16*Math.sin(Math.PI*spread) + .14*leave);
      const cx = mix(x,w/2,align) + dx;
      const cy = mix(y,h/2,align) + (slot ? dy : -size*.04*peak(t,.05,.35,.63)) + (portrait ? size*.32*peak(t,0,.34,.666) : 0);
      const scaleAt = slot ? mix((width/size)*(1-.042*depth), 1-depth*.079,spread) * (1-leave*.22)
        : mix(width/size,1,align)*(1+release*.245);
      el.style.transform = `${place(cx,cy)} perspective(${px(focal)}) rotateZ(${curl}deg) rotateX(${b*(1-align)}deg) rotateY(${a*(1-align)+theta}deg) scale(${scaleAt})`;
      reflect(el, mix(32,112,ramp(t,delay,.68+delay)) - 9*slot, 111 - slot*5);
      opacity(label, ramp(t,.058,.247)*(1-ramp(t,.50,.65)));
      if (slot) {
        opacity(el, (.94-.05*depth) * (1-ramp(t,.51,.79)));
        opacity(seal,ramp(t,delay,.185+delay));
      } else {
        seal.style.width = (88-10*align)+'%';
        opacity(spine, 1-ramp(t,.597,edge));
        opacity(el,1-ramp(t,edge-.012,edge));
      }
    }
    // At the edge-on pose the reverse of the leaf is the live page, cropped
    // to the shape of the leaf. Open its margins as it turns to face the reader.
    const tilt = 180*(1-Math.max(.5,turn));
    const startH = size/.735*(1+release*.245);
    const startW = startH*.735;
    const z = mix(Math.max(startW/w,startH/h),1,open);
    page.style.transform = `perspective(${px(focal)}) rotateY(${tilt}deg) scale(${z})`;
    const cropX = Math.max(0,(w-startW/z)/2)*(1-open);
    const cropY = Math.max(0,(h-startH/z)/2)*(1-open);
    page.style.clipPath = `inset(${px(cropY)} ${px(cropX)})`;
    page.style.setProperty('--turn-shine',String(.9*(1-open)));
    opacity(page,t < edge ? 0 : 1);
    light.style.transform = `${place(w/2,h/2)} rotate(90deg) scale(${startH*1.5/Math.max(w,h)},${.6+shine})`;
    opacity(light,shine);
  };
}

export function play(cue: Cue, done: () => void) {
  const {variant, branch, reverse, half} = cue;
  const foyer = node('.foyer'), page = node('.arrival'), halo = node('.halo'), glint = node('.glint');
  const original = node('.vitrine-plate'), crossing = node('.crossing');
  const geometry = measure(branch);
  const draw = (variant === 'aperture' ? aperture : fan)(geometry,page,glint);
  const seconds = 2*motionTokens.settle + (variant === 'aperture' ? 1 : 2)*motionTokens.selection;
  const length = seconds * (half ? 2000 : 1000);
  let dir = reverse ? -1 : 1, t = reverse ? 1 : 0, last = 0, frame = 0, closed = false;
  const paint = () => {
    const lift = ramp(t,0,.078);
    opacity(crossing, lift);
    if (!geometry.fromRow) opacity(original, 1-lift);
    opacity(foyer,1-ramp(t,.004,.30));
    opacity(halo,peak(t,0,.357,.828));
    draw(t);
  };
  function finish() {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(frame);
    done();
  }
  function tick(now: number) {
    if (last) t = clamp(t + dir*Math.min(64,now-last)/length);
    last = now;
    paint();
    if (dir > 0 ? t === 1 : t === 0) finish();
    else frame = requestAnimationFrame(tick);
  }
  paint();
  frame = requestAnimationFrame(tick);
  window.addEventListener('resize',finish);
  document.addEventListener('visibilitychange',finish);
  return {
    reverse(back: boolean) { dir = back ? -1 : 1; },
    finish,
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize',finish);
      document.removeEventListener('visibilitychange',finish);
      foyer.removeAttribute('style');
      original.style.removeProperty('opacity');
      page.removeAttribute('style');
    },
  };
}
