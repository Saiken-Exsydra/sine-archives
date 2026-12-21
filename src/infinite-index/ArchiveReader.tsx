import { useLayoutEffect, useRef, useState } from 'react';
import { ArchiveMark } from './ArchiveMark';
import { archivePath, archiveTopics, type ArchiveTopic } from './archiveRoutes';
import { useLocale } from '../site';
import { cosmology } from './cosmology';

const number = (n: number) => String(n).padStart(2, '0');
const total = number(archiveTopics.length);
const arrow = <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
  <path d="M2 12H21M14 5l7 7-7 7"/>
</svg>;

const searchable = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

function Directory({ close }: { close: () => void }) {
  const locale = useLocale();
  const pt = locale === 'pt-br';
  const entries = cosmology[locale];
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const term = searchable(query.trim());
  const matches = archiveTopics.filter(key => {
    const { title, tag, question, lead, paragraphs } = entries[key];
    return [title, tag, question, lead, ...paragraphs].some(text => searchable(text).includes(term));
  });

  return <>
    <div className="arc-tools">
      <h2 className="arc-micro" id="arc-dialog-title">{pt ? 'Verbetes de cosmologia' : 'Cosmology entries'}</h2>
      <button type="button" className="arc-exit" aria-label={pt ? 'Fechar lista' : 'Close entries'} onClick={close}>
        <svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.25">
          <path d="M5 5l14 14M5 19 19 5" />
        </svg>
      </button>
    </div>
    <form className="arc-find" role="search" onSubmit={event => {
      event.preventDefault();
      if (matches.length) location.hash = archivePath(matches[0]);
    }}>
      <svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
        <circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/>
      </svg>
      <input ref={input} type="search" aria-label={pt ? 'Buscar verbetes' : 'Search entries'} placeholder={pt ? 'Buscar verbetes' : 'Search entries'} autoComplete="off"
        value={query} onChange={event => setQuery(event.target.value)} />
      <span className="arc-micro" role="status">{number(matches.length)} / {total}</span>
    </form>
    {matches.map(key => <a key={key} className="arc-row pearl-interaction" href={'#' + archivePath(key)}>
      <ArchiveMark topic={key} />
      <span><strong className="pearl-text">{entries[key].title}</strong><small>{entries[key].question}</small></span>
      {arrow}
    </a>)}
    {!matches.length && <p className="arc-empty">{pt ? 'Nenhum resultado.' : 'No matching entries.'} <button onClick={() => {
      setQuery('');
      input.current?.focus();
    }}>{pt ? 'Limpar busca' : 'Clear search'}</button></p>}
  </>;
}

function Reading({ topic }: { topic: ArchiveTopic }) {
  const locale = useLocale();
  const pt = locale === 'pt-br';
  const entries = cosmology[locale];
  const entry = entries[topic];
  return <>
    <div className="arc-tools">
      <a className="arc-micro" href={'#' + archivePath('map')}>{arrow} {pt ? 'Voltar ao mapa' : 'Back to map'}</a>
      <span className="arc-micro">{number(archiveTopics.indexOf(topic) + 1)} / {total}</span>
    </div>
    <article className="arc-prose">
      <ArchiveMark topic={topic} />
      <p className="arc-micro">{entry.tag}</p>
      <h2 tabIndex={-1} id="arc-dialog-title">{entry.title}</h2>
      <p className="arc-lead">{entry.lead}</p>
      {entry.paragraphs.map(text => <p key={text}>{text}</p>)}
      <h3 className="arc-micro">{pt ? 'Leia também' : 'Read alongside'}</h3>
      <div className="arc-see">
        {entry.related.map(key => <a key={key} href={'#' + archivePath(key)}>{entries[key].title}{arrow}</a>)}
      </div>
    </article>
  </>;
}

export function ArchiveReader({ topic, close }: { topic?: ArchiveTopic; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useLayoutEffect(() => {
    const el = dialog.current!;
    el.scrollTop = 0;
    el.querySelector<HTMLElement>(topic ? 'h2' : 'input')?.focus({ preventScroll: true });
  }, [topic]);

  return <dialog className="arc-dialog" ref={dialog} aria-labelledby="arc-dialog-title"
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const box = event.currentTarget.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) close();
    }}>
    {topic ? <Reading key={topic} topic={topic} /> : <Directory close={close} />}
  </dialog>;
}
