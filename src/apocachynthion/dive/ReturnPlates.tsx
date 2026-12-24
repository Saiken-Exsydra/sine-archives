import { useRef, useState } from 'react';
import { PublicationImage } from '../../images/publication';
import { useLocale } from '../../site';
import { syncRelations } from '../synchronization';
import { lessonCopy } from './lesson-copy';
import { approach, bands, blocked, clamp, harmonic, weighted, type Contact } from './engraving';
import { Choices, Figure, Note, Plate, useCutaway, useDrag } from './Folio';

function descent() {
  return { amount: 0.26, goal: 0.26, speed: 0, stress: 0, origin: 0 };
}

const returns = {
  drifting: [
    'John is holding the hammer',
    'He can still tell which way is up. Try climbing while he keeps the hammer real. Can he do both at once?',
  ],
  slipping: [
    'Still slipping',
    'Keeping the hammer real takes all his strength. He slips deeper with every pull. Release the hammer to close the route.',
  ],
  released: [
    'The pull eases',
    'John closes the route. The hammer vanishes, and he can feel the line leading up. Try climbing again. This time he can put all his strength into it.',
  ],
  recovered: [
    'Back at the surface',
    'John found his way back on his own. But what if he’d let go of the hammer and still couldn’t find the surface?',
  ],
};

export function Sinking() {
  const locale = useLocale();
  const [state, setState] = useState<keyof typeof returns>('drifting');
  const won = state === 'recovered',
    free = won || state === 'released';
  const line = useRef(descent());
  const { canvas, refresh } = useCutaway('#1011153d', (c, w, h, dt, t, reduced) => {
    const m = line.current;
    if (!free) {
      m.speed = Math.min(0.45, m.speed + dt * 0.31);
      m.goal = reduced ? 0.86 : Math.min(0.86, m.goal + dt * m.speed);
    }
    m.stress = reduced ? 0 : Math.max(0, m.stress - dt * 1.1);
    m.amount = reduced ? m.goal : approach(m.amount, m.goal, m.stress > 0 ? 19 : 8, dt);
    weighted(c, w, h, m.amount * h, t, free, won, m.stress);
  });
  function climb(target: number) {
    if (won) return;
    const m = line.current;
    if (!free) {
      m.speed = 0.68;
      m.goal = Math.min(0.86, m.goal + 0.12);
      m.stress = 1;
      setState('slipping');
    } else {
      m.goal = Math.min(m.goal, target);
      if (m.goal <= 0.115) {
        m.goal = 0.09;
        setState('recovered');
      }
    }
    refresh();
  }
  const drag = useDrag(
    (p, from) => {
      const change = from.y - p.y;
      if (change > 0.018) climb(line.current.origin - change * 1.4);
    },
    () => {
      line.current.origin = line.current.goal;
    },
  );
  return (
    <Plate
      id="sinking"
      title="Sinking"
      index="IV"
      subject="Finding the way back"
      light={0.86}
      mood={1}
      figure={
        <Figure
          title="The weighted Anchor Line"
          className="inkcut"
          {...drag}
          canvas={canvas}
          data-sinking-state={state}
          reset={() => {
            line.current = descent();
            setState('drifting');
            refresh();
          }}
          meter={
            <span>{won ? 'Back at the surface' : free ? 'Hammer released' : 'John can still feel the way up'}</span>
          }
        />
      }
    >
      <p>
        {locale === 'en'
          ? 'Now, back to the hammer. Imagine John Dives again and feels the handle settle into his palm. He means to stay near the surface, but he keeps slipping deeper and deeper. That’s Sinking.'
          : lessonCopy[locale].sinking}
      </p>
      {locale === 'en' && (
        <p>The floor drops away. His Anchor Line feels like a heavy chain dragging him down.</p>
      )}
      <Note title={returns[state][0]}>{returns[state][1]}</Note>
      <div className="controls sine-toggles" role="group" aria-label="John’s ascent">
        <button type="button" aria-pressed={!free} onClick={() => { setState('released'); refresh(); }} disabled={free}>
          {free ? 'Hammer released' : 'Release the hammer'}
        </button>
        <button type="button" disabled={won} onClick={() => climb(0.09)}>
          {locale === 'en' ? 'Climb' : 'Subir'}
        </button>
      </div>
      <div className="hint">{won ? 'Reset to try the descent again.' : 'Drag the anchor up or choose Climb.'}</div>
      <details className="explanation">
        <summary className="more mono">What pulled him down?</summary>
        <p>
          Stretching too far from an Anchor can lead to Overreach. Sometimes a Redactor slips deeper without
          choosing to. That sudden slip is an Uncontrolled Depth Drop. If the pull keeps carrying them down, they’re
          Sinking.
        </p>
      </details>
    </Plate>
  );
}

