import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useIsPresent } from 'motion/react';
import { sectionFolio, usePublishFrameState } from '../../chrome/frameState';
import { SiNECalibratedRule, SiNERecordSeal } from '../../chrome/markers';
import { SiNEWindow } from '../../chrome/SiNEWindow';
import { useLocale } from '../../site';
import { type LibraryEdition, libraryPath } from '../../content/library';
import { parseDossier } from '../../grand-index/dossierDocument';
import { PublicationImage, isAssetId } from '../../images/publication';
import { academyDiagrams } from './diagrams';
import { libraryEntryHref, resolvePeriodicalMeta } from './periodicals';
import './reader.css';

export function AcademyReader({ documentId, edition }: { documentId: string; edition: LibraryEdition }) {
  const pt = useLocale() === 'pt-br';
  const present = useIsPresent();
  const readerId = useId();
  const headingPrefix = readerId + '-heading-';
  const { body, headings } = useMemo(
    () =>
      parseDossier(edition.markdown, (source, alt) => {
        const Diagram = academyDiagrams.get(source);
        if (Diagram) return <Diagram />;
        return isAssetId(source) ? (
          <PublicationImage asset={source} sizes="min(90vw, 720px)" alt={alt} />
        ) : (
          alt
        );
      }, headingPrefix),
    [edition, headingPrefix],
  );
  const manuscript = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState('');
  const [expanded, setExpanded] = useState(false);
  const contents = pt ? 'Sumário' : 'Contents';
  const back = pt ? 'Voltar à Biblioteca' : 'Return to the Library';
  const route = '#' + libraryPath + '/' + documentId;
  usePublishFrameState(present ? { folio: sectionFolio(headings, active) } : undefined);
  const minimumDepth = Math.min(...headings.map(h => h.depth));
  const periodical = resolvePeriodicalMeta(documentId);

  useEffect(() => {
    const surface = manuscript.current?.closest('.academy-room');
    if (!present || !surface || !headings.length) return;
    const sections = headings.map(h => document.getElementById(headingPrefix + h.id));
    function followLink() {
      const [path, search] = location.hash.split('?');
      if (path !== route) return;
      const target = new URLSearchParams(search).get('heading');
      const index = headings.findIndex((h, i) => h.id === target || target === 'section-' + (i + 1));
      if (index < 0) return;
      sections[index]?.focus({ preventScroll: true });
      sections[index]?.scrollIntoView({ block: 'start' });
    }
    const update = () => {
      const inset = parseFloat(getComputedStyle(surface).scrollPaddingTop) || 0;
      const margin = sections[0] ? parseFloat(getComputedStyle(sections[0]).scrollMarginTop) : 0;
      const threshold = surface.getBoundingClientRect().top + inset + margin + 1;
      let index = 0;
      for (let i = 1; i < sections.length; i++) {
        if ((sections[i]?.getBoundingClientRect().top ?? Infinity) > threshold) break;
        index = i;
      }
      if (surface.scrollTop + surface.clientHeight >= surface.scrollHeight - 2) index = headings.length - 1;
      setActive(headings[index].id);
    };
    followLink();
    update();
    surface.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('hashchange', followLink);
    return () => {
      surface.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('hashchange', followLink);
    };
  }, [headingPrefix, headings, present, route]);

  const refSlug = documentId.replace(/[^a-z0-9]/gi, '').toUpperCase().slice(0, 6);

  return (
    <article
      className="lib-reader"
      data-outlet={periodical.outletKey}
      aria-labelledby={readerId + '-title'}
    >
      <SiNEWindow
        className="manuscript-front"
        surface="smoked"
        refCode={`SINE-LIB-${refSlug}`}
        cat={edition.type ? edition.type.toUpperCase() : 'MANUSCRIPT'}
        status={pt ? 'EDIÇÃO DE ARQUIVO' : 'OPEN PERIODICAL · 1568 IC'}
        watermark
        ticks
      >
        <div className="manuscript-outlet-rule" aria-hidden="true">
          <span className="manuscript-outlet-stamp">{periodical.deskStamp}</span>
          <span className="manuscript-outlet-topic">{periodical.topicLabel}</span>
        </div>

        <div className="manuscript-front-inner">
          <a className="manuscript-back" href={'#' + libraryPath}>← {back}</a>
          <div className="manuscript-titleblock">
            <p className="lib-label manuscript-byline">{edition.attribution}</p>
            <h2 id={readerId + '-title'} tabIndex={-1} data-academy-heading>{edition.title}</h2>
            <p className="manuscript-subtitle">{edition.description}</p>
          </div>
          <SiNECalibratedRule diamond />
          <SiNERecordSeal ring="APOCACHYNTHION LIBRARY" />
          <PublicationImage
            className="manuscript-seal academy-monochrome-mark"
            asset="apocachynthion-emblem-monochrome"
            alt=""
            sizes="200px"
          />
        </div>
      </SiNEWindow>
      <div className="manuscript-layout">
        {headings.length > 0 && (
          <nav className="manuscript-contents" aria-label={contents}>
            <strong className="lib-label">{contents}</strong>
            <button
              className="lib-label"
              type="button"
              aria-expanded={expanded}
              aria-controls={readerId + '-links'}
              onClick={() => setExpanded(!expanded)}
            >
              {contents}<span aria-hidden="true">{expanded ? '−' : '+'}</span>
            </button>
            <ol id={readerId + '-links'} data-expanded={expanded}>
              {headings.map((h, i) => (
                <li key={h.id} style={{ paddingInlineStart: Math.min(h.depth - minimumDepth, 3) * .65 + 'em' }}>
                  <a
                    aria-current={h.id === active ? 'location' : undefined}
                    href={route + '?heading=section-' + (i + 1)}
                    onClick={(event) => {
                      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                      setExpanded(false);
                      if (event.currentTarget.hash !== location.hash) return;
                      const target = document.getElementById(headingPrefix + h.id);
                      target?.focus({ preventScroll: true });
                      requestAnimationFrame(() => target?.scrollIntoView({ block: 'start' }));
                    }}
                  >
                    {h.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div ref={manuscript} className="manuscript-body">
          {body}

          {periodical.thread && (
            <aside
              className="manuscript-thread"
              aria-label={periodical.thread.heading}
              data-thread-relation={periodical.thread.relation}
            >
              <div className="manuscript-thread-kicker">
                <span>{periodical.thread.heading}</span>
                <span>THREADED CORRESPONDENCE // 1568 IC</span>
              </div>
              <a
                className="manuscript-thread-link pearl-interaction"
                href={libraryEntryHref(periodical.thread.targetId)}
              >
                <span className="manuscript-thread-title pearl-text">
                  {periodical.thread.targetTitle}
                </span>
                <span className="manuscript-thread-byline">
                  {periodical.thread.targetAttribution}
                </span>
                <span className="manuscript-thread-note">{periodical.thread.note}</span>
                <span className="manuscript-thread-cta">
                  Read correspondence <span aria-hidden="true">→</span>
                </span>
              </a>
            </aside>
          )}

          <footer>
            <a className="manuscript-back" href={'#' + libraryPath}>← {back}</a>
            <span className="manuscript-provenance-foot">
              Open Periodicals Desk · Reflects author perspective at 1568 IC publication
            </span>
          </footer>
        </div>
      </div>
    </article>
  );
}
