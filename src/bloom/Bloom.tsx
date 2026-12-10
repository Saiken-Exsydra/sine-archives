import { useEffect, useLayoutEffect, useRef, type CSSProperties, type MouseEvent, type RefObject } from 'react';
import { AnimatePresence, m, useIsPresent, type Variants } from 'motion/react';
import { PublicationImage } from '../images/publication';
import { motionTokens, useMotionPreference } from '../motion/system';
import { bloomFlowersPath, bloomPath, type BloomView } from '../navigation';
import { ArchiveUtilities, SkipLink, useLocale } from '../site';
import './bloom.css';

/**
 * Feature flag for the Orphan Flower marginal easter egg.
 * Keep false until the Orphan Flower lore is finalized.
 */
export const ENABLE_ORPHAN_FLOWER = false;

type Room = 'threshold' | 'elementals' | 'lineages';
type Section = 'threshold' | 'flowers';
type Passage = { distance: number; axis: 'x' };

const hrefs = {
  threshold: `#${bloomPath}`,
  flowers: `#${bloomFlowersPath}`,
  elementals: `#${bloomPath}/elementals`,
  lineages: `#${bloomPath}/lineages`,
} as const;

const positions: Record<Room, number> = {
  elementals: -1,
  threshold: 0,
  lineages: 1,
};

const slide: Variants = {
  enter: (passage: Passage) => ({ x: `${passage.distance}%`, opacity: 0 }),
  visible: {
    x: '0%',
    opacity: 1,
    transition: { duration: motionTokens.settle, ease: motionTokens.ease },
  },
  exit: (passage: Passage) => ({
    x: `${-passage.distance}%`,
    opacity: 0,
    transition: { duration: motionTokens.settle, ease: motionTokens.ease },
  }),
};

const milestones = [
  {
    id: 'flower',
    side: 'left',
    numeral: 'I · Architecture',
    title: 'What a Flower Is',
    body: 'A completed Flower is a persistent configuration of living syntax sustaining a restricted Elemental inheritance. Unlike Redactory, Bloom belongs to no academy or instrument—it is Terra-local living grammar that holds its nature together across mortal generations as naturally as sap rises through wood.',
    note: 'Terra-local · Living syntax',
  },
  {
    id: 'rerooting',
    side: 'right',
    reroot: true,
    numeral: 'II · Continuity',
    title: 'Bearers, Succession & Rerooting',
    body: 'Xhi’zen’s safeguards enforce a strict law: one active Rootline and one line of succession per Flower. Yet should a bloodline end with no eligible living descendant remaining, the Flower does not perish—its Rootline severs cleanly and reroots in an unrelated bearer anywhere on Terra.',
    note: 'Severance & lateral shift · Single Rootline Law',
  },
  {
    id: 'garden',
    side: 'left',
    numeral: 'III · The Spatial Nexus',
    title: 'The Garden & Flower Zero',
    body: 'Adjacent and parallel to the Shores lies the Garden—a quiet spatial dimension sustained by Flower Zero and Xhi’zen’s remnant Authority of Life. It is the living anchor from which every true Rootline descends and the threshold where strained lineages are balanced.',
    note: 'Parallel to the Shores · Flower Zero',
  },
  {
    id: 'gardener',
    side: 'right',
    numeral: 'IV · Stewardship',
    title: 'The Gardener',
    body: 'Tended from outside the world by the Gardener, the Garden is neither sanctuary nor throne. When a Flower drifts toward Overbloom or a Rootline threatens the border between tissue and Shore, the Gardener prunes, redirects, or severs the growth before the living substrate tears.',
    note: 'Pruning & redirection · Quiet tending',
  },
  {
    id: 'walking-root',
    side: 'left',
    numeral: 'V · Traversal',
    title: 'The Walking Root',
    body: 'Bloom-mediated Shorewalking is neither vessel nor calculation. To walk the Root is to reach the Shores, receive admission to the Garden, and hold self-address under Shore pressure by anchoring one’s identity along the Flower’s unbroken Rootline.',
    note: 'Symbiogenesis · Self-address under Shore pressure',
  },
] as const;

