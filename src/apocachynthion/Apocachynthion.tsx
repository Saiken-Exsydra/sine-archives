import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { AnimatePresence, m, useIsPresent, type Variants } from 'motion/react';
import { usePublishFrameState } from '../chrome/frameState';
import { SiNECalibratedRule, SiNERegistrationMark } from '../chrome/markers';
import { catalog } from '../content/library';
import { PublicationImage } from '../images/publication';
import { motionTokens, useMotionPreference } from '../motion/system';
import { academyPath, divePath, type AcademyView, type DiveLessonId } from '../navigation';
import { ArchiveUtilities, SkipLink, useLocale } from '../site';
import { Dive } from './dive/Dive';
import { InstrumentsBench } from './instruments/InstrumentsBench';
import { BookCompendium } from './library/BookCompendium';
import { Library, preloadLibrary } from './library/Library';
import './apocachynthion.css';

const wingOrder = ['dive', 'instruments', 'library', 'book'] as const;
type WingId = (typeof wingOrder)[number];
type Room = 'threshold' | Exclude<WingId, 'dive'>;
type Section = 'threshold' | 'dive' | DiveLessonId;

const hrefs: Record<Room | 'dive', string> = {
  threshold: `#${academyPath}`,
  dive: `#${divePath}`,
  instruments: `#${academyPath}/instruments`,
  library: `#${academyPath}/library`,
  book: `#${academyPath}/book`,
};

const copy = {
  en: {
    fileRef: 'REF: SINE-RED-001 · OPEN DOSSIER',
    orientation: 'Redactors call reality the Page. During a mental descent called the Dive, a Redactor can bring an object into being. John makes a hammer and drives a nail. When he stops sustaining the hammer, it vanishes. The nail stays in the wood.',
    diveMeta: 'Follow John through his first lesson.',
    instruments: 'The Point',
    instrumentsMeta: 'Explore a Redactor’s instrument.',
    libraryMeta: (count: number) => 'Read ' + count + ' publications from 1568 IC.',
    book: 'The Book',
    bookMeta: 'Look up a symbol or rank.',
    descendCue: 'Enter the Dive',
    navigation: 'Redactory wings',
    wingNav: 'Redactory wing switcher',
    emblemCaption: 'FIG. 00 // APOCACHYNTHION MARK',
    name: 'The Apocachynthion', grandIndex: 'Grand Index', back: 'Return to the Threshold',
    dive: 'The Dive', library: 'The Library', libraryShort: 'Library',
    roomBack: 'Back', scrollCue: 'Scroll to descend',
  },
  'pt-br': {
    fileRef: 'REF: SINE-RED-001 · DOSSIÊ ABERTO',
    orientation: 'Os Redactors chamam a realidade de Página. Com a Redactory, eles podem dar forma a um objeto durante um mergulho mental, o Dive. John cria um martelo e bate num prego. Quando ele para de sustentar o martelo, a ferramenta some. O prego fica na madeira.',
    diveMeta: 'Acompanhe a primeira aula de John.',
    instruments: 'O Point',
    instrumentsMeta: 'Conheça o instrumento de um Redactor.',
    libraryMeta: (count: number) => count === 1 ? 'Leia uma publicação de 1568 CI.' : 'Leia ' + count + ' publicações de 1568 CI.',
    book: 'O Livro',
    bookMeta: 'Consulte um símbolo ou grau de formação.',
    descendCue: 'Entre no Dive',
    navigation: 'Alas de Redactory',
    wingNav: 'Mudar de ala de Redactory',
    emblemCaption: 'FIG. 00 // EMBLEMA DO APOCACHYNTHION',
    name: 'O Apocachynthion', grandIndex: 'Grande índice', back: 'Voltar ao Limiar',
    dive: 'O Dive', library: 'A Biblioteca', libraryShort: 'Biblioteca',
    roomBack: 'Voltar', scrollCue: 'Role para descer',
  },
};
type Copy = (typeof copy)[keyof typeof copy];
function position(room: Room) {
  return wingOrder.indexOf(room === 'threshold' ? 'dive' : room);
}
type Passage = { distance: number; axis: 'x' | 'y' };
const transition = { duration: motionTokens.settle, ease: motionTokens.ease };
function offsetPassage({ distance, axis }: Passage, direction: number) {
  const offset = String(distance * direction) + '%';
  return axis === 'x' ? { x: offset, transition } : { y: offset, transition };
}
const slide: Variants = {
  enter: (passage: Passage) => offsetPassage(passage, 1),
  visible: { x: '0%', y: '0%', transition },
  exit: (passage: Passage) => offsetPassage(passage, -1),
};

