import { useRef, useState, type ReactNode } from 'react';
import { SiNEPanel } from '../../chrome/SiNEWindow';
import { useMotionPreference } from '../../motion/system';
import { useLocale } from '../../site';
import type { Locale } from '../../content';
import { preloadImage, PublicationImage } from '../../images/publication';
import { AcademyReader } from './AcademyReader';
import {
  catalog,
  fold,
  foundationalId,
  libraryPath,
  publications,
} from '../../content/library';
import { InscriptionPlate } from './InscriptionPlate';
import {
  periodicalTopics,
  topicIds,
  resolvePeriodicalMeta,
  type PeriodicalTopicId,
} from './periodicals';
import './library.css';

const emblemSizes = '56px';
const illustrationSizes = '96px';

export function preloadLibrary(locale: Locale) {
  preloadImage('apocachynthion-emblem-monochrome', emblemSizes, 'low');
  for (const { edition } of catalog(locale).slice(0, 3)) {
    if (edition.illustration) preloadImage(edition.illustration.asset, illustrationSizes, 'low');
  }
}

function Collection() {
  const locale = useLocale();
  const pt = locale === 'pt-br';
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<PeriodicalTopicId>('all');
  const entries = catalog(locale);
  const terms = fold(query.trim()).split(/\s+/).filter(Boolean);

  // Present the 8 Redactory-focused 1568 IC periodicals first in the Open Periodicals Desk
  const ordered = [...entries].sort((a, b) => {
    const aCore = resolvePeriodicalMeta(a.id, locale).redactoryCore ? 0 : 1;
    const bCore = resolvePeriodicalMeta(b.id, locale).redactoryCore ? 0 : 1;
    if (aCore !== bCore) return aCore - bCore;
    return a.edition.title.localeCompare(b.edition.title, locale);
  });

  const results = ordered.filter(({ id, search }) => {
    const meta = resolvePeriodicalMeta(id, locale);
    const topicMatch = topic === 'all' || meta.topic === topic;
    const queryMatch = terms.every((term) => search.includes(term));
    return topicMatch && queryMatch;
  });

  return (
    <section className="lib-catalog" aria-labelledby="collection-title">
      <div className="lib-catalog-head">
        <div className="lib-catalog-titlegroup">
          <span className="lib-desk-kicker">{pt ? '1568 CI' : '1568 IC'} · {entries.length} {pt ? 'PUBLICAÇÕES' : 'PUBLICATIONS'}</span>
          <h2 id="collection-title" tabIndex={-1}>
            {pt ? 'A coleção' : 'The collection'}
          </h2>
        </div>
        <label className="lib-search">
          <svg viewBox="0 0 24 24" width="19" fill="none" stroke="currentColor" aria-hidden="true">
            <circle cx="10" cy="10" r="6.5" />
            <path d="m15 15 6 6" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={pt ? 'Pesquisar publicações' : 'Search publications'}
            placeholder={pt ? 'Pesquisar publicações' : 'Search publications'}
          />
        </label>
      </div>

      {/* Topic Filter Hairline Bar */}
      <div className="lib-topic-bar sine-toggles" role="group" aria-label={pt ? 'Filtrar publicações por assunto' : 'Filter publications by desk topic'}>
        {topicIds.map((id) => {
          const selected = topic === id;
          const count =
            id === 'all'
              ? ordered.length
              : ordered.filter((entry) => resolvePeriodicalMeta(entry.id, locale).topic === id).length;
          return (
            <button
              key={id}
              type="button"
              className="lib-topic-btn"
              aria-pressed={selected}
              data-selected={selected}
              data-topic={id}
              onClick={() => setTopic(id)}
            >
              <span>{periodicalTopics[id][locale]}</span>
              <span className="lib-topic-count" aria-hidden="true">
                {String(count).padStart(2, '0')}
              </span>
            </button>
          );
        })}
      </div>

      {results.length ? (
        <ul>
          {results.map(({ id, edition: e, serial }) => {
            const meta = resolvePeriodicalMeta(id, locale);
            return (
              <SiNEPanel
                as="li"
                key={id}
                surface="clear"
                interactive
                className="lib-catalog-card"
                data-outlet={meta.outletKey}
              >
                {e.illustration && <PublicationImage {...e.illustration} sizes={illustrationSizes} />}
                <div className="lib-catalog-copy">
                  <span className="sine-panel-tag lib-entry-ref">
                    <span className="lib-serial" aria-hidden="true">
                      REF: SINE-LIB-{serial}
                    </span>
                    <span className="lib-entry-topic"> · {periodicalTopics[meta.topic][locale]}</span>
                    {e.type ? ` · ${e.type}` : ''}
                  </span>
                  <h3>
                    <a href={'#' + libraryPath + '/' + id}>{e.title}</a>
                  </h3>
                  <p>{e.description}</p>
                  <small>
                    <span className="lib-byline">{e.attribution}</span>
                    <span> · {pt ? '1568 CI' : '1568 IC'}</span>
                    {meta.thread?.relation === 'subsequent' && (
                      <span className="lib-thread-pill"> · {pt ? 'TROCA DE CARTAS' : 'THREADED CORRESPONDENCE'}</span>
                    )}
                  </small>
                </div>
                <PublicationImage
                  asset="apocachynthion-emblem-monochrome"
                  className="lib-entry-mark"
                  alt=""
                  sizes="96px"
                />
              </SiNEPanel>
            );
          })}
        </ul>
      ) : (
        <p className="lib-empty" role="status">
          {query.trim() || entries.length
            ? pt
              ? 'Nenhuma publicação encontrada.'
              : 'No publications match your search.'
            : pt
              ? 'Nenhuma publicação nesta coleção.'
              : 'No publications in this collection.'}
        </p>
      )}
    </section>
  );
}

