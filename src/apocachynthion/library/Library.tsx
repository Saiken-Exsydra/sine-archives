import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { LanguageSelector, useLocale } from '../../site';
import { PublicationImage, isAssetId } from '../../images/publication';
import { parseDossier } from '../../grand-index/dossierDocument';
import {
  catalog,
  fold,
  foundationalId,
  libraryPath,
  publications,
  type LibraryEdition,
} from '../../content/library';
import { InscriptionPlate } from './InscriptionPlate';
import './library.css';

function Collection() {
  const locale = useLocale();
  const pt = locale === 'pt-br';
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('');
  const [initial, setInitial] = useState('');
  const entries = useMemo(() => catalog(locale), [locale]);
  const subjects = new Map(entries.flatMap(({ edition }) => Object.entries(edition.subjects ?? {})));
  const letters = [...new Set(entries.map(({ edition }) => fold(edition.title).charAt(0).toUpperCase()))];
  const terms = fold(query.trim()).split(/\s+/);
  const results = entries.filter(
    ({ edition, search }) =>
      terms.every((term) => search.includes(term)) &&
      (!subjects.has(subject) || Object.hasOwn(edition.subjects ?? {}, subject)) &&
      (!letters.includes(initial) || fold(edition.title).startsWith(initial.toLowerCase())),
  );
  return (
    <section className="lib-catalog" aria-labelledby="collection-title">
      <div className="lib-catalog-head">
        <h2 id="collection-title" tabIndex={-1}>
          {pt ? 'A coleção' : 'The collection'}
        </h2>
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
      {subjects.size > 1 && (
        <label>
          {pt ? 'Assunto' : 'Subject'}{' '}
          <select value={subjects.has(subject) ? subject : ''} onChange={(e) => setSubject(e.target.value)}>
            <option value="">{pt ? 'Todos' : 'All'}</option>
            {[...subjects].map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
      )}
      {letters.length > 1 && (
        <label>
          {pt ? 'Inicial do título' : 'Title initial'}{' '}
          <select
            value={letters.includes(initial) ? initial : ''}
            onChange={(e) => setInitial(e.target.value)}
          >
            <option value="">A–Z</option>
            {letters.map((letter) => (
              <option key={letter}>{letter}</option>
            ))}
          </select>
        </label>
      )}
      {results.length ? (
        <ul>
          {results.map(({ id, edition: e }) => (
            <li key={id}>
              {e.illustration && <PublicationImage {...e.illustration} sizes="96px" />}
              <div>
                <h3>
                  <a href={'#' + libraryPath + '/' + id}>{e.title}</a>
                </h3>
                <p>{e.description}</p>
                <small>
                  {[e.attribution, e.type, ...Object.values(e.subjects ?? {})].filter(Boolean).join(' · ')}
                </small>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="lib-empty" role="status">
          {query.trim() || entries.length
            ? pt
              ? 'Nenhuma publicação encontrada.'
              : 'No publications match your search.'
            : pt
              ? 'As primeiras publicações da coleção estão em preparação.'
              : 'The first publications in this collection are in preparation.'}
        </p>
      )}
    </section>
  );
}

function Manuscript({ edition }: { edition: LibraryEdition }) {
  const pt = useLocale() === 'pt-br';
  const { body, headings } = useMemo(
    () =>
      parseDossier(edition.markdown, (source, alt) => {
        if (source === 'diagram:inscription') return <InscriptionPlate />;
        return isAssetId(source) ? (
          <PublicationImage asset={source} sizes="min(90vw, 720px)" alt={alt} />
        ) : (
          alt
        );
      }),
    [edition],
  );
  useEffect(() => {
    const focusHeading = () => {
      const heading = new URLSearchParams(location.hash.split('?')[1]).get('heading');
      if (heading) document.getElementById('dossier-' + heading)?.focus();
    };
    focusHeading();
    window.addEventListener('hashchange', focusHeading);
    return () => window.removeEventListener('hashchange', focusHeading);
  }, [edition]);
  return (
    <article className="lib-reader">
      <a href={'#' + libraryPath}>← {pt ? 'Biblioteca' : 'Library'}</a>
      <h2>{edition.title}</h2>
      <p>{edition.attribution}</p>
      {headings.length > 0 && (
        <nav aria-label={pt ? 'Sumário' : 'Contents'}>
          {headings.map((h) => (
            <a key={h.id} href={location.hash.split('?')[0] + '?heading=' + encodeURIComponent(h.id)}>
              {h.label}
            </a>
          ))}
        </nav>
      )}
      {body}
    </article>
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
  const featured = publications.find((p) => p.id === foundationalId)?.editions[locale];
  const edition = publications.find((p) => p.id === documentId)?.editions[locale];
  return (
    <section className="library">
      <div className="lib-inner">
        <header className="lib-mast">
          <div>
            <PublicationImage asset="apocachynthion-emblem" alt="" sizes="56px" loading="eager" />
            <h1 tabIndex={-1} data-academy-heading>
              {name}
            </h1>
          </div>
          {navigation}
          <LanguageSelector compact />
        </header>
        {documentId ? (
          edition ? (
            <Manuscript edition={edition} />
          ) : (
            <p>
              {pt ? 'Edição indisponível.' : 'Edition unavailable.'} <a href={'#' + libraryPath}>{name}</a>
            </p>
          )
        ) : (
          <>
            <section className="lib-feature">
              <div className="lib-feature-copy">
                <p className="lib-label">
                  {pt
                    ? 'O Apocachynthion — Estudos fundamentais'
                    : 'The Apocachynthion — Foundational studies'}
                </p>
                <h2>
                  {pt ? 'O ' : 'The '}
                  <em>Index</em> Theorem
                </h2>
                <p className="lib-sub">
                  {pt
                    ? 'Sobre a Página, sua Sintaxe e a linguagem de Redactory'
                    : 'On the Page, its Syntax, and the Language of Redactory'}
                </p>
                <p className="lib-intro">
                  {pt
                    ? 'Por que chamamos nosso universo de Página? Por que os praticantes de Redactory recebem nomes de instrumentos de escrita? E o que, precisamente, um Redactor altera?'
                    : 'Why do we call our universe a Page? Why are its practitioners named after writing instruments? And what, precisely, does a Redactor redact?'}
                </p>
                <div className="lib-feature-end">
                  {featured ? (
                    <a href={'#' + libraryPath + '/' + foundationalId}>
                      {pt ? 'Ler a publicação' : 'Read publication'} →
                    </a>
                  ) : (
                    <p className="lib-status">
                      {pt ? 'Manuscrito em preparação' : 'Manuscript in preparation'}
                    </p>
                  )}
                  <button
                    className="lib-jump"
                    onClick={() => document.getElementById('collection-title')?.focus()}
                  >
                    {pt ? 'A coleção' : 'The collection'} ↓
                  </button>
                </div>
              </div>
              <InscriptionPlate />
            </section>
            <Collection />
          </>
        )}
      </div>
    </section>
  );
}