const elementalsEntries = [
  {
    kicker: 'Origin · Before Borders',
    title: 'Pre-Fracture Elementals',
    body: 'Before mortal polities drew borders across Terra, the world was shaped by Elemental presences whose nature preceded formal language, routing, or institutional law.',
  },
  {
    kicker: 'Substrate · Alignment',
    title: 'Derivative Worldright',
    body: 'Elemental authority was never seized by command; it operated as derivative Worldright—an intrinsic alignment with Terra’s living substrate rather than an external rule imposed upon it.',
  },
  {
    kicker: 'Transition · Turning Inward',
    title: 'The Long Inbreath',
    body: 'As the age shifted and the world began to draw inward, the Elementals faced a choice: vanish completely from mortal memory, or leave behind a quiet, self-sustaining vessel of their nature.',
  },
  {
    kicker: 'Covenant · Xhi’zen & Vodden',
    title: 'The Everlasting Spring',
    body: 'Born from the voluntary accord between Xhi’zen and Vodden, the Everlasting Spring established the first living syntax—allowing Elemental inheritance to endure through mortal bearers without consuming them.',
  },
] as const;

const lineagesEntries = [
  {
    kicker: 'Inheritance · One Line',
    title: 'Bloom-Bearers & Rerooting',
    body: 'Each Flower sustains one active Rootline at a time. Whether inherited by blood through single-line succession or claimed unexpectedly through Rerooting, a bearer carries a living syntax older than any empire.',
  },
  {
    kicker: 'Hikari · Noble Houses',
    title: 'Aristocratic Stewardship',
    body: 'In Hikari, Bloom succession became the spine of noble prestige and quiet obligation—exemplified by storied lineages such as House Kirasagi and the solemn inheritance of the Abyssal Flower.',
  },
  {
    kicker: 'Aurora · Reverence',
    title: 'Sacred Stewardship',
    body: 'Aurora approaches the Everlasting Spring with quiet veneration, treating Bloom not as a dynastic weapon to be marshaled, but as a living covenant to be sheltered and observed.',
  },
  {
    kicker: 'Synus · Administration',
    title: 'The Imperial Bloom Registry',
    body: 'Clinical and watchful, Synus tracks Bloom through the Imperial Bloom Registry—maintaining a strict administrative divide between confidential Bloom-bearer records and licensed floritic organisms.',
  },
] as const;

function ConservatoryFrame() {
  return <>
    <svg className="bloom-finial" viewBox="0 0 28 18" fill="none" aria-hidden="true">
      <path d="M14 0 V14 M14 10 C10 10, 8 7, 6 5 M14 10 C18 10, 20 7, 22 5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    </svg>
    {(['tl', 'tr', 'bl', 'br'] as const).map(corner => (
      <svg key={corner} className={`bloom-corner bloom-corner--${corner}`} viewBox="0 0 34 34" fill="none" aria-hidden="true">
        <path d="M1 33 C1 15, 15 1, 33 1 M5 19 C7 11, 11 7, 19 5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
        <circle cx="19" cy="5" r="1.2" fill="currentColor" />
      </svg>
    ))}
  </>;
}

