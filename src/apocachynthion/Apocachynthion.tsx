import { useLayoutEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { AnimatePresence, m, useIsPresent, type Variants } from 'motion/react';
import { PublicationImage } from '../images/publication';
import { motionTokens, useMotionPreference } from '../motion/system';
import { academyPath, divePath, type AcademyView, type DiveLessonId } from '../navigation';
import { LanguageSelector, SkipLink, useLocale } from '../site';
import { Dive } from './dive/Dive';
import './apocachynthion.css';

type Room = 'threshold' | 'instruments' | 'library';
type Section = 'threshold' | 'dive' | DiveLessonId;

const hrefs: Record<Room | 'dive', string> = {
  threshold: `#${academyPath}`,
  dive: `#${divePath}`,
  instruments: `#${academyPath}/instruments`,
  library: `#${academyPath}/library`,
};

const copy = {
  en: {
    name: 'The Apocachynthion', systems: 'Systems', back: 'Return to the Threshold',
    subtitle: 'An introduction to the art of routing reality.',
    dive: 'The Dive', descend: 'Descend to understand',
    instruments: 'Instruments of Redactory',
    library: 'The Apocachynthion Library', libraryLink: 'Library',
    scrollCue: 'Scroll to descend',
    instrumentsNote: 'Examinations of the apparatus of Redactory are in preparation.',
    libraryNote: 'The Library’s reference material is in preparation.',
    navigation: 'Explore the Apocachynthion',
  },
  'pt-br': {
    name: 'O Apocachynthion', systems: 'Sistemas', back: 'Voltar ao Limiar',
    subtitle: 'Uma introdução à arte de rotear a realidade.',
    dive: 'O Dive', descend: 'Desça para entender',
    instruments: 'Instrumentos de Redactory',
    library: 'Biblioteca do Apocachynthion', libraryLink: 'Biblioteca',
    scrollCue: 'Role para descer',
    instrumentsNote: 'Os exames dos aparatos de Redactory estão em preparação.',
    libraryNote: 'O material de consulta da Biblioteca está em preparação.',
    navigation: 'Explore o Apocachynthion',
  },
};
type Copy = (typeof copy)[keyof typeof copy];

const positions: Record<Room, number> = { instruments: -1, threshold: 0, library: 1 };
const slide: Variants = {
  enter: (direction: number) => ({ x: `${direction * 14}%`, opacity: 0 }),
  visible: { x: '0%', opacity: 1, transition: { duration: motionTokens.settle, ease: motionTokens.ease } },
  exit: (direction: number) => ({ x: `${direction * -14}%`, opacity: 0,
    transition: { duration: motionTokens.settle, ease: motionTokens.ease } }),
};

function PassageLink({ to, direction, children, description }: {
  to: keyof typeof hrefs; direction: 'left' | 'right' | 'down' | 'up'; children: ReactNode; description?: string;
}) {
  return <a className={`academy-link academy-link--${direction} pearl-interaction`} href={hrefs[to]}
    data-academy-section={to === 'dive' || to === 'threshold' ? to : undefined}>
    <span className="academy-arrow" aria-hidden="true" />
    <span className="academy-link-copy">
      <span className="academy-link-label pearl-text">{children}</span>
      {description && <span className="academy-link-note">{description}</span>}
    </span>
  </a>;
}

function Threshold({ text, active, reduced }: { text: Copy; active: boolean; reduced: boolean }) {
  return <>
    <section className="academy-chamber" aria-labelledby="academy-title">
      <div className="academy-identity">
        <div className="academy-crest">
          <PublicationImage asset="apocachynthion-emblem" alt="" sizes="(max-width: 760px) 46vw, 222px"
            loading="eager" fetchPriority="high" data-passage-emblem="" />
        </div>
        <p className="academy-inscription">{text.name}</p>
        <h1 id="academy-title" className="academy-title" tabIndex={-1} data-academy-heading>Redactory</h1>
        <p className="academy-subtitle">{text.subtitle}</p>
      </div>
      <nav className="academy-directions" aria-label={text.navigation}>
        <PassageLink to="dive" direction="down" description={text.descend}>{text.dive}</PassageLink>
        <PassageLink to="instruments" direction="left">{text.instruments}</PassageLink>
        <PassageLink to="library" direction="right">{text.libraryLink}</PassageLink>
      </nav>
    </section>
    <Dive title={text.dive} scrollCue={text.scrollCue} active={active} reduced={reduced}
      returnLink={<PassageLink to="threshold" direction="up">{text.back}</PassageLink>} />
  </>;
}

function AdjacentRoom({ room, text }: { room: Exclude<Room, 'threshold'>; text: Copy }) {
  const instruments = room === 'instruments';
  return <section className="academy-annex" aria-labelledby={`academy-${room}-title`}>
    <div className="academy-annex-motif" aria-hidden="true" />
    <div className="academy-annex-copy">
      <p className="academy-inscription">{text.name}</p>
      <h1 id={`academy-${room}-title`} className="academy-title" tabIndex={-1} data-academy-heading>{text[room]}</h1>
      <p className="academy-subtitle">{instruments ? text.instrumentsNote : text.libraryNote}</p>
      <nav aria-label={text.navigation} className="academy-annex-links">
        <PassageLink to="threshold" direction={instruments ? 'right' : 'left'}>{text.back}</PassageLink>
        <PassageLink to={instruments ? 'library' : 'instruments'} direction={instruments ? 'right' : 'left'}>
          {instruments ? text.library : text.instruments}
        </PassageLink>
        <PassageLink to="dive" direction="down">{text.dive}</PassageLink>
      </nav>
    </div>
  </section>;
}

function Chamber({ room, section, text, direction, reduced }: {
  room: Room; section: Section; text: Copy; direction: number; reduced: boolean;
}) {
  const active = useIsPresent();
  const surface = useRef<HTMLDivElement>(null);
  const requestedScroll = useRef<Section | null>(null);

  function showSection(target: Section, smooth: boolean) {
    const area = surface.current!;
    const stop = target === 'threshold' ? null : area.querySelector<HTMLElement>(
      target === 'dive' ? '[data-academy-dive]' : `[data-dive-lesson="${target}"]`);
    const heading = stop ? stop.querySelector<HTMLElement>('h2, h3') : area.querySelector<HTMLElement>('[data-academy-heading]');
    const inset = stop ? Number.parseFloat(getComputedStyle(stop).scrollMarginTop) || 0 : 0;
    const top = stop ? area.scrollTop + stop.getBoundingClientRect().top - area.getBoundingClientRect().top - inset : 0;
    heading?.focus({ preventScroll: true });
    area.scrollTo({ top, behavior: smooth && !reduced ? 'smooth' : 'instant' });
  }

  useLayoutEffect(() => {
    if (active) showSection(section, requestedScroll.current === section);
    requestedScroll.current = null;
  }, [section, active]);

  function followSection(event: MouseEvent<HTMLElement>) {
    if (room !== 'threshold' || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest<HTMLElement>('[data-academy-section]');
    const target = link?.dataset.academySection as Section | undefined;
    if (!target) return;
    if (target === section) {
      event.preventDefault();
      showSection(target, true);
    } else {
      requestedScroll.current = target;
    }
  }

  return <m.div ref={surface} id={active ? 'reading' : undefined} tabIndex={-1} className="academy-room"
    data-room={room} data-active={active} inert={!active} onClick={followSection}
    custom={direction} variants={slide} initial={reduced ? false : 'enter'} animate="visible" exit={reduced ? undefined : 'exit'}>
    {room === 'threshold' ? <Threshold text={text} active={active} reduced={reduced} /> : <AdjacentRoom room={room} text={text} />}
  </m.div>;
}

export function Apocachynthion({ view }: { view: AcademyView }) {
  const text = copy[useLocale()];
  const reduced = useMotionPreference();
  const section = view === 'instruments' || view === 'library' ? 'threshold' : view;
  const room = view === 'instruments' || view === 'library' ? view : 'threshold';
  const previous = useRef<Room>(room);
  const direction = Math.sign(positions[room] - positions[previous.current]);

  useLayoutEffect(() => { previous.current = room; }, [room]);
  useLayoutEffect(() => {
    document.title = view === 'threshold' ? `Redactory · ${text.name}` : `${text[room === 'threshold' ? 'dive' : room]} · Redactory`;
  }, [view, room, text]);

  return <div className="academy">
    <SkipLink />
    <div className="academy-utilities">
      <a className="academy-systems pearl-interaction" href="#/systems"><span className="academy-arrow" aria-hidden="true" />
        <span className="pearl-text">{text.systems}</span></a>
      <LanguageSelector />
    </div>
    <main className="academy-stage">
      <AnimatePresence initial={false} custom={direction}>
        <Chamber key={room} room={room} section={section} text={text}
          direction={direction} reduced={reduced} />
      </AnimatePresence>
    </main>
  </div>;
}
