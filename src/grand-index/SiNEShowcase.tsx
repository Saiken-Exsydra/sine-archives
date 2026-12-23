import { useEffect, useId, useState, type CSSProperties } from 'react';
import { m } from 'motion/react';
import { WORDMARK_PATHS, WONDERWALL_QUILL_PATHS } from '../chrome/brandPaths';
import { motionTokens, useMotionPreference } from '../motion/system';
import { useLocale } from '../site';
import { BranchEmblem } from '../sine/BranchEmblem';
import { BRANCHES, SINE_COPY } from '../sine/copy';
import { loadCorporateRecord, loadTerminal } from '../sine/loadBranch';
import { prepareTerra } from '../clepsydra/prepareTerra';
import { scheduleIdlePreloads } from '../idlePreload';
import { getTurningBranch } from '../systems/passage';
import { Vitrine } from './Vitrine';
import './sine-showcase.css';

// The lettering and the quill have the same coordinates as the principal lockup.
function Signature() {
  const id = useId();
  return <svg viewBox="302 66 458 224" aria-hidden="true" className="sine-signature">
    <defs>
      <linearGradient id={id + '-spectrum'} gradientUnits="userSpaceOnUse" x1="305" x2="756" y1="198" y2="209">
        <stop offset=".27" stopColor="var(--sine-pearl)" />
        <stop offset=".43" stopColor="var(--sine-ivory)" />
        <stop offset=".60" stopColor="var(--sine-platinum)" />
        <stop offset=".78" stopColor="var(--sine-aqua)" />
        <stop offset="1" stopColor="var(--sine-lilac)" />
      </linearGradient>
      <linearGradient id={id + '-polish'} x1="0" x2=".16" y1="0" y2="1">
        <stop offset="0" stopColor="white" />
        <stop offset=".26" stopColor="white" stopOpacity="0" />
        <stop offset=".53" stopColor="var(--bg)" stopOpacity=".12" />
        <stop offset=".55" stopColor="white" stopOpacity=".44" />
        <stop offset=".93" stopColor="white" stopOpacity="0" />
        <stop offset="1" stopColor="var(--bg)" stopOpacity=".14" />
      </linearGradient>
      <g id={id + '-type'}>
        {Object.values(WORDMARK_PATHS).map((d, i) => <path key={i} d={d} />)}
      </g>
    </defs>
    <use href={`#${id}-type`} fill={`url(#${id}-spectrum)`} />
    <use href={`#${id}-type`} fill={`url(#${id}-polish)`} opacity=".46" />
    <g transform="translate(411.4 69.4) scale(.0745)">
      {WONDERWALL_QUILL_PATHS.map(({ d, fill }, i) => <path key={i} d={d} fill={fill} />)}
    </g>
  </svg>;
}

function EntryArrow() {
  return <svg aria-hidden="true" className="vitrine-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3">
    <path d="M2 14 14 2M3 2H14V13" />
  </svg>;
}

const folio = (n: number) => String(n).padStart(2, '0');