export function Synchronization() {
  const locale = useLocale();
  const relations = syncRelations[locale];
  const [mode, setMode] = useState(0),
    [phase, setPhase] = useState(0),
    [goal, setGoal] = useState(0.33);
  const motion = useRef({ amount: 0.33, origin: 0 });
  const glyph = useRef<HTMLDivElement>(null);
  const relation = relations[mode];
  const sinking = goal > 0.72;
  const body = {
    correspondence: phase
      ? 'The rhythms clash. John feels waves hitting him from two directions at once. That chop can make him Sink even though his teacher’s line never touches his.'
      : 'John feels a low hum beside his own. As his teacher matches his rhythm, John feels steadier, like a swimmer in someone else’s slipstream. Their Anchor Lines stay separate.',
    interrelation: sinking
      ? 'John slips. His teacher feels the same downward pull and goes down with him. Their lines have twisted together so tightly that they share the same way back.'
      : 'In rare cases, the two lines twist together. John feels a tug on his teacher’s line as if it were his own. Either can climb the other’s line. If one Sinks or Drowns, both go down.',
    convergence:
      'His teacher deliberately clips onto John’s line. John feels the crisp click of a carabiner on a taut wire. A pulse marks a rung toward the surface, then another. John still has to climb each one.',
  }[relation.id];
  const { canvas } = useCutaway('#101115c7', (c, w, h, dt, t, reduced) => {
    const m = motion.current;
    m.amount = reduced ? goal : approach(m.amount, goal, 8, dt);
    const y = harmonic(c, w, h, t, mode, !!phase, m.amount);
    if (glyph.current) glyph.current.style.top = y + 'px';
  });
  const drag = useDrag(
    (p, from) => setGoal(clamp(motion.current.origin + (p.y - from.y) * 1.9)),
    () => {
      motion.current.origin = goal;
    },
  );
  const choose = (i: number) => {
    setMode(i);
    setPhase(0);
    setGoal(0.33);
  };
  const reading =
    mode === 1
      ? sinking
        ? 'Both are sinking'
        : 'One way back for both'
      : mode === 2
        ? 'A guide points up'
        : phase
          ? 'Clashing rhythms'
          : 'Matching rhythms';
  return (
    <Plate
      id="synchronization"
      index="VI"
      title={locale === 'en' ? 'Can his teacher pull him out?' : 'Sincronização'}
      subject="Synchronization"
      light={0.94}
      mood={2}
      figure={
        <Figure
          title={relation.name}
          className={'inkcut ' + (mode === 1 ? '' : 'fixed')}
          canvas={canvas}
          data-sync-stage={relation.id}
          {...(mode === 1 ? drag : {})}
          reset={() => choose(0)}
          meter={<span>{reading}</span>}
        >
          <div className="folio-glyph" ref={glyph}>
            <PublicationImage asset={relation.asset} alt="" sizes="340px" className="academy-monochrome-mark" />
          </div>
        </Figure>
      }
    >
      <p>
        John’s teacher Dives in after him. A Synchronizer’s signal is like a light on a ladder. It shows John
        the next rung. It can’t lift him onto it, and he can’t climb while he’s Drowning.
      </p>
      <p>When one Dive affects another, it’s called synchronization. How does that feel to John?</p>
      <div className="relations sine-toggles" role="group" aria-label="Synchronization relation">
        {relations.map((r, i) => (
          <button type="button" key={r.id} aria-pressed={mode === i} onClick={() => choose(i)}>
            <PublicationImage asset={r.asset} alt="" sizes="56px" className="academy-monochrome-mark" />
            {locale === 'en' ? ['Side by side', 'Linked', 'Guided'][i] : r.name}
          </button>
        ))}
      </div>
      <Note title={relation.name}>{locale === 'pt-br' && !phase ? relation.summary : body}</Note>
      {mode === 0 && (
        <Choices label="Phase" current={phase} choose={setPhase} options={['In rhythm', 'Out of rhythm']} />
      )}
      {mode === 1 && (
        <div className="controls sine-toggles" role="group" aria-label="Shared Anchor Line">
          <button type="button" aria-pressed={sinking} onClick={() => setGoal(1)}>
            Sink together
          </button>
          <button type="button" aria-pressed={goal === 0} onClick={() => setGoal(0)}>
            Climb together
          </button>
        </div>
      )}
      <div className="hint">
        {
          [
            'Change the rhythm. What happens to John’s balance?',
            'Drag John down and watch what happens to his teacher.',
            'Watch the pulses travel up. Does John move with them?',
          ][mode]
        }
      </div>
    </Plate>
  );
}