export function Library({
  name,
  navigation,
  documentId,
}: {
  name: string;
  navigation: ReactNode;
  documentId?: string;
}) {
  const locale = useLocale();
  const pt = locale === 'pt-br';
  const reduced = useMotionPreference();
  const inner = useRef<HTMLDivElement>(null);
  const featured = publications.find((p) => p.id === foundationalId)?.editions[locale];
  const edition = publications.find((p) => p.id === documentId)?.editions[locale];
  return (
    <section className="library">
      <div className="lib-inner" ref={inner}>
        <header className="lib-mast">
          <h1 tabIndex={-1} data-academy-heading={edition ? undefined : ''}>
            <a className="lib-home pearl-interaction" href={'#' + libraryPath} aria-current={documentId ? undefined : 'page'}>
              <PublicationImage asset="apocachynthion-emblem-monochrome" className="academy-monochrome-mark" alt="" sizes={emblemSizes} loading="eager" />
              <span className="pearl-text">{name}</span>
            </a>
          </h1>
          <span className="lib-desk-badge">{pt ? 'PERIÓDICOS ABERTOS · 1568 CI' : 'OPEN PERIODICALS · 1568 IC'}</span>
          {navigation}
        </header>
        {documentId ? (
          edition ? (
            <AcademyReader documentId={documentId} edition={edition} />
          ) : (
            <p>
              {pt ? 'Edição indisponível.' : 'Edition unavailable.'} <a href={'#' + libraryPath}>{name}</a>
            </p>
          )
        ) : (
          <>
            <div className="lib-provenance" role="note">
              <span className="lib-provenance-tag">{pt ? 'NOTA DA REDAÇÃO' : 'EDITOR’S NOTE'}</span>
              <span className="lib-provenance-text">
                {pt
                  ? 'Os artigos refletem a opinião de quem os escreveu e não representam a posição oficial do Apocachynthion.'
                  : 'These articles express their authors’ views. They carry no official authority within the Apocachynthion.'}
              </span>
            </div>
            <SiNEPanel as="section" surface="smoked" grain className="lib-feature">
              <div className="lib-feature-copy">
                {featured && (
                  <>
                    <p className="lib-label">
                      REF: SINE-LIB-00 · {pt ? 'DESTAQUE' : 'FEATURED'}{featured.type ? ` · ${featured.type}` : ''}
                    </p>
                    <h2>{featured.title}</h2>
                    <p className="lib-sub">{featured.description}</p>
                    <p className="lib-intro">{featured.attribution}</p>
                  </>
                )}
                <div className="lib-feature-end">
                  {featured ? (
                    <a className="lib-read" href={'#' + libraryPath + '/' + foundationalId}>
                      {pt ? 'Ler a publicação' : 'Read publication'} <span aria-hidden="true">→</span>
                    </a>
                  ) : (
                    <p className="lib-status">
                      {pt ? 'Sem edição publicada' : 'No published edition'}
                    </p>
                  )}
                  <button
                    className="lib-jump"
                    onClick={() => {
                      const heading = inner.current?.querySelector<HTMLElement>('#collection-title');
                      heading?.focus({ preventScroll: true });
                      heading?.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' });
                    }}
                  >
                    {pt ? 'A coleção' : 'The collection'} ↓
                  </button>
                </div>
              </div>
              <InscriptionPlate />
            </SiNEPanel>
            <Collection />
          </>
        )}
      </div>
    </section>
  );
}
