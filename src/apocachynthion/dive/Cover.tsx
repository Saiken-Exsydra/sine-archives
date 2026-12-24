import { useRef } from 'react';
import { divePath } from '../../navigation';
import { useLocale } from '../../site';
import { usePainting } from './Folio';
import { Diver } from './Engravings';
import { drift, engrave } from './engraving';
import { lessonCopy } from './lesson-copy';

export function Cover({ title, scrollCue }: { title: string; scrollCue: string }) {
  const locale = useLocale(),
    pt = locale === 'pt-br';
  const [article, subject] = title.split(' ');
  const print = useRef<HTMLCanvasElement>(null),
    diver = useRef<SVGSVGElement>(null);
  const scene = useRef({ cx: 0, cy: 0, s: 1, px: 0, py: 0, tx: 0, ty: 0 });
  const { canvas } = usePainting(
    (c, w, h, dt, t, reduced) => {
      if (diver.current) drift(c, w, h, dt, t, scene.current, diver.current, reduced);
    },
    (w, h) => {
      if (print.current && diver.current) engrave(print.current, diver.current, scene.current, w, h);
    },
  );
  return (
    <section
      className="cover"
      data-dive-lesson="redactory"
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        scene.current.tx = ((e.clientX - box.left) / box.width - 0.5) * 14;
        scene.current.ty = ((e.clientY - box.top) / box.height - 0.5) * 9;
      }}
      onPointerLeave={() => {
        scene.current.tx = scene.current.ty = 0;
      }}
    >
      <canvas ref={print} className="layer" aria-hidden="true" />
      <canvas ref={canvas} className="layer" aria-hidden="true" />
      <Diver figure={diver} />
      <div className="cover-text">
        <div className="tag">Apocachynthion Academy</div>
        <h2 id="academy-dive-title" tabIndex={-1}>
          {article} <i>{subject}</i>
        </h2>
        <p className="subtitle">{pt ? lessonCopy[locale].exercise : 'A first lesson in Redactory'}</p>
        <p className="dek">
          {pt
            ? lessonCopy[locale].entering
            : 'Imagine borrowing a hammer for just long enough to drive a nail. What happens to the nail when the hammer disappears?'}
        </p>
        <a
          className="enter pearl-interaction"
          href={'#' + divePath + '&lesson=entering'}
          data-academy-section="entering"
        >
          <svg aria-hidden="true" viewBox="0 0 48 48">
            <path d="M24 1 47 24 24 47 1 24Z" fill="none" stroke="currentColor" strokeWidth=".8" />
            <path d="M24 14V33M17 26 24 33 31 26" stroke="currentColor" fill="none" />
            <path d="M2 21 5 24 2 27 -1 24M46 21 49 24 46 27 43 24" fill="currentColor" />
          </svg>
          {scrollCue}
        </a>
      </div>
      <div className="binding" aria-hidden="true">
        <svg viewBox="0 0 94 42">
          <path d="M0 20H22L47 1L72 20H94V22H72L47 41L22 22H0" fill="#0d1a2d" stroke="#c8a45d" />
          <path d="M31 21 47 9 63 21 47 33Z M42 21 47 16 52 21 47 26Z" fill="none" stroke="#d4b371" />
          <path d="M26 21H68M47 4V38" stroke="#d4b371" strokeWidth=".7" />
        </svg>
      </div>
    </section>
  );
}