const deepBand = 1;
type Ascent = 'trapped' | 'blocked' | 'resurfacing';

function ContactNote({ contact, ascent }: { contact: Contact; ascent: Ascent }) {
  if (ascent === 'resurfacing') {
    return (
      <Note title="The climb is John’s">
        A pulse cuts through the dark. John reaches for it. His teacher can show him which way is up, but every
        step back to the surface depends on John.
      </Note>
    );
  }
  if (ascent === 'blocked') {
    return (
      <Note title={contact === 'stable' ? 'Still trapped' : 'The ceiling holds'}>
        John kicks against empty darkness. He reaches up and feels both palms press against an invisible ceiling
        of ice.{' '}
        {contact === 'stable'
          ? 'His teacher’s signal points up, but it can’t carry him through.'
          : 'The cold wire drags him back down.'}
      </Note>
    );
  }
  if (contact === 'stable') {
    return (
      <Note title="The guide is connected">
        John feels a sharp click as his teacher clips onto his line. Each pulse points toward the surface.
        This is Convergence. Can John follow the signal?
      </Note>
    );
  }
  return (
    <Note title="Hostile contact">
      John sinks deeper than he meant to. He feels a tug in his mind. <em>Something’s down here with him.</em>{' '}
      Before he can call for help, a wire pulls tight, violently cold and heavy.
    </Note>
  );
}

