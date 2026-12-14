import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { loadAcademy } from '../apocachynthion/loadAcademy';
import { loadBloom } from '../bloom/loadBloom';
import { motionTokens, useMotionPreference } from '../motion/system';
import { systemsArchivePath } from '../navigation';
import { HeaderContents, SkipLink, useLocale } from '../site';
import { DisciplinePlates } from './DisciplinePlates';
import { Shoreline } from './Shoreline';
import './ErodingFolio.css';

const planes = Array.from({ length: 9 }, (_, i) =>
  <div className="ef-plane" key={i} style={{ '--depth': i } as CSSProperties} />);

function tilt(position: number, extent: number) {
  return Math.max(-2.5, Math.min(2.5, (position / extent - .5) * 5)) + 'deg';
}

export function ErodingFolioIndex({ embedded = false, active }: {
  embedded?: boolean;
  active: boolean;
}) {
  const Room = embedded ? 'div' : 'main';
  const Heading = embedded ? 'h2' : 'h1';
  const pt = useLocale() === 'pt-br';
  const stage = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const reduced = useMotionPreference();
  const [paused, setPaused] = useState(() => embedded && history.state?.folioPaused === true);
  const playing = active && !reduced && !paused;
  const archiveName = pt ? 'O Archive' : 'The Archive';
  const [illuminated, setIlluminated] = useState(false);

  useEffect(() => {
    if (!active) return;
    void loadAcademy().catch(() => {});
    void loadBloom().catch(() => {});
  }, [active]);

  useLayoutEffect(() => {
    if (!playing) return;
    const style = stack.current!.style;
    const room = stage.current!;
    let settle: number;
    function restoreGlass() {
      delete room.dataset.tilting;
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || document.hidden) return;
      if (!room.hasAttribute('data-tilting')) room.dataset.tilting = '';
      window.clearTimeout(settle);
      settle = window.setTimeout(restoreGlass, motionTokens.selection * 1000);
      style.setProperty('--mx', tilt(event.clientX, window.innerWidth));
      style.setProperty('--my', tilt(event.clientY, window.innerHeight));
    }
    function reset() {
      window.clearTimeout(settle);
      restoreGlass();
      style.removeProperty('--mx');
      style.removeProperty('--my');
    }
    window.addEventListener('pointermove', move);
    window.addEventListener('blur', reset);
    document.documentElement.addEventListener('pointerleave', reset);
    document.addEventListener('visibilitychange', reset);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('blur', reset);
      document.documentElement.removeEventListener('pointerleave', reset);
      document.removeEventListener('visibilitychange', reset);
      reset();
    };
  }, [playing]);

  useLayoutEffect(() => {
    if (!active) setIlluminated(false);
  }, [active]);

  useLayoutEffect(() => {
    if (active && !embedded) document.title = (pt ? 'O Índice Infinito' : 'The Infinite Index') + ' · SiNE Archives';
  }, [active, embedded, pt]);

  return <div className={illuminated ? 'ef-folio ef-illuminated' : 'ef-folio'}
    data-embedded={embedded || undefined} data-playing={playing}>
    {!embedded && active && <>
      <SkipLink />
      <header className="masthead ef-masthead"><HeaderContents /></header>
    </>}
    <Room id={embedded || !active ? undefined : 'reading'} tabIndex={embedded ? undefined : -1} className="ef-room">
      {!embedded && <nav className="ef-trail" aria-label={pt ? 'Sistemas' : 'Systems'}>
        <a href="#archive-index" className="pearl-interaction pearl-text">{pt ? 'Grande índice' : 'Grand Index'}</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{pt ? 'Sistemas' : 'Systems'}</span>
      </nav>}
      <div className="ef-stage" ref={stage}>
        <div className="ef-depth" aria-hidden="true">
          <div className="ef-stack" ref={stack}>{planes}</div>
        </div>
        <section className="ef-sheet" aria-labelledby="ef-title">
          <div className="ef-title">
            <p lang="en"><span>Book of Humanity<span className="ef-dot"> · </span><span className="ef-terra">Folio Terra · Coherent Surface</span></span></p>
            <Heading id="ef-title" tabIndex={embedded ? undefined : -1}>
              {pt ? 'O Índice' : 'The Infinite'} <em>{pt ? 'Infinito' : 'Index'}</em>
            </Heading>
          </div>
          <DisciplinePlates active={active} paused={paused} />
          <Shoreline active={active} playing={playing} />
        </section>
        <a className="ef-spine pearl-interaction" data-destination="archive" aria-label={archiveName} href={'#' + systemsArchivePath}
          onPointerEnter={event => { if (event.pointerType !== 'touch') setIlluminated(true); }}
          onPointerLeave={() => setIlluminated(false)}
          onPointerCancel={() => setIlluminated(false)}>
          <svg className="ef-mark" viewBox="0 0 36 36" fill="none" stroke="currentColor" aria-hidden="true">
            <path d="M2 12 18 4 34 12 18 20Z M2 18 18 26 34 18 M2 24 18 32 34 24" />
          </svg>
          <span className="ef-inscription">
            <span className="ef-name pearl-text">{archiveName}</span>
            <span className="ef-description" lang="en">Totality · Informational Substrate</span>
          </span>
        </a>
      </div>
      {!reduced && <button className="ef-motion" type="button" onClick={() => setPaused(value => !value)}>
        <span aria-hidden="true">{paused ? '▷' : 'Ⅱ'}</span>
        <span>{pt ? (paused ? 'Retomar movimento' : 'Pausar movimento') : (paused ? 'Resume motion' : 'Pause motion')}</span>
      </button>}
    </Room>
  </div>;
}
