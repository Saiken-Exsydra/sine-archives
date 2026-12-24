import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useIsPresent } from 'motion/react';
import { sectionFolio, usePublishFrameState } from '../../chrome/frameState';
import { SiNECalibratedRule, SiNERecordSeal } from '../../chrome/markers';
import { SiNEWindow } from '../../chrome/SiNEWindow';
import { useLocale } from '../../site';
import { catalog, type LibraryEdition, libraryPath, publications } from '../../content/library';
import { parseDossier } from '../../grand-index/dossierDocument';
import { PublicationImage, isAssetId } from '../../images/publication';
import { academyDiagrams } from './diagrams';
import { libraryEntryHref, periodicalTopics, resolvePeriodicalMeta } from './periodicals';
import './reader.css';

export function AcademyReader({ documentId, edition }: { documentId: string; edition: LibraryEdition }) {
  const locale = useLocale();
  const pt = locale === 'pt-br';
  const present = useIsPresent();
  const readerId = useId();
  const headingPrefix = readerId + '-heading-';
  const { body, headings } = useMemo(
    () =>
      parseDossier(edition.markdown, (source, alt) => {
        const Diagram = academyDiagrams.get(source);
        if (Diagram) return <Diagram />;
        return isAssetId(source) ? (
          <PublicationImage asset={source} sizes="min(90vw, 960px)" alt={alt} />
        ) : (
          alt
        );
      }, headingPrefix),
    [edition, headingPrefix],
  );
  const articleRef = useRef<HTMLElement>(null);
  const manuscript = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState('');
  const [expanded, setExpanded] = useState(false);
  const contents = pt ? 'Sumário' : 'Contents';
  const back = pt ? 'Voltar à Biblioteca' : 'Return to the Library';
  const route = '#' + libraryPath + '/' + documentId;
  usePublishFrameState(present ? { folio: sectionFolio(headings, active) } : undefined);
  const minimumDepth = headings.length ? Math.min(...headings.map(h => h.depth)) : 3;
  const activeIndex = Math.max(0, headings.findIndex(h => h.id === active));
  const folioDigits = headings.length
    ? String(activeIndex + 1).padStart(2, '0') + ' / ' + String(headings.length).padStart(2, '0')
    : '';
  const wordCount = useMemo(
    () => edition.markdown.trim().split(/\s+/).filter(Boolean).length,
    [edition.markdown],
  );
  const readingMinutes = Math.max(1, Math.round(wordCount / 220));
  const periodical = resolvePeriodicalMeta(documentId, locale);
  const relatedEdition = pt && periodical.thread
    ? publications.find(entry => entry.id === periodical.thread?.targetId)?.editions[locale]
    : undefined;
  const companionEntries = useMemo(() => {
    const excluded = new Set([documentId, periodical.thread?.targetId].filter(Boolean));
    return catalog(locale)
      .filter(entry => !excluded.has(entry.id))
      .map(entry => ({ entry, meta: resolvePeriodicalMeta(entry.id, locale) }))
      .sort((a, b) => {
        const aTopic = a.meta.topic === periodical.topic ? 0 : 1;
        const bTopic = b.meta.topic === periodical.topic ? 0 : 1;
        if (aTopic !== bTopic) return aTopic - bTopic;
        const aCore = a.meta.redactoryCore ? 0 : 1;
        const bCore = b.meta.redactoryCore ? 0 : 1;
        if (aCore !== bCore) return aCore - bCore;
        return a.entry.edition.title.localeCompare(b.entry.edition.title, locale);
      })
      .slice(0, 3);
  }, [documentId, locale, periodical.thread?.targetId, periodical.topic]);

  useEffect(() => {
    const surface = manuscript.current?.closest('.academy-room');
    if (!present || !surface || !headings.length) return;
    const sections = headings.map(h => document.getElementById(headingPrefix + h.id));
    function followLink() {
      const [path, search] = location.hash.split('?');
      if (path !== route) return;
      const target = new URLSearchParams(search).get('heading');
      if (!target) return;
      let index = headings.findIndex((h, i) => h.id === target || target === 'section-' + (i + 1));
      // Contents links are numbered. Also honor bookmarks made with the other edition’s heading slug.
      if (index < 0) {
        const alternate = publications.find(entry => entry.id === documentId)?.editions[pt ? 'en' : 'pt-br'];
        if (alternate && alternate !== edition) {
          index = parseDossier(alternate.markdown).headings.findIndex(heading => heading.id === target);
        }
      }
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
      const maxScroll = Math.max(1, surface.scrollHeight - surface.clientHeight);
      const progress = Math.max(0, Math.min(1, surface.scrollTop / maxScroll));
      articleRef.current?.style.setProperty('--reader-progress', progress.toFixed(4));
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
  }, [documentId, edition, headingPrefix, headings, present, pt, route]);

  const refSlug = documentId.replace(/[^a-z0-9]/gi, '').toUpperCase().slice(0, 6);

  return (
    <article
      ref={articleRef}
      className="lib-reader"
      data-outlet={periodical.outletKey}
      aria-labelledby={readerId + '-title'}
    >
      <SiNEWindow
        className="manuscript-front"
        surface="smoked"
        refCode={`SINE-LIB-${refSlug}`}
        cat={edition.type ? edition.type.toUpperCase() : pt ? 'MANUSCRITO' : 'MANUSCRIPT'}
        status={pt ? 'PERIÓDICO ABERTO · 1568 CI' : 'OPEN PERIODICAL · 1568 IC'}
        headerSlot={
          <a className="manuscript-back manuscript-back--bar" href={'#' + libraryPath}>
            ← {back}
          </a>
        }
        watermark
        ticks
      >
        <div className="manuscript-outlet-rule" aria-hidden="true">
          <span className="manuscript-outlet-stamp">{periodical.deskStamp}</span>
          <span className="manuscript-outlet-topic">{periodicalTopics[periodical.topic][locale]}</span>
        </div>

        <div className="manuscript-front-inner">
          <div className="manuscript-titleblock">
            <p className="lib-label manuscript-byline">{edition.attribution}</p>
            <h2 id={readerId + '-title'} tabIndex={-1} data-academy-heading>{edition.title}</h2>
            <p className="manuscript-subtitle">{edition.description}</p>
          </div>
          <dl className="manuscript-dossier-meta" aria-label={pt ? 'Ficha da publicação' : 'Publication record'}>
            <div>
              <dt>{pt ? 'PERIÓDICO' : 'OUTLET'}</dt>
              <dd>{periodical.outletName}</dd>
            </div>
            <div>
              <dt>{pt ? 'EDITORIA' : 'DESK'}</dt>
              <dd>{periodicalTopics[periodical.topic][locale]}</dd>
            </div>
            <div>
              <dt>{pt ? 'FORMATO' : 'FORMAT'}</dt>
              <dd>{edition.type ?? (pt ? 'Manuscrito' : 'Manuscript')}</dd>
            </div>
            <div>
              <dt>{pt ? 'EXTENSÃO' : 'EXTENT'}</dt>
              <dd>
                {headings.length} {pt ? 'seções' : headings.length === 1 ? 'section' : 'sections'} · ~{readingMinutes} min
              </dd>
            </div>
          </dl>
          <SiNECalibratedRule diamond />
          <SiNERecordSeal ring={pt ? 'BIBLIOTECA DO APOCACHYNTHION' : 'APOCACHYNTHION LIBRARY'} />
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
          <aside className="manuscript-rail">
            <nav className="manuscript-contents" aria-label={contents}>
              <div className="manuscript-contents-head">
                <strong className="lib-label">{contents}</strong>
                <span className="manuscript-contents-folio" aria-hidden="true">{folioDigits}</span>
              </div>
              <span className="manuscript-progress-track" aria-hidden="true">
                <span className="manuscript-progress-fill" />
              </span>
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
            <a className="manuscript-rail-return" href={'#' + libraryPath}>← {back}</a>
          </aside>
        )}
        <div className="manuscript-sheet">
          <div className="manuscript-sheet-head" aria-hidden="true">
            <span>REF: SINE-LIB-{refSlug}</span>
            <span>{periodical.outletName} · {pt ? '1568 CI' : '1568 IC'}</span>
          </div>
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
                  <span>{pt ? 'TROCA DE CARTAS // 1568 CI' : 'THREADED CORRESPONDENCE // 1568 IC'}</span>
                </div>
                <a
                  className="manuscript-thread-link pearl-interaction"
                  href={libraryEntryHref(periodical.thread.targetId)}
                >
                  <span className="manuscript-thread-title pearl-text">
                    {relatedEdition?.title ?? periodical.thread.targetTitle}
                  </span>
                  <span className="manuscript-thread-byline">
                    {relatedEdition?.attribution ?? periodical.thread.targetAttribution}
                  </span>
                  <span className="manuscript-thread-note">{periodical.thread.note}</span>
                  <span className="manuscript-thread-cta">
                    {pt
                      ? periodical.thread.relation === 'preceding' ? 'Ler a reportagem' : 'Ler a correspondência'
                      : 'Read correspondence'} <span aria-hidden="true">→</span>
                  </span>
                </a>
              </aside>
            )}

            <footer>
              <a className="manuscript-back" href={'#' + libraryPath}>← {back}</a>
              <span className="manuscript-provenance-foot">
                {pt
                  ? 'Redação de periódicos abertos · O texto reflete a opinião de quem o escreveu na época da publicação, em 1568 CI.'
                  : 'Open Periodicals Desk · Reflects author perspective at 1568 IC publication'}
              </span>
            </footer>
          </div>
        </div>
        <aside className="manuscript-marginalia" aria-label={pt ? 'Notas do arquivo' : 'Archival desk notes'}>
          {edition.keywords && edition.keywords.length > 0 && (
            <section className="manuscript-note-block">
              <div className="manuscript-note-kicker">{pt ? 'TERMOS INDEXADOS' : 'INDEXED TERMS'}</div>
              <ul className="manuscript-keywords">
                {edition.keywords.map((term) => (
                  <li key={term}>{term}</li>
                ))}
              </ul>
            </section>
          )}
          {periodical.thread && (
            <section className="manuscript-note-block manuscript-note-thread">
              <div className="manuscript-note-kicker">{periodical.thread.heading}</div>
              <a
                className="manuscript-related-card pearl-interaction"
                href={libraryEntryHref(periodical.thread.targetId)}
              >
                <span className="manuscript-related-ref">
                  {pt ? 'TROCA DE CARTAS' : 'CORRESPONDENCE'}
                </span>
                <span className="manuscript-related-title pearl-text">
                  {relatedEdition?.title ?? periodical.thread.targetTitle}
                </span>
                <span className="manuscript-related-byline">
                  {relatedEdition?.attribution ?? periodical.thread.targetAttribution}
                </span>
                <span className="manuscript-related-cta">
                  {pt
                    ? periodical.thread.relation === 'preceding' ? 'Ler a reportagem' : 'Ler a correspondência'
                    : 'Read correspondence'} <span aria-hidden="true">→</span>
                </span>
              </a>
            </section>
          )}
          {companionEntries.length > 0 && (
            <section className="manuscript-note-block manuscript-note-related">
              <div className="manuscript-note-kicker">
                {pt ? 'MAIS NA REDAÇÃO DE PERIÓDICOS' : 'MORE FROM THE PERIODICALS DESK'}
              </div>
              <ul className="manuscript-related-list">
                {companionEntries.map(({ entry, meta }) => (
                  <li key={entry.id}>
                    <a
                      className="manuscript-related-card pearl-interaction"
                      href={libraryEntryHref(entry.id)}
                    >
                      <span className="manuscript-related-ref">
                        REF: SINE-LIB-{entry.serial} · {periodicalTopics[meta.topic][locale]}
                      </span>
                      <span className="manuscript-related-title pearl-text">
                        {entry.edition.title}
                      </span>
                      <span className="manuscript-related-byline">
                        {entry.edition.attribution}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <div className="manuscript-note-provenance">
            <span className="manuscript-note-kicker">{pt ? 'NOTA DA REDAÇÃO' : 'EDITOR’S NOTE'}</span>
            <span>
              {pt
                ? 'Os artigos refletem a opinião de quem os escreveu em 1568 CI e não representam a posição oficial do Apocachynthion.'
                : 'Published in 1568 IC through the Open Periodicals Desk. Views expressed belong solely to their authors and carry no official Apocachynthion authority.'}
            </span>
          </div>
        </aside>
      </div>
    </article>
  );
}