function FlowersSection({ surface, active, reduced }: {
  surface: RefObject<HTMLDivElement | null>;
  active: boolean;
  reduced: boolean;
}) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const upperPathRef = useRef<SVGPathElement>(null);
  const lowerPathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const area = surface.current;
    const timeline = timelineRef.current;
    const upperPath = upperPathRef.current;
    const lowerPath = lowerPathRef.current;
    if (!area || !timeline || !upperPath || !lowerPath) return;

    const upperLen = upperPath.getTotalLength();
    const lowerLen = lowerPath.getTotalLength();
    upperPath.style.strokeDasharray = String(upperLen);
    lowerPath.style.strokeDasharray = String(lowerLen);

    if (reduced) {
      upperPath.style.strokeDashoffset = '0';
      lowerPath.style.strokeDashoffset = '0';
      return;
    }

    let frame = 0;
    const updateRootline = () => {
      frame = 0;
      const areaRect = area.getBoundingClientRect();
      const rect = timeline.getBoundingClientRect();
      const relativeTop = rect.top - areaRect.top;
      const rawProgress = (area.clientHeight * 0.65 - relativeTop) / Math.max(1, rect.height);
      const progress = Math.max(0, Math.min(1, rawProgress));
      const upperProgress = Math.min(1, progress / 0.22);
      const lowerProgress = Math.max(0, Math.min(1, (progress - 0.25) / 0.75));

      upperPath.style.strokeDashoffset = String(upperLen * (1 - upperProgress));
      lowerPath.style.strokeDashoffset = String(lowerLen * (1 - lowerProgress));
    };

    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(updateRootline);
    };

    updateRootline();
    if (!active) return;
    area.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    return () => {
      area.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [surface, active, reduced]);

  useEffect(() => {
    const area = surface.current;
    const timeline = timelineRef.current;
    if (!area || !timeline) return;

    const cards = Array.from(timeline.querySelectorAll<HTMLElement>('.bloom-milestone'));
    if (reduced || !('IntersectionObserver' in window)) {
      cards.forEach(card => card.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        }
      },
      { root: area, threshold: 0.16 },
    );

    cards.forEach(card => observer.observe(card));
    return () => observer.disconnect();
  }, [surface, reduced]);

  return (
    <section className="bloom-flowers" id="the-flowers" data-bloom-flowers="" aria-labelledby="bloom-flowers-heading">
      <div className="bloom-flowers-header">
        <p className="bloom-flowers-kicker">Living Syntax &amp; Continuity</p>
        <h2 className="bloom-flowers-title" id="bloom-flowers-heading" tabIndex={-1}>The Flowers</h2>
        <p className="bloom-flowers-lead">
          Unlike Redactory, Bloom belongs to no human academy. It is Terra-local living syntax—an
          enduring accord that carries Elemental inheritance downward through mortal generations.
        </p>
      </div>

      <div className="bloom-rootline-timeline" ref={timelineRef}>
        <div className="bloom-rootline-svg-wrap" aria-hidden="true">
          <svg className="bloom-rootline-svg" viewBox="0 0 120 1000" preserveAspectRatio="none" fill="none">
            <path
              d="M54 0 C52 72, 57 144, 54 218"
              stroke="rgba(143, 158, 139, 0.18)"
              strokeWidth="1.2"
            />
            <path
              d="M70 250 C68 450, 62 720, 64 1000"
              stroke="rgba(143, 158, 139, 0.18)"
              strokeWidth="1.2"
            />
            <path
              ref={upperPathRef}
              d="M54 0 C52 72, 57 144, 54 218"
              stroke="#D4C29A"
              strokeWidth="1.45"
              strokeLinecap="round"
            />
            <path
              d="M47 228 L63 228 M59 240 L76 240"
              stroke="#B08968"
              strokeWidth="1.1"
              strokeDasharray="2 2"
              opacity="0.82"
            />
            <path
              ref={lowerPathRef}
              d="M70 250 C68 450, 62 720, 64 1000"
              stroke="#D4C29A"
              strokeWidth="1.45"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {milestones.map(item => (
          <article key={item.id} className={`bloom-milestone bloom-milestone--${item.side}`}>
            <div className="bloom-milestone-card">
              <span className="bloom-milestone-numeral">{item.numeral}</span>
              <h3 className="bloom-milestone-title">{item.title}</h3>
              <p className="bloom-milestone-body">{item.body}</p>
              <p className="bloom-milestone-note">{item.note}</p>
            </div>
            <div
              className={`bloom-milestone-node${'reroot' in item && item.reroot ? ' bloom-milestone-node--reroot' : ''}`}
              aria-hidden="true"
            />
          </article>
        ))}
      </div>

      <div className="bloom-surface-return">
        <a className="bloom-return-link" href={hrefs.threshold} data-bloom-section="threshold">
          <span>Return to Surface</span>
          <span aria-hidden="true">&uarr;</span>
        </a>
      </div>
    </section>
  );
}

