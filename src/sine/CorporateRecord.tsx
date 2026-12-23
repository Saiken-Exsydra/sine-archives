import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { m } from 'motion/react';
import { usePublishFrameState } from '../chrome/frameState';
import { SiNECalibratedRule } from '../chrome/markers';
import { SiNECircularEmblem } from '../chrome/SiNECircularEmblem';
import { motionTokens, useMotionPreference } from '../motion/system';
import { Footer, HeaderContents, SkipLink, useLocale } from '../site';
import { BranchEmblem } from './BranchEmblem';
import { BRANCHES, getBranch, SINE_COPY } from './copy';
import { sineHref, type SineView } from './routes';
import './corporate-record.css';

export default function CorporateRecord({ view }: { view: SineView }) {
  const locale = useLocale();
  const pt = locale === 'pt-br';
  const reduced = useMotionPreference();
  const headingRef = useRef<HTMLHeadingElement>(null);

  const isOverview = view === 'overview';
  const branch = isOverview ? null : getBranch(view);

  usePublishFrameState({
    sideLabel: branch
      ? (branch.restricted ? 'RESTRICTED · CLEPSYDRA' : `${branch.code} · ${branch.name.toUpperCase()}`)
      : (pt ? 'SINE · REGISTRO CORPORATIVO' : 'SINE · CORPORATE RECORD'),
  });

  useLayoutEffect(() => {
    document.title = branch
      ? `${branch.name} · SiNE · SiNE Archives`
      : `${SINE_COPY.recordTitle[locale]} · SiNE Archives`;
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [branch, locale]);

  return (
    <div className="archive-app sine-record-shell">
      <SkipLink />
      <header className="masthead">
        <HeaderContents />
      </header>

      <nav className="breadcrumbs sine-record-breadcrumbs" aria-label={pt ? 'Localização' : 'Breadcrumb'}>
        <a
          href="#archive-index"
          className="pearl-interaction"
          onClick={() => {
            try {
              history.replaceState({ ...history.state, grandDomain: 'sine' }, '');
            } catch {
              // Ignore restricted history state.
            }
          }}
        >
          <span className="pearl-text">{SINE_COPY.backToIndex[locale]}</span>
        </a>
        <span aria-hidden="true">/</span>
        {isOverview ? (
          <span aria-current="page">SiNE</span>
        ) : (
          <>
            <a href={sineHref('overview')} className="pearl-interaction">
              <span className="pearl-text">SiNE</span>
            </a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{branch!.name}</span>
          </>
        )}
      </nav>

      <main id="reading" className="sine-record-main" tabIndex={-1}>
        <m.div
          key={view}
          className="sine-record-content"
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : motionTokens.settle, ease: motionTokens.ease }}
        >
          {isOverview ? (
            <>
              <section className="sine-record-hero" aria-labelledby="sine-record-heading">
                <div className="sine-record-hero-text">
                  <p className="sine-record-eyebrow">{SINE_COPY.recordEyebrow[locale]}</p>
                  <h1 ref={headingRef} id="sine-record-heading" tabIndex={-1} className="sine-record-title">
                    SiNE <span>· {SINE_COPY.recordTitle[locale]}</span>
                  </h1>
                  <span className="sine-record-rule"><SiNECalibratedRule diamond /></span>
                  <p className="sine-record-quote">“{SINE_COPY.quote[locale]}”</p>
                  <p className="sine-record-lead">{SINE_COPY.recordLead[locale]}</p>
                  <p className="sine-record-status">{SINE_COPY.statusBadge[locale]}</p>
                </div>
                <div className="sine-record-emblem-wrap" aria-hidden="true">
                  <SiNECircularEmblem mode="watermark" decorative className="sine-record-emblem" />
                </div>
              </section>

              <section className="sine-record-section" aria-labelledby="sine-charter-heading">
                <h2 id="sine-charter-heading" className="sine-record-section-title">
                  {SINE_COPY.charterHeading[locale]}
                </h2>
                <dl className="sine-charter-grid">
                  {SINE_COPY.governanceNotes[locale].map(item => (
                    <div key={item.label} className="sine-charter-card sine-panel">
                      <dt>{item.label}</dt>
                      <dd>{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section className="sine-record-section" aria-labelledby="sine-branches-heading">
                <h2 id="sine-branches-heading" className="sine-record-section-title">
                  {SINE_COPY.branchesHeading[locale]}
                </h2>
                <ul className="sine-record-branches">
                  {BRANCHES.map(entry => (
                    <li key={entry.id}>
                      <a
                        href={entry.href}
                        className={
                          entry.restricted
                            ? 'sine-record-branch sine-record-branch--restricted pearl-interaction'
                            : 'sine-record-branch pearl-interaction'
                        }
                        style={{ '--mark-scale': entry.opticalScale } as CSSProperties}
                      >
                        <span className="sine-record-branch-mark" aria-hidden="true">
                          <BranchEmblem branch={entry.id} decorative />
                        </span>
                        <span className="sine-record-branch-body">
                          <span className="sine-record-branch-code">{entry.subtitle[locale]}</span>
                          <span className="sine-record-branch-name pearl-text">{entry.name}</span>
                          <span className="sine-record-branch-summary">{entry.summary[locale]}</span>
                          <span className="sine-record-branch-cta">
                            {entry.restricted ? SINE_COPY.openTerminal[locale] : SINE_COPY.openBranch[locale]}
                            <span aria-hidden="true"> ↗</span>
                          </span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>

              <div className="sine-record-actions">
                <a
                  href="#archive-index"
                  className="return-link pearl-interaction"
                  onClick={() => {
                    try {
                      history.replaceState({ ...history.state, grandDomain: 'sine' }, '');
                    } catch {
                      // Ignore restricted history state.
                    }
                  }}
                >
                  <span className="pearl-text">← {SINE_COPY.backToIndex[locale]}</span>
                </a>
                <a href="#/history/wvs-fleet" className="return-link pearl-interaction">
                  <span className="pearl-text">{SINE_COPY.fleetCrossLink[locale]} ↗</span>
                </a>
                <a href="#/history/clepsydra" className="return-link pearl-interaction">
                  <span className="pearl-text">{SINE_COPY.clepsydraCrossLink[locale]} ↗</span>
                </a>
              </div>
            </>
          ) : (
            <article className="sine-branch-article" aria-labelledby="sine-branch-heading">
              <div className={branch!.restricted ? 'sine-branch-dossier sine-branch-dossier--restricted' : 'sine-branch-dossier sine-panel'}>
                <div className="sine-branch-dossier-mark" style={{ '--mark-scale': branch!.opticalScale } as CSSProperties}>
                  <BranchEmblem branch={branch!.id} decorative={false} />
                </div>
                <div className="sine-branch-dossier-copy">
                  <p className="sine-record-eyebrow">
                    {branch!.subtitle[locale]} · {branch!.designation[locale]}
                  </p>
                  <h1 ref={headingRef} id="sine-branch-heading" tabIndex={-1} className="sine-record-title">
                    {branch!.name}
                  </h1>
                  <span className="sine-record-rule"><SiNECalibratedRule diamond /></span>
                  <p className="sine-record-status">
                    {branch!.restricted ? SINE_COPY.restrictedBadge[locale] : SINE_COPY.statusBadge[locale]}
                  </p>
                  <p className="sine-record-lead">{branch!.summary[locale]}</p>
                  <div className="sine-branch-paragraphs">
                    {branch!.paragraphs[locale].map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                  </div>
                </div>
              </div>

              <section className="sine-record-section" aria-labelledby="sine-related-heading">
                <h2 id="sine-related-heading" className="sine-record-section-title">
                  {SINE_COPY.relatedHeading[locale]}
                </h2>
                <div className="sine-related-links">
                  {branch!.links.map(link => (
                    <a
                      key={link.href}
                      href={link.href}
                      className="sine-related-link sine-panel sine-panel--interactive pearl-interaction"
                    >
                      <span className="pearl-text">{link.label[locale]}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              </section>

              <div className="sine-record-actions">
                <a href={sineHref('overview')} className="return-link pearl-interaction">
                  <span className="pearl-text">← {SINE_COPY.backToRecord[locale]}</span>
                </a>
                <a
                  href="#archive-index"
                  className="return-link pearl-interaction"
                  onClick={() => {
                    try {
                      history.replaceState({ ...history.state, grandDomain: 'sine' }, '');
                    } catch {
                      // Ignore restricted history state.
                    }
                  }}
                >
                  <span className="pearl-text">{SINE_COPY.backToIndex[locale]}</span>
                </a>
              </div>
            </article>
          )}
        </m.div>
      </main>

      <Footer />
    </div>
  );
}