export function Drowning() {
  const locale = useLocale();
  const [band, setBand] = useState(deepBand),
    [contact, setContact] = useState<Contact>('hostile'),
    [ascent, setAscent] = useState<Ascent>('trapped');
  const guided = contact === 'stable';
  const resurfacing = ascent === 'resurfacing';
  const ceiling = 0.22 + band * 0.115;
  const line = useRef({ amount: ceiling + 0.39, stress: 0, lock: 1, dragging: false, light: 0 });
  const { canvas, refresh } = useCutaway('transparent', (c, w, h, dt, t, reduced) => {
    const m = line.current;
    if (!m.dragging && !reduced) m.stress = Math.max(0, m.stress - dt * 1.1);
    m.lock = reduced ? 1 : Math.min(1, m.lock + dt * 3.8);
    m.light = reduced ? +resurfacing : approach(m.light, +resurfacing, 5, dt);
    const distance = contact === 'hostile' ? 0.39 : 0.32;
    const target = ceiling + (m.stress >= 0.48 ? 0.029 : distance - m.light * 0.17);
    m.amount = reduced ? target : approach(m.amount, target, m.stress > 0 ? 19 : 8, dt);
    blocked(c, w, h, Math.max(m.amount, ceiling + 0.029) * h, ceiling * h, t, contact, m.stress, m.lock, m.light);
  });
  function change(nextBand: number, nextContact: Contact = contact) {
    setBand(nextBand);
    setContact(nextContact);
    setAscent('trapped');
    line.current.stress = 0;
    if (nextContact !== contact) line.current.lock = 0;
    refresh();
  }
  function attempt() {
    line.current.stress = 1;
    setAscent('blocked');
    refresh();
  }
  function resurface() {
    line.current.stress = 0;
    setAscent('resurfacing');
    refresh();
  }
  const drag = useDrag(
    (p, from) => {
      if (from.y - p.y > 0.018) {
        line.current.dragging = true;
        attempt();
      }
    },
    undefined,
    () => {
      line.current.dragging = false;
    },
  );
  const status = ascent === 'resurfacing' ? 'Following the signal'
    : ascent === 'blocked' ? 'Still trapped'
    : guided ? 'Guide connected' : 'Directed capture';
  return (
    <Plate
      id="drowning"
      index="V"
      title="Drowning"
      subject="When the way up is lost"
      light={0.9}
      mood={1.5}
      figure={
        <Figure
          title="A slack Anchor Line below an unyielding ceiling of ice"
          className="inkcut"
          {...drag}
          canvas={canvas}
          reset={() => change(deepBand, 'hostile')}
          data-drowning-state={ascent}
          data-drowning-band={bands[band].toLowerCase()}
          data-contact={contact}
          meter={<span>{bands[band]} · {status}</span>}
        />
      }
    >
      <ContactNote contact={contact} ascent={ascent} />
      <div className="contact-status" role="status" aria-label="Contact">
        <span aria-hidden={guided}>Hostile contact</span>
        <span aria-hidden={!guided}>Stable contact</span>
      </div>
      <p>
        {resurfacing
          ? 'Neither of them is safe yet. Whatever is down there with them can still pull them both deeper. Even with his teacher beside him, John has no guarantee of escape.'
          : guided
          ? 'As his Synchronizer, John’s teacher can connect to his Anchor Line and tell him, “Hey, this way is up.” Even then, there’s no guarantee John can swim back to the surface and leave the Dive. There are no recorded survivors of Drowning.'
          : locale === 'en'
          ? 'John lets go of the hammer and tries to swim up. His Anchor Line hangs slack. He stops floating and loses all sense of up. He can’t climb out on his own. That’s Drowning. It can happen at any depth.'
          : lessonCopy[locale].drowning}
      </p>
      <Choices label="Choose a depth" current={band} choose={change} options={bands} />
      <div className="controls sine-toggles" role="group" aria-label="Ascent and guidance">
        <button type="button" onClick={attempt}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 22V3M5 10l7-7 7 7M5 17l7-7 7 7" />
          </svg>
          {locale === 'en' ? 'Try to climb' : 'Tentar subir'}
        </button>
        <button type="button" aria-pressed={guided} onClick={() => change(band, guided ? 'hostile' : 'stable')}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 8l4 4-4 4-4-4ZM6 6a8.5 8.5 0 0 0 0 12M18 6a8.5 8.5 0 0 1 0 12M1 12h7m8 0h7" />
          </svg>
          {guided ? 'Disconnect guide' : 'Call Synchronizer'}
        </button>
        {guided && (
          <button type="button" aria-pressed={resurfacing} onClick={resurface} disabled={resurfacing}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 17V2M6 8l6-6 6 6M1 15h7m8 0h7M2 20h20" />
            </svg>
            Resurface
          </button>
        )}
      </div>
      {(!guided || resurfacing) && (
        <div className="hint">No full recovery from Drowning has been confirmed.</div>
      )}
    </Plate>
  );
}