function Threshold({ surface, active, reduced }: {
  surface: RefObject<HTMLDivElement | null>;
  active: boolean;
  reduced: boolean;
}) {
  return (
    <div className="bloom-shell">
      <ConservatoryFrame />
      <section className="bloom-hero" aria-labelledby="bloom-title">
        <div className="bloom-identity">
          <div className="bloom-crest">
            <PublicationImage
              asset="bloom-emblem"
              alt=""
              sizes="(max-width: 760px) 46vw, 222px"
              loading="eager"
              fetchPriority="high"
              data-passage-emblem="bloom"
            />
          </div>
          <p className="bloom-kicker">The Everlasting Spring</p>
          <h1 id="bloom-title" className="bloom-title" tabIndex={-1} data-bloom-heading="">Bloom</h1>
          <p className="bloom-subtitle">An introduction to Elemental inheritance and living syntax.</p>
        </div>

        <nav className="bloom-directions" aria-label="Explore Bloom">
          <a className="bloom-portal bloom-portal--left" href={hrefs.elementals}>
            <span className="bloom-portal-arrow" aria-hidden="true">&larr;</span>
            <span className="bloom-portal-copy">
              <span className="bloom-portal-label">The Elementals</span>
            </span>
          </a>

          <a className="bloom-portal bloom-portal--right" href={hrefs.lineages}>
            <span className="bloom-portal-arrow" aria-hidden="true">&rarr;</span>
            <span className="bloom-portal-copy">
              <span className="bloom-portal-label">Lineages</span>
            </span>
          </a>

          <a className="bloom-portal bloom-portal--down" href={hrefs.flowers} data-bloom-section="flowers">
            <span className="bloom-portal-label">The Flowers</span>
            <span className="bloom-portal-note">Trace the Rootline</span>
            <svg className="bloom-stem-arrow" viewBox="0 0 24 36" fill="none" aria-hidden="true">
              <path
                d="M12 2 C10 12, 14 20, 12 32 M7 26 C9.5 29, 11 31, 12 33 C13 31, 14.5 29, 17 26"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </nav>
      </section>

      <FlowersSection surface={surface} active={active} reduced={reduced} />
    </div>
  );
}

function ConservatorySubRoom({ kicker, title, lead, entries, returnDirection }: {
  kicker: string;
  title: string;
  lead: string;
  entries: ReadonlyArray<{ kicker: string; title: string; body: string }>;
  returnDirection: 'left' | 'right';
}) {
  return (
    <div className="bloom-shell">
      <ConservatoryFrame />
      <section className="bloom-chamber" aria-labelledby="bloom-chamber-title">
        <header className="bloom-chamber-header">
          <p className="bloom-kicker">{kicker}</p>
          <h1 id="bloom-chamber-title" className="bloom-chamber-title" tabIndex={-1} data-bloom-heading="">
            {title}
          </h1>
          <p className="bloom-chamber-lead">{lead}</p>
        </header>

        <div className="bloom-entries">
          {entries.map(entry => (
            <article key={entry.title} className="bloom-entry">
              <span className="bloom-entry-kicker">{entry.kicker}</span>
              <h2>{entry.title}</h2>
              <p>{entry.body}</p>
            </article>
          ))}
        </div>

        <nav className="bloom-chamber-nav" aria-label={`Return from ${title}`}>
          <a className="bloom-return-link" href={hrefs.threshold}>
            {returnDirection === 'left' && <span aria-hidden="true">&larr;</span>}
            <span>Return to Bloom</span>
            {returnDirection === 'right' && <span aria-hidden="true">&rarr;</span>}
          </a>
          <a className="bloom-return-link" href={hrefs.flowers}>
            <span>The Flowers</span>
            <span aria-hidden="true">&darr;</span>
          </a>
        </nav>
      </section>
    </div>
  );
}

