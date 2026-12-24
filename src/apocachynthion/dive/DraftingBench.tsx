import { useLayoutEffect, useRef, useState } from 'react';
import { divePath } from '../../navigation';
import { useLocale } from '../../site';
import { DiagramSvg } from '../illustrations/AcademyFigure';
import { Hammer, HammerOutline } from './Engravings';
import { approach, clamp, dust, etchGuides, glow, mix, particles, star, timber, type Mote } from './engraving';
import { Figure, Plate, usePainting } from './Folio';
import { lessonCopy } from './lesson-copy';

const lesson = [
  {
    title: 'Where’s the hammer?',
    body: 'John is a Nib, a new student at the Apocachynthion Academy. His teacher gives him a nail and a block of wood. How can he drive the nail?',
    action: 'Enter the Dive',
    caption: 'At the bench',
  },
  {
    title: 'Start with the shape',
    body: 'John stays at the bench and turns his attention inward. That’s how he enters the Dive. He chooses a hammer from the patterns the Archive allows. So far, it’s only an outline.',
    action: 'Steady the shape',
    caption: 'Outline',
  },
  {
    title: 'Hold it steady',
    body: 'John imagines the weight of the iron in his hand. The shape steadies. He still needs a connection between the pattern and reality. That’s a route.',
    action: 'Open the route',
    caption: 'Steady shape',
  },
  {
    title: 'Feel the weight',
    body: 'Redactory is the skill of opening and holding routes. John feels the handle press into his palm. The hammer is real for as long as he holds the route open. That’s instancing.',
    action: 'Strike the nail',
    caption: 'Real hammer',
  },
  {
    title: 'What will stay?',
    body: 'The blow drives the nail into the wood. The hammer still depends on John keeping the route open. Does the nail?',
    action: 'Let go',
    caption: 'Nail driven',
  },
  {
    title: 'The nail stays put',
    body: 'Only the hammer needed the route. The nail stays in the wood because the blow really happened. Closing the route can’t turn back time.',
    action: 'How did John do it?',
    caption: 'Hammer gone',
  },
];

function bench() {
  return { elapsed: 0, swing: 0, velocity: 0, hit: false, nail: 0, solid: 0, motes: [] as Mote[] };
}