// The rail and the in-page links share one scroll surface, including repeat clicks.
type SectionLink = (event: MouseEvent<HTMLElement>, target: Section) => void;

function PassageLink({
  to,
  direction,
  children,
}: {
  to: keyof typeof hrefs;
  direction: 'left' | 'right' | 'down' | 'up';
  children: ReactNode;
}) {
  return (
    <a
      className={`academy-link academy-link--${direction} pearl-interaction`}
      href={hrefs[to]}
      data-academy-section={to === 'dive' || to === 'threshold' ? to : undefined}
    >
      <span className="academy-arrow" aria-hidden="true" />
      <span className="academy-link-copy">
        <span className="academy-link-label pearl-text">{children}</span>
      </span>
    </a>
  );
}

function RedactoryRail({
  room,
  section,
  text,
  followSection,
}: {
  room: Room;
  section: Section;
  text: Copy;
  followSection: SectionLink;
}) {
  const reduced = useMotionPreference();
  const [inDive, setInDive] = useState(section !== 'threshold');
  const activeWing = room === 'threshold' ? (inDive ? 'dive' : null) : room;

  // Scrolling across the threshold should move the rail without rewriting history.
  useLayoutEffect(() => {
    if (room !== 'threshold') return;
    const surface = document.querySelector<HTMLElement>('#reading.academy-room');
    const dive = surface?.querySelector<HTMLElement>('[data-academy-dive]');
    if (!surface || !dive) return;
    let previous: boolean | undefined;
    const update = () => {
      const visible = surface.scrollTop + surface.clientHeight / 2 >= dive.offsetTop;
      if (visible === previous) return;
      previous = visible;
      setInDive(visible);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(surface);
    observer.observe(dive);
    if (dive.previousElementSibling) observer.observe(dive.previousElementSibling);
    surface.addEventListener('scroll', update, { passive: true });
    return () => {
      surface.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, [room]);

  return (
    <div className="redactory-rail">
      <div className="redactory-rail-left">
        <a className="academy-systems pearl-interaction" href="#archive-index">
          <span className="academy-arrow" aria-hidden="true" />
          <span className="pearl-text">{text.grandIndex}</span>
        </a>
        <a
          className="redactory-rail-crumb pearl-interaction"
          href={hrefs.threshold}
          aria-current={activeWing === null ? 'page' : undefined}
          onClick={(e) => followSection(e, 'threshold')}
        >
          <span className="redactory-rail-sep" aria-hidden="true">/</span>
          <span className="pearl-text">Redactory</span>
        </a>
      </div>

      <nav className="redactory-wing-nav" aria-label={text.wingNav}>
        {wingOrder.map((wing, index) => (
          <a
            key={wing}
            className="redactory-wing-link pearl-interaction"
            href={hrefs[wing]}
            aria-current={activeWing === wing ? 'page' : undefined}
            onClick={wing === 'dive' ? (event) => followSection(event, 'dive') : undefined}
          >
            <span className="redactory-wing-num" aria-hidden="true">0{index + 1}</span>
            <span className="pearl-text">{wing === 'library' ? text.libraryShort : text[wing]}</span>
          </a>
        ))}
        <m.span className="redactory-wing-marker" aria-hidden="true"
          initial={false}
          animate={{ x: String((activeWing ? wingOrder.indexOf(activeWing) : 0) * 100) + '%', opacity: activeWing ? 1 : 0 }}
          transition={{ duration: reduced ? 0 : motionTokens.selection, ease: motionTokens.ease }}
        />
      </nav>

      <div className="redactory-rail-utils">
        <ArchiveUtilities />
      </div>
    </div>
  );
}

function Threshold({
  text,
  active,
  reduced,
  surface,
  libraryCount,
}: {
  text: Copy;
  active: boolean;
  reduced: boolean;
  surface: RefObject<HTMLDivElement | null>;
  libraryCount: number;
}) {
  const descriptions: Record<WingId, string> = {
    dive: text.diveMeta,
    instruments: text.instrumentsMeta,
    library: text.libraryMeta(libraryCount),
    book: text.bookMeta,
  };

  return (
    <>
      <section className="academy-chamber" aria-labelledby="academy-title">
        <div className="redactory-dossier">
          <div className="redactory-dossier-marks" aria-hidden="true">
            <SiNERegistrationMark variant="cross" />
            <SiNERegistrationMark variant="cross" />
          </div>

          <div className="redactory-dossier-head">
            <div className="academy-identity">
              <p className="redactory-file-strip mark-meta">{text.fileRef}</p>
              <p className="academy-inscription">{text.name}</p>
              <h1 id="academy-title" className="academy-title" tabIndex={-1} data-academy-heading>
                Redactory
              </h1>
              <p className="redactory-orientation">{text.orientation}</p>
            </div>

            <figure className="redactory-emblem-plate">
              <SiNERegistrationMark variant="crop" />
              <div className="academy-crest">
                <PublicationImage
                  asset="apocachynthion-emblem-monochrome"
                  className="academy-monochrome-mark"
                  alt=""
                  sizes="(max-width: 760px) 132px, 196px"
                  loading="eager"
                  fetchPriority="high"
                  data-passage-emblem="redactory"
                />
              </div>
              <figcaption className="mark-note">{text.emblemCaption}</figcaption>
            </figure>
          </div>

          <SiNECalibratedRule diamond />

          <nav className="redactory-ledger" aria-label={text.navigation}>
            {wingOrder.map((wing, index) => (
              <a
                key={wing}
                className="redactory-ledger-item pearl-interaction"
                href={hrefs[wing]}
                data-academy-section={wing === 'dive' ? 'dive' : undefined}
                data-wing={wing}
              >
                <span className="redactory-ledger-head">
                  <span className="redactory-ledger-code" aria-hidden="true">0{index + 1} //</span>
                  <span className="redactory-ledger-arrow" aria-hidden="true">{wing === 'dive' ? '↓' : '→'}</span>
                </span>
                <span className="redactory-ledger-title pearl-text">{wing === 'library' ? text.libraryShort : text[wing]}</span>
                <span className="redactory-ledger-meta">{descriptions[wing]}</span>
              </a>
            ))}
          </nav>
        </div>

        <div className="redactory-descend">
          <span className="redactory-descend-stem" aria-hidden="true" />
          <a className="redactory-descend-cue pearl-interaction" href={hrefs.dive} data-academy-section="dive">
            <span className="pearl-text">{text.descendCue}</span>
            <span className="redactory-descend-arrow" aria-hidden="true">↓</span>
          </a>
        </div>
      </section>

      <Dive
        title={text.dive}
        scrollCue={text.scrollCue}
        active={active}
        reduced={reduced}
        surface={surface}
        returnLink={<PassageLink to="threshold" direction="up">{text.back}</PassageLink>}
      />
    </>
  );
}

function Instruments({ text }: { text: Copy }) {
  return (
    <InstrumentsBench
      title={text.instruments}
      backLink={<PassageLink to="threshold" direction="left">{text.roomBack}</PassageLink>}
    />
  );
}

function Book({ text }: { text: Copy }) {
  return (
    <BookCompendium
      title={text.book}
      backLink={<PassageLink to="threshold" direction="left">{text.roomBack}</PassageLink>}
    />
  );
}

function Chamber({
  room,
  section,
  text,
  passage,
  reduced,
  publicationId,
  libraryCount,
  sectionLink,
}: {
  publicationId?: string;
  room: Room;
  section: Section;
  text: Copy;
  passage: Passage;
  reduced: boolean;
  libraryCount: number;
  sectionLink: RefObject<SectionLink | null> | null;
}) {
  const active = useIsPresent();
  const surface = useRef<HTMLDivElement>(null);
  const requestedScroll = useRef<Section | null>(null);

  function showSection(target: Section, smooth: boolean) {
    const area = surface.current;
    if (!area) return;
    const stop =
      target === 'threshold'
        ? null
        : area.querySelector<HTMLElement>(
            target === 'dive' ? '[data-academy-dive]' : `[data-dive-lesson="${target}"]`,
          );
    const heading = stop
      ? stop.querySelector<HTMLElement>('h2, h3, h4, [data-dive-focus]')
      : area.querySelector<HTMLElement>('[data-academy-heading]');
    const inset = stop ? Number.parseFloat(getComputedStyle(stop).scrollMarginTop) || 0 : 0;
    const top = stop ? area.scrollTop + stop.getBoundingClientRect().top - area.getBoundingClientRect().top - inset : 0;
    heading?.focus({ preventScroll: true });
    area.scrollTo({ top, behavior: smooth && !reduced ? 'smooth' : 'instant' });
  }

  useLayoutEffect(() => {
    const smooth = requestedScroll.current === section;
    if (active) showSection(section, smooth);
    requestedScroll.current = null;
    // A direct lesson link can land before the folio fonts finish reflowing
    // earlier plates. Correct its position only if the reader hasn't moved.
    const area = surface.current;
    if (!active || !area || smooth || section === 'threshold' || section === 'dive') return;
    const initialTop = area.scrollTop;
    const heading = document.activeElement;
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (!cancelled && document.activeElement === heading && area.scrollTop === initialTop) {
        showSection(section, false);
      }
    });
    return () => { cancelled = true; };
  }, [section, active]);

  function navigateSection(event: MouseEvent<HTMLElement>, target: Section) {
    if (room !== 'threshold' || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (target === section) {
      event.preventDefault();
      showSection(target, true);
    } else {
      requestedScroll.current = target;
    }
  }

  useImperativeHandle(sectionLink, () => navigateSection);

  function followSection(event: MouseEvent<HTMLElement>) {
    const link = (event.target as Element).closest<HTMLElement>('[data-academy-section]');
    const target = link?.dataset.academySection as Section | undefined;
    if (target) navigateSection(event, target);
  }

  return (
    <m.div
      ref={surface}
      id={active ? 'reading' : undefined}
      tabIndex={-1}
      className="academy-room"
      data-room={room}
      data-active={active}
      inert={!active}
      onClick={followSection}
      custom={passage}
      variants={slide}
      initial={reduced ? false : 'enter'}
      animate="visible"
      exit={reduced ? undefined : 'exit'}
    >
      {room === 'threshold' ? (
        <Threshold text={text} active={active} reduced={reduced} surface={surface} libraryCount={libraryCount} />
      ) : room === 'library' ? (
        <Library
          name={text.library}
          documentId={publicationId}
          navigation={
            <nav aria-label={text.navigation}>
              <PassageLink to="threshold" direction="left">{text.roomBack}</PassageLink>
            </nav>
          }
        />
      ) : room === 'book' ? (
        <Book text={text} />
      ) : (
        <Instruments text={text} />
      )}
    </m.div>
  );
}

export function Apocachynthion({ view, publicationId }: { view: AcademyView; publicationId?: string }) {
  const locale = useLocale();
  const text = copy[locale];
  const reduced = useMotionPreference();
  const separateRoom = view === 'instruments' || view === 'library' || view === 'book';
  const section: Section = separateRoom ? 'threshold' : view;
  const room: Room = separateRoom ? view : 'threshold';
  const previous = useRef<Room>(room);
  const sectionLink = useRef<SectionLink>(null);
  const libraryCount = catalog(locale).length;
  const chamberKey = publicationId ? `library/${publicationId}` : room;
  const withinLibrary = room === 'library' && previous.current === 'library';
  const passage: Passage = {
    distance: withinLibrary
      ? (publicationId ? 100 : -100)
      : Math.sign(position(room) - position(previous.current)) * 100,
    axis: withinLibrary ? 'y' : 'x',
  };

  const sideLabel = 'SYS-01 · ' + (room === 'threshold' ? 'REDACTORY'
    : room === 'library' ? text.libraryShort.toUpperCase() : text[room].toUpperCase());
  usePublishFrameState({ sideLabel: publicationId ? undefined : sideLabel });

  useLayoutEffect(() => {
    previous.current = room;
  }, [room]);

  useEffect(() => {
    if (room === 'threshold') preloadLibrary(locale);
  }, [room, locale]);

  useLayoutEffect(() => {
    const title = room === 'threshold' ? text.dive : text[room];
    document.title = view === 'threshold' ? `Redactory · ${text.name}` : `${title} · Redactory`;
  }, [view, room, text]);

  return (
    <div className="academy">
      <SkipLink />
      <RedactoryRail
        room={room}
        section={section}
        text={text}
        followSection={(event, target) => sectionLink.current?.(event, target)}
      />
      <main className="academy-stage">
        <AnimatePresence initial={false} custom={passage}>
          <Chamber
            key={chamberKey}
            room={room}
            publicationId={publicationId}
            section={section}
            text={text}
            passage={passage}
            reduced={reduced}
            libraryCount={libraryCount}
            sectionLink={room === 'threshold' ? sectionLink : null}
          />
        </AnimatePresence>
      </main>
    </div>
  );
}