function Chamber({ room, section, passage, reduced }: {
  room: Room;
  section: Section;
  passage: Passage;
  reduced: boolean;
}) {
  const active = useIsPresent();
  const surface = useRef<HTMLDivElement>(null);
  const requestedScroll = useRef<Section | null>(null);

  function showSection(target: Section, smooth: boolean) {
    const area = surface.current;
    if (!area) return;
    const stop = target === 'threshold' ? null : area.querySelector<HTMLElement>('[data-bloom-flowers]');
    const heading = stop
      ? stop.querySelector<HTMLElement>('h2')
      : area.querySelector<HTMLElement>('[data-bloom-heading]');
    const top = stop ? area.scrollTop + stop.getBoundingClientRect().top - area.getBoundingClientRect().top : 0;
    heading?.focus({ preventScroll: true });
    area.scrollTo({ top, behavior: smooth && !reduced ? 'smooth' : 'instant' });
  }

  useLayoutEffect(() => {
    if (active) showSection(section, requestedScroll.current === section);
    requestedScroll.current = null;
  }, [section, active]);

  function followSection(event: MouseEvent<HTMLElement>) {
    if (room !== 'threshold' || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest<HTMLElement>('[data-bloom-section]');
    const target = link?.dataset.bloomSection as Section | undefined;
    if (!target) return;
    if (target === section) {
      event.preventDefault();
      showSection(target, true);
    } else {
      requestedScroll.current = target;
    }
  }

  return (
    <m.div
      ref={surface}
      id={active ? 'reading' : undefined}
      tabIndex={-1}
      className="bloom-room"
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
        <Threshold surface={surface} active={active} reduced={reduced} />
      ) : room === 'elementals' ? (
        <ConservatorySubRoom
          kicker="Origin · Pre-Fracture"
          title="The Elementals"
          lead="Before mortal routing or formal law, Elemental presences held derivative Worldright over Terra—until the Long Inbreath gave rise to the Everlasting Spring."
          entries={elementalsEntries}
          returnDirection="right"
        />
      ) : (
        <ConservatorySubRoom
          kicker="Civilization · Succession"
          title="Lineages"
          lead="Every Flower binds its living syntax to one active Rootline, shaping noble houses, sacred stewardship, and imperial registries across Terra."
          entries={lineagesEntries}
          returnDirection="left"
        />
      )}
    </m.div>
  );
}

export function Bloom({ view }: { view: BloomView }) {
  const locale = useLocale();
  const reduced = useMotionPreference();
  const room: Room = view === 'elementals' || view === 'lineages' ? view : 'threshold';
  const section: Section = view === 'flowers' ? 'flowers' : 'threshold';
  const previous = useRef<Room>(room);

  const passage: Passage = {
    distance: Math.sign(positions[room] - positions[previous.current]) * 16,
    axis: 'x',
  };

  useLayoutEffect(() => {
    previous.current = room;
  }, [room]);

  useLayoutEffect(() => {
    document.title = view === 'elementals'
      ? 'The Elementals · Bloom'
      : view === 'lineages'
        ? 'Lineages · Bloom'
        : view === 'flowers'
          ? 'The Flowers · Bloom'
          : 'Bloom · The Everlasting Spring';
  }, [view]);

  return (
    <div className="bloom" data-system="bloom" style={{ '--settle': `${motionTokens.settle}s` } as CSSProperties}>
      <SkipLink />
      <div className="bloom-utilities">
        <a className="bloom-systems pearl-interaction" href="#archive-index">
          <span className="bloom-chrome-arrow" aria-hidden="true">&larr;</span>
          <span className="pearl-text">{locale === 'pt-br' ? 'Grande índice' : 'Grand Index'}</span>
        </a>
        <ArchiveUtilities language />
      </div>

      {/* Feature-flagged Orphan Flower easter egg: invisible, unfocusable, and out of a11y tree until ENABLE_ORPHAN_FLOWER = true */}
      <aside
        className="bloom-orphan"
        data-feature-orphan-flower={String(ENABLE_ORPHAN_FLOWER)}
        hidden={!ENABLE_ORPHAN_FLOWER}
        inert={!ENABLE_ORPHAN_FLOWER}
        aria-hidden={!ENABLE_ORPHAN_FLOWER || undefined}
        aria-label="Marginal annotation: The Orphan Flower"
      >
        <button type="button" className="bloom-orphan-trigger" aria-describedby="bloomOrphanNote" tabIndex={ENABLE_ORPHAN_FLOWER ? 0 : -1}>
          <svg viewBox="0 0 22 54" width="22" height="54" fill="none" aria-hidden="true">
            <path
              d="M14 4 C8 12, 16 24, 9 35 C6 40, 11 46, 13 50"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
            />
            <circle cx="14" cy="4" r="2.2" fill="currentColor" />
          </svg>
        </button>
        <div className="bloom-orphan-note" id="bloomOrphanNote" role="tooltip">
          <strong>The Orphan Flower</strong>
          The Flower that bloomed before the Spring. Never belonged to the Garden; obeys no pruning.
        </div>
      </aside>

      <main className="bloom-stage">
        <AnimatePresence initial={false} custom={passage}>
          <Chamber key={room} room={room} section={section} passage={passage} reduced={reduced} />
        </AnimatePresence>
      </main>
    </div>
  );
}
