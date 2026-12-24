import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SiNEDiamond } from '../chrome/markers';
import { HISTORY_EVENTS, historyErasFor } from '../history/timeline';
import { useMotionPreference } from '../motion/system';
import { SINE_COPY } from '../sine/copy';
import { useLocale } from '../site';
import { fleetHref } from '../wvs/routes';
import { loadNavalAtlas } from '../wvs/loadAtlas';
import { scheduleIdlePreloads } from '../idlePreload';
import { createHourglass } from './historyHourglass';
import { prepareHourglass } from './prepareHourglass';
import './history-showcase.css';

function EntryArrow() {
  return <svg aria-hidden="true" className="history-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35">
    <path d="M2 14 14 2M3 2H14V13" />
  </svg>;
}

function Hourglass({ playing, level }: { playing: boolean; level: number | null }) {
  const figure = useRef<HTMLElement>(null);
  const glass = useRef<ReturnType<typeof createHourglass> | null>(null);
  const [visible, setVisible] = useState(false);

  // A short screen can scroll the glass away while the register is still active.
  useEffect(() => {
    const view = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio > 0));
    view.observe(figure.current!);
    return () => view.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!visible) return;
    const surface = figure.current!;
    const [back, bed, stream, front] = Array.from(surface.querySelectorAll('canvas'), canvas => canvas.getContext('2d'));
    if (!back || !bed || !stream || !front) {
      surface.hidden = true;
      return;
    }
    const instrument = createHourglass(back, bed, stream, front);
    glass.current = instrument;
    return () => {
      glass.current = null;
      instrument.destroy();
    };
  }, [visible]);

  useLayoutEffect(() => {
    if (!visible) return;
    const sync = () => glass.current?.update(playing && !document.hidden, level);
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [visible, playing, level]);

  return <figure className="history-hourglass" aria-hidden="true" ref={figure}>
    <canvas width="0" height="0" />
    <canvas width="0" height="0" className="history-sand" />
    <canvas width="0" height="0" className="history-stream" />
    <canvas width="0" height="0" />
  </figure>;
}

const folio = (value: number) => String(value).padStart(2, '0');

export function HistoryShowcase({ active, href, slideIndex, slideCount }: {
  active: boolean;
  href: string;
  slideIndex: number;
  slideCount: number;
}) {
  const locale = useLocale();
  const pt = locale === 'pt-br';
  const eras = historyErasFor(locale);
  const reduced = useMotionPreference();
  const [paused, setPaused] = useState(() => history.state?.historyPaused === true);
  const [hover, setHover] = useState<number | null>(null);
  const [focus, setFocus] = useState<number | null>(null);
  const preview = hover ?? focus;
  const motionLabel = reduced ? SINE_COPY.reducedMotion : paused ? SINE_COPY.resumeMotion : SINE_COPY.pauseMotion;

  useEffect(() => {
    return scheduleIdlePreloads([prepareHourglass], 900);
  }, []);

  useEffect(() => {
    if (!active) {
      setHover(null);
      setFocus(null);
      return;
    }
    return scheduleIdlePreloads([loadNavalAtlas], 700);
  }, [active]);

  function toggleMotion() {
    setPaused(!paused);
    try {
      history.replaceState({ ...history.state, historyPaused: !paused }, '');
    } catch {
      // Keep the local control working when history state is unavailable.
    }
  }

  return <div className="exhibition history-exhibit" data-paused={paused || reduced} data-active={active}
    onKeyDown={event => {
      if (event.key === 'Escape') {
        setHover(null);
        setFocus(null);
      }
    }}>
    <div className="history-index-scroll">
      <div className="history-stage-grid">
        <div className="history-hero">
          <div className="history-intro">
            <p className="history-eyebrow catalog-label">{pt ? 'Cronologia imperial' : 'Imperial chronology'}</p>
            <a className="history-title-link" href={href}>
              <h2 className="history-title">
                <span className="pearl-text history-title-mark" data-history-title="">{pt ? 'História' : 'History'}</span>
              </h2>
            </a>
          </div>
          <div className="history-hero-rule">
            <span>{pt ? 'Antes da Fratura' : 'Pre-Fracture'}</span><SiNEDiamond /><span>1568</span>
          </div>
          <p className="history-subtext">
            {pt ? <>Da <em>Terra antiga</em> ao reinado de <em>Art’vice</em> em 1568, conheça sete eras pelos registros que chegaram até nós.</>
              : <>From <em>ancient Terra</em> to the reign of <em>Art’vice</em> in 1568, follow seven eras through the records that survive.</>}
          </p>
          <div className="history-destinations">
            <a className="history-entry pearl-interaction" href={href}>
              <span className="pearl-text">{pt ? 'Explorar cronologia' : 'Enter Chronology'}</span><EntryArrow />
            </a>
            <a className="history-entry pearl-interaction" href={fleetHref('fleet')} lang="en" data-fleet-entry=""
              onPointerEnter={() => { void loadNavalAtlas().catch(() => {}); }}
              onFocus={() => { void loadNavalAtlas().catch(() => {}); }}>
              <span className="pearl-text">WVS Fleet</span><EntryArrow />
            </a>
          </div>
        </div>

        <Hourglass playing={active && !paused && !reduced}
          level={preview === null ? null : preview / Math.max(1, eras.length - 1)} />

        <nav className="history-era-ledger" aria-label={pt ? 'Eras da cronologia imperial' : 'Imperial chronology eras'}>
          <p className="history-era-heading catalog-label">
            {pt ? 'Sete eras' : 'Seven eras'}
            <span className="history-era-year">{HISTORY_EVENTS.length} {pt ? 'registros' : 'records'}</span>
          </p>
          <ol className="history-era-list">
            {eras.map((era, index) => (
              <li key={era.id}>
                <a className="history-era-stop pearl-interaction" href={`${href}?era=${era.id}`}
                  aria-label={`Era ${era.roman}: ${era.label} (${era.span})`}
                  data-preview={preview === index}
                  onPointerEnter={event => { if (event.pointerType !== 'touch') setHover(index); }}
                  onPointerLeave={() => setHover(null)} onPointerCancel={() => setHover(null)}
                  onFocus={event => {
                    if (event.currentTarget.matches(':focus-visible')) {
                      setHover(null);
                      setFocus(index);
                    }
                  }}
                  onBlur={() => setFocus(null)}>
                  <span className="history-era-numeral">{era.roman}</span>
                  <span className="history-era-details">
                    <span className="history-era-name pearl-text">{era.label}</span>
                    <span className="history-era-year">{era.id === 'before-fracture' ? (pt ? 'Pré-0' : 'Pre-0') : era.span}</span>
                  </span>
                  <EntryArrow />
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </div>
    <div className="history-controls">
      <button type="button" className="history-motion sine-toggle" onClick={toggleMotion} disabled={reduced}
        aria-pressed={paused || reduced} aria-label={motionLabel[locale]}>
        {!reduced && <svg viewBox="0 0 12 12" width="11" aria-hidden="true" fill="currentColor">
          <path d={paused ? 'M2 1L11 6 2 11Z' : 'M2 1h2v10H2zM8 1h2v10H8z'} />
        </svg>}
        {motionLabel[locale]}
      </button>
      <span aria-hidden="true">{folio(slideIndex)}<i />{folio(slideCount)}</span>
    </div>
  </div>;
}
