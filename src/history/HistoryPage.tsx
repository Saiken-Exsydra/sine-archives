import { AnimatePresence, m } from 'motion/react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { usePublishFrameState } from '../chrome/frameState';
import { SiNECalibratedRule, SiNEDiamond, SiNERecordSeal } from '../chrome/markers';
import { SiNEWindow } from '../chrome/SiNEWindow';
import { PublicationImage } from '../images/publication';
import { motionTokens, useMotionPreference } from '../motion/system';
import { ArchiveUtilities, SkipLink, useLocale } from '../site';
import {
  HISTORY_ERAS,
  historyErasFor,
  historyEventsFor,
  type EraId,
  type HistoryEvent,
} from './timeline';
import './history.css';

function parseRgb(triplet: string): [number, number, number] {
  const parts = triplet.split(',').map(v => Number(v.trim()));
  return [parts[0] || 0, parts[1] || 0, parts[2] || 0];
}

function mixRgb(a: string, b: string, t: number): string {
  const [ar, ag, ab] = parseRgb(a);
  const [br, bg, bb] = parseRgb(b);
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `${r}, ${g}, ${bl}`;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

const MOBILE_QUERY = '(max-width: 860px)';

export function HistoryPage({ eventId, eraId }: { eventId?: string; eraId?: string }) {
  const reducedMotion = useMotionPreference();
  const shellRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const eraRefs = useRef<Partial<Record<EraId, HTMLElement | null>>>({});
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const inspectorCloseRef = useRef<HTMLButtonElement>(null);
  const didInitialFocus = useRef(false);

  const locale = useLocale();
  const pt = locale === 'pt-br';
  const title = pt ? 'História' : 'History';
  const eras = historyErasFor(locale);
  const getEra = (id: EraId) => eras.find(era => era.id === id) ?? eras[0];
  const events = useMemo(() => historyEventsFor(locale), [locale]);
  const selectedEvent = events.find(event => event.id === eventId);
  const initialEra = useMemo(
    () => (eraId ? eras.find(era => era.id === eraId) : undefined),
    [eraId, eras],
  );
  const selectedIndex = useMemo(
    () => (selectedEvent ? events.findIndex(e => e.id === selectedEvent.id) : -1),
    [selectedEvent, events],
  );

  const [activeEraId, setActiveEraId] = useState<EraId>(
    () => selectedEvent?.era ?? initialEra?.id ?? HISTORY_ERAS[0].id,
  );
  const [dragging, setDragging] = useState(false);

  const activeEra = getEra(activeEraId);

  usePublishFrameState({ sideLabel: 'Era ' + activeEra.roman + ' · ' + activeEra.label });

  const eventsByEra = useMemo(() => {
    let runningIndex = 0;
    return eras.map(era => ({
      era,
      events: events.filter(ev => ev.era === era.id).map(ev => ({
        event: ev,
        serial: 'CHR-' + String(runningIndex + 1).padStart(2, '0'),
        position: runningIndex++ % 2 === 0 ? ('top' as const) : ('bottom' as const),
      })),
    }));
  }, [events, eras]);

  // Apply interpolated atmosphere CSS custom properties directly on the shell for 60fps transitions
  const applyAtmosphere = useCallback((progress: number) => {
    const shell = shellRef.current;
    if (!shell) return;
    const clamped = Math.max(0, Math.min(1, progress));
    const maxEraIndex = HISTORY_ERAS.length - 1;
    const scaled = clamped * maxEraIndex;
    const lowerIndex = Math.floor(scaled);
    const upperIndex = Math.min(maxEraIndex, lowerIndex + 1);
    const frac = scaled - lowerIndex;

    const a = HISTORY_ERAS[lowerIndex].atmosphere;
    const b = HISTORY_ERAS[upperIndex].atmosphere;

    shell.style.setProperty('--scroll-progress', clamped.toFixed(4));
    shell.style.setProperty('--era-primary', mixRgb(a.primary, b.primary, frac));
    shell.style.setProperty('--era-secondary', mixRgb(a.secondary, b.secondary, frac));
    shell.style.setProperty('--era-deep', mixRgb(a.deep, b.deep, frac));
    shell.style.setProperty('--era-accent', frac < 0.5 ? a.accent : b.accent);
    shell.style.setProperty('--era-x', `${lerp(a.anchorX, b.anchorX, frac).toFixed(1)}%`);
    shell.style.setProperty('--era-y', `${lerp(a.anchorY, b.anchorY, frac).toFixed(1)}%`);
  }, []);

  // Sync document title
  useLayoutEffect(() => {
    document.title = selectedEvent
      ? `${selectedEvent.title} · ${title} · SiNE Archives`
      : title + ' · SiNE Archives';
  }, [selectedEvent, title]);

  // Focus heading on initial entry to #/history (preserves Grand Index keyboard return & tests)
  useLayoutEffect(() => {
    if (didInitialFocus.current) return;
    didInitialFocus.current = true;
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (!selectedEvent) {
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [selectedEvent, title]);

  // Position timeline at deep-linked era before first paint / view-transition snapshot
  useLayoutEffect(() => {
    if (!initialEra || selectedEvent) return;
    const el = eraRefs.current[initialEra.id];
    if (!el) return;
    setActiveEraId(initialEra.id);
    const isMobile = window.matchMedia(MOBILE_QUERY).matches;
    if (isMobile) {
      el.scrollIntoView({ behavior: 'instant', block: 'start' });
    } else if (trackRef.current) {
      const track = trackRef.current;
      track.scrollLeft = Math.max(0, el.offsetLeft - 36);
      const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
      applyAtmosphere(track.scrollLeft / maxScroll);
    }
  }, [initialEra, selectedEvent, applyAtmosphere]);

  // Center selected event when deep-linked or clicked
  useEffect(() => {
    if (!selectedEvent) return;
    setActiveEraId(selectedEvent.era);
    const btn = nodeRefs.current[selectedEvent.id];
    if (!btn) return;
    const isMobile = window.matchMedia(MOBILE_QUERY).matches;
    if (isMobile) {
      btn.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'center' });
    } else if (trackRef.current) {
      const track = trackRef.current;
      const btnRect = btn.getBoundingClientRect();
      const trackRect = track.getBoundingClientRect();
      const targetLeft = track.scrollLeft + (btnRect.left - trackRect.left) - track.clientWidth * 0.22;
      track.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: reducedMotion ? 'instant' : 'smooth',
      });
    }
  }, [selectedEvent, reducedMotion]);

  // Track horizontal (desktop) or vertical (phone) scroll to update era atmosphere & scrubber
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let frame = 0;
    const measure = () => {
      frame = 0;
      const isMobile = window.matchMedia(MOBILE_QUERY).matches;
      let progress = 0;
      let currentEra: EraId = HISTORY_ERAS[0].id;

      if (isMobile) {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        progress = window.scrollY / maxScroll;
        const probeY = window.innerHeight * 0.34;
        for (const era of HISTORY_ERAS) {
          const el = eraRefs.current[era.id];
          if (el && el.getBoundingClientRect().top <= probeY) {
            currentEra = era.id;
          }
        }
      } else {
        const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
        progress = track.scrollLeft / maxScroll;
        const probeX = track.scrollLeft + track.clientWidth * 0.34;
        for (const era of HISTORY_ERAS) {
          const el = eraRefs.current[era.id];
          if (el && el.offsetLeft <= probeX) {
            currentEra = era.id;
          }
        }
      }

      applyAtmosphere(progress);
      setActiveEraId(prev => (prev === currentEra ? prev : currentEra));
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    track.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (frame) cancelAnimationFrame(frame);
      track.removeEventListener('scroll', schedule);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [applyAtmosphere]);

  // Map vertical mouse wheel to smooth horizontal scrolling on desktop
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const onWheel = (event: WheelEvent) => {
      if (window.matchMedia(MOBILE_QUERY).matches) return;
      if (event.ctrlKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('.history-inspector-body')) return;
      if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        event.preventDefault();
        track.scrollLeft += event.deltaY * 1.15;
      }
    };

    track.addEventListener('wheel', onWheel, { passive: false });
    return () => track.removeEventListener('wheel', onWheel);
  }, []);

  // Click-and-drag horizontal panning on desktop
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let pointerId: number | null = null;
    let startX = 0;
    let startScroll = 0;
    let moved = false;

    const onPointerDown = (event: PointerEvent) => {
      if (window.matchMedia(MOBILE_QUERY).matches) return;
      if (event.button !== 0) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('button, a')) return;
      pointerId = event.pointerId;
      startX = event.clientX;
      startScroll = track.scrollLeft;
      moved = false;
      track.setPointerCapture(pointerId);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (pointerId === null || event.pointerId !== pointerId) return;
      const dx = event.clientX - startX;
      if (!moved && Math.abs(dx) > 6) {
        moved = true;
        setDragging(true);
      }
      if (moved) {
        track.scrollLeft = startScroll - dx;
      }
    };

    const endDrag = (event: PointerEvent) => {
      if (pointerId === null || event.pointerId !== pointerId) return;
      if (track.hasPointerCapture(pointerId)) {
        track.releasePointerCapture(pointerId);
      }
      pointerId = null;
      if (moved) setDragging(false);
    };

    track.addEventListener('pointerdown', onPointerDown);
    track.addEventListener('pointermove', onPointerMove);
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    return () => {
      track.removeEventListener('pointerdown', onPointerDown);
      track.removeEventListener('pointermove', onPointerMove);
      track.removeEventListener('pointerup', endDrag);
      track.removeEventListener('pointercancel', endDrag);
    };
  }, []);

  const openEvent = useCallback((event: HistoryEvent) => {
    window.location.hash = `/history/${event.id}`;
  }, []);

  const closeInspector = useCallback(() => {
    const returnId = selectedEvent?.id;
    window.location.hash = '/history';
    if (returnId) {
      requestAnimationFrame(() => nodeRefs.current[returnId]?.focus());
    }
  }, [selectedEvent, title]);

  const stepEvent = useCallback(
    (delta: -1 | 1) => {
      if (selectedIndex < 0) return;
      const next = events[selectedIndex + delta];
      if (next) openEvent(next);
    },
    [selectedIndex, openEvent, events],
  );

  const jumpToEra = useCallback(
    (eraId: EraId) => {
      const el = eraRefs.current[eraId];
      if (!el) return;
      setActiveEraId(eraId);
      const isMobile = window.matchMedia(MOBILE_QUERY).matches;
      if (isMobile) {
        el.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' });
      } else if (trackRef.current) {
        trackRef.current.scrollTo({
          left: Math.max(0, el.offsetLeft - 36),
          behavior: reducedMotion ? 'instant' : 'smooth',
        });
      }
    },
    [reducedMotion],
  );

  // Keyboard shortcuts: Escape closes inspector, Left/Right steps or pans
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (event.key === 'Escape' && selectedEvent) {
        event.preventDefault();
        closeInspector();
      } else if (event.key === 'ArrowRight') {
        if (selectedEvent) {
          event.preventDefault();
          stepEvent(1);
        } else if (trackRef.current && !window.matchMedia(MOBILE_QUERY).matches) {
          event.preventDefault();
          trackRef.current.scrollBy({
            left: 340,
            behavior: reducedMotion ? 'instant' : 'smooth',
          });
        }
      } else if (event.key === 'ArrowLeft') {
        if (selectedEvent) {
          event.preventDefault();
          stepEvent(-1);
        } else if (trackRef.current && !window.matchMedia(MOBILE_QUERY).matches) {
          event.preventDefault();
          trackRef.current.scrollBy({
            left: -340,
            behavior: reducedMotion ? 'instant' : 'smooth',
          });
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedEvent, closeInspector, stepEvent, reducedMotion]);

  return (
    <div ref={shellRef} className="history-shell">
      <div className="history-atmosphere" aria-hidden="true" />

      <div className="history-chrome">
        <SkipLink />
        <header className="history-topbar">
          <div className="history-identity">
            <a className="character-return catalog-label pearl-interaction history-return" href="#archive-index">
              <span className="pearl-text">← {pt ? 'Grande índice' : 'Grand Index'}</span>
            </a>
            <div className="history-title-row">
              <h1 ref={headingRef} tabIndex={-1} className="history-heading">
                <span className="pearl-text history-heading-mark" data-history-title="">{title}</span>
              </h1>
              <div className="history-era-readout" aria-live="polite">
                <span className="history-era-pill">
                  Era {activeEra.roman} · {activeEra.label}
                </span>
                <span className="history-era-span">{activeEra.span}</span>
              </div>
            </div>
          </div>

          <div className="history-topbar-right">
            <span className="history-hint" aria-hidden="true">
              {pt ? 'Role · Arraste' : 'Scroll · Drag'} · ← →
            </span>
            <ArchiveUtilities />
          </div>
        </header>
      </div>

      <main id="reading" tabIndex={-1} className="history-stage">
        <div
          ref={trackRef}
          className={`history-track${dragging ? ' is-dragging' : ''}${selectedEvent ? ' has-inspector' : ''}`}
          aria-label={pt ? 'Linha do tempo da cronologia imperial' : 'Imperial Chronology timeline'}
        >
          <div className="history-rail-canvas">
            <div className="history-meridian-line" aria-hidden="true" />

            {eventsByEra.map(({ era, events }) => (
              <section
                key={era.id}
                ref={el => {
                  eraRefs.current[era.id] = el;
                }}
                className="history-era-section"
                aria-label={`Era ${era.roman}: ${era.label}`}
                style={{ '--era-section-accent': era.atmosphere.accent } as CSSProperties}
              >
                <div className="history-era-marker">
                  <div className="history-era-marker-head">
                    <span className="history-era-marker-num">ERA {era.roman}</span>
                    <h2 className="history-era-marker-title">{era.label}</h2>
                    <p className="history-era-marker-span">{era.span}</p>
                  </div>
                  <p className="history-era-marker-summary">{era.summary}</p>
                </div>

                {events.map(({ event, position, serial }) => {
                  const isSelected = selectedEvent?.id === event.id;
                  return (
                    <div
                      key={event.id}
                      className={`history-node-slot pos-${position}${event.image ? ' has-image' : ''}${isSelected ? ' is-selected' : ''}`}
                    >
                      <span className="history-stem" aria-hidden="true" />
                      <span className="history-meridian-tick" aria-hidden="true" />
                      <span className="history-opposite-year" aria-hidden="true">
                        {event.shortYear}
                      </span>

                      <button
                        ref={el => {
                          nodeRefs.current[event.id] = el;
                        }}
                        type="button"
                        className="history-card sine-panel sine-panel--interactive"
                        aria-expanded={isSelected}
                        aria-current={isSelected ? 'true' : undefined}
                        onClick={() => openEvent(event)}
                      >
                        <div className="history-card-meta">
                          <span className="history-card-year">{event.year}</span>
                          <span className="history-card-category">{event.category}</span>
                        </div>

                        <h3 className="history-card-title">{event.title}</h3>
                        <p className="history-card-teaser">{event.teaser}</p>

                        {event.image && (
                          <div className={`history-card-plate${event.image.fit === 'contain' ? ' is-contain' : ''}`}>
                            <PublicationImage
                              asset={event.image.asset}
                              alt={event.image.alt}
                              sizes="(max-width: 860px) 90vw, 320px"
                              fit={event.image.fit}
                              focalPoint={event.image.focalPoint}
                            />
                          </div>
                        )}

                        <span className="history-card-cta">
                          {isSelected ? (pt ? 'Em leitura' : 'Reading entry') : (pt ? 'Ler resumo' : 'Read summary')} <span aria-hidden="true">→</span>
                          <span className="mark-meta history-serial" aria-hidden="true">{serial}</span>
                        </span>
                      </button>
                    </div>
                  );
                })}
              </section>
            ))}
          </div>
        </div>

        <AnimatePresence>
          {selectedEvent && (
            <m.aside
              key="history-inspector"
              className="history-inspector"
              aria-label={`${pt ? 'Resumo do evento' : 'Event summary'}: ${selectedEvent.title}`}
              initial={reducedMotion ? false : { x: 36, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={reducedMotion ? undefined : { x: 24, opacity: 0 }}
              transition={{ duration: motionTokens.selection, ease: motionTokens.ease }}
            >
              <SiNEWindow
                className="sine-window--fill history-inspector-window"
                surface="obsidian"
                refCode={`SINE-CHR-${selectedEvent.id.replace(/[^a-z0-9]/gi, '').toUpperCase().slice(0, 6)}`}
                cat={`ERA ${getEra(selectedEvent.era).roman} · ${getEra(selectedEvent.era).label}`}
                headerSlot={
                  <button
                    ref={inspectorCloseRef}
                    type="button"
                    className="history-inspector-close"
                    onClick={closeInspector}
                  >
                    {pt ? 'Fechar' : 'Close'} · Esc
                  </button>
                }
                footerSlot={
                  <div className="history-inspector-footer">
                    <button
                      type="button"
                      className="history-step-btn"
                      disabled={selectedIndex <= 0}
                      onClick={() => stepEvent(-1)}
                    >
                      <span aria-hidden="true">←</span> {pt ? 'Anterior' : 'Previous'}
                    </button>
                    <button
                      type="button"
                      className="history-step-btn"
                      disabled={selectedIndex < 0 || selectedIndex >= events.length - 1}
                      onClick={() => stepEvent(1)}
                    >
                      {pt ? 'Próximo' : 'Next'} <span aria-hidden="true">→</span>
                    </button>
                  </div>
                }
                watermark
                ticks
                animateChrome={false}
              >
                <div className="history-inspector-body">
                  <p className="history-inspector-year">
                    {selectedEvent.year} · {selectedEvent.category}
                  </p>
                  <h2 className="history-inspector-title">{selectedEvent.title}</h2>
                  <SiNECalibratedRule diamond />
                  <SiNERecordSeal ring={pt ? 'CRONOLOGIA IMPERIAL' : 'IMPERIAL CHRONOLOGY'} />

                  {selectedEvent.image && (
                    <figure className="history-inspector-figure">
                      <div
                        className={`history-inspector-figure-frame${selectedEvent.image.fit === 'contain' ? ' is-contain' : ''}`}
                      >
                        <PublicationImage
                          asset={selectedEvent.image.asset}
                          alt={selectedEvent.image.alt}
                          sizes="(max-width: 860px) 96vw, 440px"
                          fit={selectedEvent.image.fit}
                          focalPoint={selectedEvent.image.focalPoint}
                          loading="eager"
                        />
                      </div>
                      <figcaption className="history-inspector-caption">
                        {selectedEvent.image.caption}
                      </figcaption>
                    </figure>
                  )}

                  <div className="history-inspector-prose">
                    {selectedEvent.summary.map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>

                  <div className="history-significance">
                    <p className="history-significance-label">{locale === 'pt-br' ? 'Consequência duradoura' : 'Lasting Consequence'}</p>
                    <p className="history-significance-text">{selectedEvent.significance}</p>
                  </div>

                  {selectedEvent.links && selectedEvent.links.length > 0 && (
                    <div className="history-inspector-links">
                      {selectedEvent.links.map(link => (
                        <a key={link.href} className="history-cross-link" href={link.href}>
                          <span>{link.label}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </SiNEWindow>
            </m.aside>
          )}
        </AnimatePresence>
      </main>

      <footer className="history-scrubber">
        <div className="history-scrubber-progress" aria-hidden="true" />
        <nav aria-label={pt ? 'Eras da cronologia' : 'Chronology eras'}>
          <ol className="history-scrubber-list">
            {eras.map(era => (
              <li key={era.id}>
                <button
                  type="button"
                  className="history-scrubber-btn"
                  aria-current={activeEraId === era.id ? 'true' : undefined}
                  onClick={() => jumpToEra(era.id)}
                >
                  <span className="history-scrubber-roman">
                    {activeEraId === era.id && <SiNEDiamond />}{era.roman}
                  </span>
                  <span className="history-scrubber-label">{era.label}</span>
                  <span className="history-scrubber-span">{era.span}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </footer>
    </div>
  );
}
