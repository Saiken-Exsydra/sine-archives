import { useEffect, useLayoutEffect, useRef, type CSSProperties, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { AnimatePresence, m, useIsPresent, type Variants } from 'motion/react';
import { PublicationImage } from '../images/publication';
import { motionTokens, useMotionPreference } from '../motion/system';
import { academyPath, divePath, type AcademyView, type DiveLessonId } from '../navigation';
import { ArchiveUtilities, SkipLink, useLocale } from '../site';
import { Library, preloadLibrary } from './library/Library';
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
    name: 'The Apocachynthion', grandIndex: 'Grand Index', back: 'Return to the Threshold',
    subtitle: 'An introduction to the art of routing reality.',
    dive: 'The Dive', descend: 'Descend to understand',
    instruments: 'Instruments of Redactory',
    library: 'The Library', libraryLink: 'Library', libraryBack: 'Back',
    scrollCue: 'Scroll to descend',
    instrumentsNote: 'Follow the first hammer exercise in the Dive.',
    navigation: 'Explore the Apocachynthion',
  },
  'pt-br': {
    name: 'O Apocachynthion', grandIndex: 'Grande índice', back: 'Voltar ao Limiar',
    subtitle: 'Uma introdução à arte de rotear a realidade.',
    dive: 'O Dive', descend: 'Desça para entender',
    instruments: 'Instrumentos de Redactory',
    library: 'A Biblioteca', libraryLink: 'Biblioteca', libraryBack: 'Voltar',
    scrollCue: 'Role para descer',
    instrumentsNote: 'Acompanhe o primeiro exercício com o martelo no Dive.',
    navigation: 'Explore o Apocachynthion',
  },
};
type Copy = (typeof copy)[keyof typeof copy];

const positions: Record<Room, number> = { instruments: -1, threshold: 0, library: 1 };
type Passage = { distance: number; axis: 'x' | 'y' };
function offsetPassage({ distance, axis }: Passage, direction: number) {
  const offset = `${distance * direction}%`;
  return axis === 'x' ? { x: offset, opacity: 0 } : { y: offset, opacity: 1 };
}
const slide: Variants = {
  enter: (passage: Passage) => offsetPassage(passage, 1),
  visible: { x: '0%', y: '0%', opacity: 1, transition: { duration: motionTokens.settle, ease: motionTokens.ease } },
  exit: (passage: Passage) => ({ ...offsetPassage(passage, -1),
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

function Threshold({ text, active, reduced, surface }: {
  text: Copy; active: boolean; reduced: boolean; surface: RefObject<HTMLDivElement | null>;
}) {
  return <>
    <section className="academy-chamber" aria-labelledby="academy-title">
      <div className="academy-identity">
        <div className="academy-crest">
          <PublicationImage asset="apocachynthion-emblem" alt="" sizes="(max-width: 760px) 46vw, 222px"
            loading="eager" fetchPriority="high" data-passage-emblem="redactory" />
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
    <Dive title={text.dive} scrollCue={text.scrollCue} active={active} reduced={reduced} surface={surface}
      returnLink={<PassageLink to="threshold" direction="up">{text.back}</PassageLink>} />
  </>;
}

function Instruments({ text }: { text: Copy }) {
  return <section className="academy-instruments" aria-labelledby="academy-instruments-title">
    <div className="academy-instruments-copy">
      <h1 id="academy-instruments-title" className="academy-title" tabIndex={-1} data-academy-heading>{text.instruments}</h1>
      <p className="academy-subtitle">{text.instrumentsNote}</p>
      <nav aria-label={text.navigation}>
        <PassageLink to="dive" direction="down">{text.dive}</PassageLink>
        <PassageLink to="threshold" direction="right">{text.back}</PassageLink>
      </nav>
    </div>
  </section>;
}

function Chamber({ room, section, text, passage, reduced, publicationId }: {
  publicationId?: string; room: Room; section: Section; text: Copy; passage: Passage; reduced: boolean;
}) {
  const active = useIsPresent();
  const surface = useRef<HTMLDivElement>(null);
  const requestedScroll = useRef<Section | null>(null);

  function showSection(target: Section, smooth: boolean) {
    const area = surface.current!;
    const stop = target === 'threshold' ? null : area.querySelector<HTMLElement>(
      target === 'dive' ? '[data-academy-dive]' : `[data-dive-lesson="${target}"]`);
    const heading = stop ? stop.querySelector<HTMLElement>('h2, h3, h4, [data-dive-focus]')
      : area.querySelector<HTMLElement>('[data-academy-heading]');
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
    custom={passage} variants={slide} initial={reduced ? false : 'enter'} animate="visible" exit={reduced ? undefined : 'exit'}>
    {room === 'threshold' ? <Threshold text={text} active={active} reduced={reduced} surface={surface} /> : room === 'library' ? <Library name={text.library} documentId={publicationId} navigation={
      <nav aria-label={text.navigation}>
        <PassageLink to="threshold" direction="left">{text.libraryBack}</PassageLink>
      </nav>}/> : <Instruments text={text} />}
  </m.div>;
}

export function Apocachynthion({ view, publicationId }: { view: AcademyView; publicationId?: string }) {
  const locale = useLocale();
  const text = copy[locale];
  const reduced = useMotionPreference();
  const section = view === 'instruments' || view === 'library' ? 'threshold' : view;
  const room = view === 'instruments' || view === 'library' ? view : 'threshold';
  const previous = useRef<Room>(room);
  const chamberKey = publicationId ? `library/${publicationId}` : room;
  const withinLibrary = room === 'library' && previous.current === 'library';
  const libraryPassage = room === 'library' || previous.current === 'library';
  const passage: Passage = {
    distance: withinLibrary
      ? (publicationId ? 100 : -100)
      : Math.sign(positions[room] - positions[previous.current]) * (libraryPassage ? 18 : 14),
    axis: withinLibrary ? 'y' : 'x',
  };

  useLayoutEffect(() => { previous.current = room; }, [room]);
  useEffect(() => {
    if (room === 'threshold') preloadLibrary(locale);
  }, [room, locale]);
  useLayoutEffect(() => {
    document.title = view === 'threshold' ? `Redactory · ${text.name}` : `${text[room === 'threshold' ? 'dive' : room]} · Redactory`;
  }, [view, room, text]);

  return <div className="academy" style={{ '--settle': motionTokens.settle + 's' } as CSSProperties}>
    <SkipLink />
    {room !== 'library' && <div className="academy-utilities">
      <a className="academy-systems pearl-interaction" href="#archive-index"><span className="academy-arrow" aria-hidden="true" />
        <span className="pearl-text">{text.grandIndex}</span></a>
      <ArchiveUtilities />
    </div>}
    <main className="academy-stage">
      <AnimatePresence initial={false} custom={passage}>
        <Chamber key={chamberKey} room={room} publicationId={publicationId} section={section} text={text}
          passage={passage} reduced={reduced} />
      </AnimatePresence>
    </main>
  </div>;
}