export function SiNEShowcase({ active, href, slideIndex, slideCount }: {
  active: boolean;
  href: string;
  slideIndex: number;
  slideCount: number;
}) {
  const locale = useLocale();
  const reduced = useMotionPreference();
  const [paused, setPaused] = useState(() => history.state?.sinePaused === true);
  const [hover, setHover] = useState<number | null>(null);
  const [focus, setFocus] = useState<number | null>(null);
  // Mount the returning plate with the same engraving as the folding fan.
  // Waiting for keyboard focus would show the corporate seal for a frame.
  const [pinned, setPinned] = useState(() => {
    const returning = getTurningBranch();
    return BRANCHES.findIndex(branch => branch.id === returning) + 1;
  });
  const playing = active && !reduced && !paused;
  const preview = hover ?? focus;
  const [network, founded] = SINE_COPY.eyebrow[locale].split(' · ');
  const quote = SINE_COPY.quote[locale];
  const breakAt = quote.indexOf('. ') + 1;
  const motionLabel = reduced ? SINE_COPY.reducedMotion : paused ? SINE_COPY.resumeMotion : SINE_COPY.pauseMotion;
  const settle = { duration: paused || reduced ? 0 : motionTokens.settle, ease: motionTokens.ease };
  const pose = active || reduced || paused ? { opacity: 1, y: 0 } : { opacity: .72, y: 8 };

  useEffect(() => {
    if (!active) {
      setHover(null);
      setFocus(null);
      return;
    }
    return scheduleIdlePreloads([loadCorporateRecord, loadTerminal, prepareTerra], 700);
  }, [active]);

  function rememberReturn(sinePaused = paused) {
    try {
      history.replaceState({ ...history.state, grandDomain: 'sine', sinePaused }, '');
    } catch {
      // Navigation and motion still work if the browser disallows history edits.
    }
  }

  function toggleMotion() {
    setPaused(!paused);
    rememberReturn(!paused);
  }

  function selectEmblem(position: number) {
    setHover(null);
    setFocus(null);
    setPinned(position);
  }

  return <div className="exhibition sine-exhibit" data-playing={playing} data-paused={paused || reduced}
    onKeyDown={event => {
      if (event.key === 'Escape') selectEmblem(0);
    }}>
    <div className="sine-stage">
      <div className="sine-gallery">
        <m.div className="vitrine-title" initial={false} animate={pose} transition={settle}>
          <p className="vitrine-issue">{founded}</p>
          <h2 className="sine-hero-title" aria-label={SINE_COPY.title}><Signature /></h2>
          <p className="vitrine-inscription" lang="en">{network}</p>
          <span className="vitrine-rule" aria-hidden="true" />
          <p className="sine-hero-quote">{quote.slice(0, breakAt)} <em>{quote.slice(breakAt).trimStart()}</em></p>
          <a className="sine-cta pearl-interaction" href={href}
            onPointerEnter={() => { void loadCorporateRecord().catch(() => {}); }}
            onFocus={() => { void loadCorporateRecord().catch(() => {}); }}
            onClick={() => rememberReturn()}>
            <span className="pearl-text">{SINE_COPY.cta[locale]}</span><EntryArrow />
          </a>
        </m.div>

        <Vitrine active={active} playing={playing} shown={preview ?? pinned} onSelect={selectEmblem} />

        <m.nav className="vitrine-register" aria-label={SINE_COPY.dockLabel[locale]}
          initial={false} animate={pose} transition={settle}>
          <p className="vitrine-inscription">{SINE_COPY.branchesHeading[locale]}</p>
          {BRANCHES.map((branch, i) => (
            <a key={branch.id} href={branch.href} onClick={() => rememberReturn()}
              className={'sine-branch-card pearl-interaction' + (branch.restricted ? ' sine-branch-card--restricted' : '')}
              data-branch={branch.id} data-terminal-entry={branch.id === 'clepsydra' ? '' : undefined}
              data-preview={preview === i + 1}
              onPointerEnter={event => {
                if (branch.id === 'clepsydra') { void loadTerminal().catch(() => {}); prepareTerra(); }
                else { void loadCorporateRecord().catch(() => {}); }
                if (event.pointerType !== 'touch') setHover(i + 1);
              }}
              onPointerLeave={() => setHover(null)} onPointerCancel={() => setHover(null)}
              onFocus={event => {
                if (branch.id === 'clepsydra') { void loadTerminal().catch(() => {}); prepareTerra(); }
                else { void loadCorporateRecord().catch(() => {}); }
                if (event.currentTarget.matches(':focus-visible')) { setHover(null); setFocus(i + 1); }
              }}
              onBlur={() => setFocus(null)}
              style={{ '--mark-scale': branch.opticalScale } as CSSProperties}>
              <span className="vitrine-serial" aria-hidden="true">{folio(i + 1)}</span>
              <BranchEmblem branch={branch.id} />
              <span className="sine-branch-meta">
                <span className="sine-branch-name pearl-text">{branch.name}</span>
                <span className="sine-branch-sub">{branch.subtitle[locale]}</span>
              </span>
              <EntryArrow />
            </a>
          ))}
        </m.nav>
      </div>
      <div className="sine-footer-bar">
        <button type="button" className="sine-motion-toggle" onClick={toggleMotion} disabled={reduced}
          aria-pressed={paused || reduced}>
          {!reduced && <svg viewBox="0 0 12 12" width="11" aria-hidden="true" fill="currentColor">
            <path d={paused ? 'M2 1L11 6 2 11Z' : 'M2 1h2v10H2zM8 1h2v10H8z'} />
          </svg>}
          {motionLabel[locale]}
        </button>
        <span className="sine-slide-counter" aria-hidden="true">{folio(slideIndex)} — {folio(slideCount)}</span>
      </div>
    </div>
  </div>;
}