export function DraftingBench() {
  const locale = useLocale(),
    text = lessonCopy[locale];
  const [step, setStep] = useState(0);
  const [driven, setDriven] = useState(false);
  const nextLesson = useRef<HTMLAnchorElement>(null);
  const model = useRef(bench());
  const tool = useRef<SVGGElement>(null);
  const solid = useRef<SVGGElement>(null);
  const { title, body, action, caption } = lesson[step];
  const released = step === 5;
  useLayoutEffect(() => {
    if (released) nextLesson.current?.focus({ preventScroll: true });
  }, [released]);
  const explanation =
    locale === 'en'
      ? body
      : [
          text.assignment,
          text.entering,
          text.manifest[3].text,
          text.manifest[4].text,
          text.work[0].text,
          text.work[1].text,
        ][step];

  function advance() {
    const m = model.current;
    m.elapsed = 0;
    if (step === 4) {
      for (let i = 0; i < 82; i++) {
        const x = Math.random() * 290;
        dust(m.motes, 181 + x, i < 27 ? 80 + Math.random() * 115 : 114 + x * 0.52, 1, true);
      }
    }
    setStep(step + 1);
  }

  const { canvas, refresh } = usePainting((c, w, h, dt, t, reduced) => {
    const m = model.current;
    m.elapsed += dt;
    const real = step === 3 || step === 4;
    m.solid = reduced ? +real : approach(m.solid, +real, real ? 8 : 11, dt);
    // The blow is the only transition that moves the nail. A quick next tap
    // can finish the impact, but releasing the route never lifts the nail.
    if (step >= 4 && !m.hit) {
      m.velocity += 29 * dt;
      m.swing += m.velocity * dt;
      if (reduced || released || m.swing >= 1) {
        m.hit = true;
        setDriven(true);
        m.swing = 1;
        m.velocity = -4.8;
        if (!reduced) dust(m.motes, 181, 340, 38, false);
      }
    } else if (m.hit) {
      m.velocity += (-145 * m.swing - 19 * m.velocity) * dt;
      m.swing = clamp(m.swing + m.velocity * dt, -0.035, 1);
    }
    m.nail = reduced ? +m.hit : approach(m.nail, +m.hit, 50, dt);
    const f = reduced ? 0 : m.swing;
    const tremor = step === 1 ? 1 : step === 2 ? Math.exp(-m.elapsed * 7) : 0;
    const x = 181 + 24 * Math.sin(f * Math.PI) + tremor * Math.sin(t * 17) * 3;
    const y = mix(204 + Math.sin(t * 1.32) * m.solid * 3, 293 + 59 * m.nail, f);
    const angle = 31 * (1 - f) + tremor * Math.sin(t * 9);
    tool.current?.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`);
    if (solid.current) solid.current.style.opacity = String(m.solid < 0.003 ? 0 : m.solid > 0.997 ? 1 : m.solid);

    const scale = Math.min(w / 620, h / 460);
    c.translate(w / 2, h / 2);
    c.scale(scale, scale);
    c.translate(-310, -230);
    etchGuides(c, step > 0 && !released, m.nail);
    if (real) glow(c, 249, 153, 145, '#79c9ff5e');
    if (!step || released) {
      const top = 293 + 59 * m.nail;
      glow(c, 181, top, 75 + Math.sin(t * 2) * 10, '#bdeef049');
      star(c, 181, top - 5, 11 + Math.sin(t * 2) * 3, '#f8f7f4');
    }
    timber(c, m.nail);
    if (reduced) m.motes.length = 0;
    particles(c, m.motes, dt, '#bdeef0');
    if (real)
      for (let i = 0; i < 8; i++)
        star(
          c,
          210 + i * 32,
          100 + i * 21 + Math.sin(t * 1.4 + i * 24) * 35,
          2 + 3 * (1 + Math.sin(t * 2 + i)),
          '#e2cbef',
        );
  });
  const arrow = (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 12H21M14 5L21 12L14 19" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </svg>
  );
  return (
    <Plate
      id="entering"
      index="I"
      subject="At the bench"
      title={locale === 'en' ? 'John’s first Dive' : text.benchTitle}
      light={0.38}
      figure={
        <Figure
          title={text.benchTitle}
          canvas={canvas}
          className="bench-art fixed"
          data-step={step}
          reset={() => {
            model.current = bench();
            setDriven(false);
            setStep(0);
            refresh();
          }}
          meter={
            <>
              <span>{step === 4 && !driven ? 'Swinging' : caption}</span>
              <strong>{driven ? 'Nail in the wood' : 'Nail raised'}</strong>
            </>
          }
        >
          <DiagramSvg viewBox="0 0 620 460" label={caption} description={explanation}>
            <g ref={tool} transform="translate(181 204) rotate(31)">
              {(step === 1 || step === 2) && (
                <g className={step === 1 ? 'outline' : 'blueprint'}>
                  <HammerOutline steady={step === 2} />
                </g>
              )}
              <g className="solid" ref={solid}>
                <Hammer live />
              </g>
            </g>
          </DiagramSvg>
        </Figure>
      }
    >
      <div className="bench-story" aria-live="polite" aria-atomic="true">
        <div className="progress mono">
          <span>{step === 0 ? 'The assignment' : `Step ${step} of 5`}</span>
          <span aria-hidden="true">
            {[1, 2, 3, 4, 5].map((i) => (
              <i key={i} className={i <= step ? 'filled' : ''} />
            ))}
          </span>
        </div>
        <p className="prompt">{title}</p>
        <p>{explanation}</p>
      </div>
      <div className="controls">
        {released ? (
          <a
            ref={nextLesson}
            className="action primary"
            href={'#' + divePath + '&lesson=anchor-line'}
            data-academy-section="anchor-line"
          >
            {action}
            {arrow}
          </a>
        ) : (
          <button type="button" className="action primary" onClick={advance}>
            {action}
            {arrow}
          </button>
        )}
      </div>
    </Plate>
  );
}
