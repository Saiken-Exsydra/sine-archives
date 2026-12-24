import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../../site';
import { bandToTone, useDiveAtmosphere } from '../illustrations/dive-atmosphere';
import { approach, bands, clamp, plumb } from './engraving';
import { Choices, Figure, Note, Plate, useCutaway, useDrag } from './Folio';
import { lessonCopy } from './lesson-copy';

const strata = [
  {
    depth: 17,
    concept: 'How can he warm it?',
    pressure: 'Light pressure',
    kind: 'Thermal diffusion',
    answer: 'Heat is already spreading from John’s palms through the cup and into the cold coffee. A Shallow Dive is enough to help it spread faster. As the coffee warms, his hands cool.',
    feel: 'He feels a cool pressure behind his ears and breastbone. If he lets go, he floats back up.',
  },
  {
    depth: 50,
    concept: 'Why do his hands cool?',
    pressure: 'Heavy pressure',
    kind: 'Thermodynamics',
    answer: 'Heat flows from warmer things to cooler ones. If the coffee were hot, it would warm his hands instead. Reaching the laws that govern this exchange is overkill for one cup.',
    feel: 'The pressure closes in. His pulse slows. Sound stretches and fades. Something shifts in the dark. Was that a current?',
  },
  {
    depth: 84,
    concept: 'What does “warmer” mean?',
    pressure: 'Like black glass',
    kind: 'Temperature',
    answer: 'When John says his hands are warmer than the coffee, he’s comparing two temperatures. Here he reaches temperature itself, the very idea of hot and cold.',
    feel: 'The pressure feels like cold, almost solid black glass. Time seems to slow. If he rushes back up, he risks vertigo, static in his ears and trouble thinking.',
  },
];
const names = bands.map((b) => b + ' Dive');
export function DepthLesson() {
  const locale = useLocale(),
    pt = locale === 'pt-br';
  const [depth, setDepth] = useState(17);
  const motion = useRef({ d: 0.17, vy: 0, lean: 0, angle: 0 });
  const atmosphere = useDiveAtmosphere();
  const band = depth === 0 ? -1 : Math.min(2, Math.floor(depth * 0.03)),
    tone = bandToTone(band);
  const name = depth === 0 ? (pt ? 'Superfície' : 'Surface') : names[band];
  const reading =
    band === -1
      ? {
          concept: 'Where should he start?',
          kind: 'Surface',
          pressure: 'At rest',
          answer: 'John wraps both hands around the cup. The coffee has gone cold. Try a Shallow Dive first.',
          feel: '',
        }
      : strata[band];
  useEffect(() => {
    atmosphere?.setState({ tone, mood: Math.max(0, band) });
  }, [atmosphere, band, tone]);
  const { canvas, refresh } = useCutaway('transparent', (c, w, h, dt, t, reduced) => {
    const m = motion.current;
    m.vy = (m.vy + (depth / 100 - m.d) * 108 * dt) * Math.exp(-15 * dt);
    m.d = reduced ? depth / 100 : clamp(m.d + m.vy * dt);
    m.angle = reduced ? 0 : approach(m.angle, -m.lean * 0.045 + m.vy * 0.043, 7, dt);
    plumb(c, w, h, t, m.d, m.lean, m.angle);
  });
  function pull({ x, y }: { x: number; y: number }) {
    motion.current.lean = clamp((x - 0.5) * 14, -4, 4);
    setDepth(Math.round(100 * clamp((y - 0.14) / 0.75)));
    refresh();
  }
  const drag = useDrag(pull, pull, () => {
    motion.current.lean = 0;
    refresh();
  });
  return (
    <Plate
      id="depth"
      index="III"
      subject="Depth"
      title={pt ? lessonCopy[locale].depthTitle : 'How deep is enough?'}
      light={0.74}
      figure={
        <Figure
          title="How depth changes the Dive"
          className="inkcut dive-depth-figure"
          data-depth-tone={tone}
          {...drag}
          canvas={canvas}
          meter={
            <>
              <span>{name}</span>
              <strong>{reading.pressure}</strong>
            </>
          }
          reset={() => {
            motion.current = { d: 0.17, vy: 0, angle: 0, lean: 0 };
            setDepth(17);
            refresh();
          }}
        >
          <input
            type="range"
            min={0}
            max={100}
            value={depth}
            aria-label="Anchor depth"
            aria-orientation="vertical"
            aria-valuetext={name}
            onChange={(e) => setDepth(e.target.valueAsNumber)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                setDepth(clamp(depth + (e.key === 'ArrowDown' ? 5 : -5), 0, 100));
              }
            }}
          />
        </Figure>
      }
    >
      <p>
        Now, what if John wanted to warm up a cup of coffee in his hands? Each step down lets him ask a more
        fundamental question about heat. It also puts him under more pressure.
      </p>
      <details className="explanation">
        <summary className="more mono">Why does it feel like water?</summary>
        <p>
          There’s no water. John’s body has no sense for the pressure of a Dive, so he feels it as weight, muffled
          sound, drag and the urge to breathe. The Academy calls the source of that pressure recursive compression
          against Page grammar.
        </p>
        <p>
          In a Deep Dive, John can feel something move nearby without knowing whether it’s a current or a presence.
          That unease is called depth-apprehension. In an Abyssal Dive, he has to draw himself into a hard little
          core to withstand the pressure. The shock of coming up too fast is called decompression recoil.
        </p>
      </details>
      <div className="hint">Reach goes sideways. Drag the anchor down to explore Depth.</div>
      <Choices label="Dive Depth" options={names} current={band} choose={(i) => setDepth(strata[i].depth)} />
      <Note title={reading.kind} concept={reading.concept}>
        {reading.answer}
        {reading.feel && <span className="sensation">{reading.feel}</span>}
      </Note>
    </Plate>
  );
}
