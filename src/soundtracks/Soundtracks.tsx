import { useEffect, useLayoutEffect, useRef } from 'react';
import { AnimatePresence, m, useIsPresent } from 'motion/react';
import { PublicationImage } from '../images/publication';
import { motionTokens, useMotionPreference } from '../motion/system';
import { useLocale } from '../site';
import { recordings } from './catalog';
import { clock, usePlayer } from './Playback';
import { Playhead, SoundIcon, Transport, Volume } from './SoundtrackControl';
import { closeSoundtracks, useSoundtracksOpen } from './location';

const coverSizes = '(max-width: 720px) 100px, (min-width: 2150px) 380px, 255px';

function ListeningRoom() {
  const p = usePlayer()!;
  const { track } = p;
  const locale = useLocale();
  const pt = locale === 'pt-br';
  const title = pt ? 'Trilhas Sonoras' : 'Soundtracks';
  const artist = track.artist ?? (pt ? 'Artista desconhecido' : 'Unknown artist');
  const album = track.album ?? (pt ? 'Álbum desconhecido' : 'Unknown album');
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const reduced = useMotionPreference();
  const present = useIsPresent();
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    close.current?.focus({ preventScroll: true });
    return () => element.close();
  }, []);
  useEffect(() => {
    const previous = document.title;
    const caption = title + ' · SiNE Archives';
    document.title = caption;
    return () => { if (document.title === caption) document.title = previous; };
  }, [title]);
  return <m.dialog ref={dialog} className="sound-pane" aria-labelledby="sound-heading"
    onCancel={e => { e.preventDefault(); closeSoundtracks(); }}
    initial={reduced ? false : { opacity: 0, y: -18 }} animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: reduced ? 0 : -12 }} transition={{ duration: reduced ? 0 : motionTokens.selection, ease: motionTokens.ease }}>
    <div className="sound-sheet" inert={!present}>
      <header className="sound-mast">
        <div className="sound-signature"><SoundIcon name="waveform" /><span>SiNE Archives</span></div>
        <button className="sound-close" ref={close} onClick={closeSoundtracks} aria-label={pt ? 'Fechar trilhas sonoras' : 'Close soundtracks'}>
          {pt ? 'Fechar' : 'Close'}
        </button>
      </header>
      <div className="sound-layout">
        <section className="sound-deck" aria-label={pt ? 'Canal sonoro' : 'Sound channel'}>
          <div className="sound-deck-label"><span>{pt ? 'Canal sonoro' : 'Sound channel'}</span>
            <span role="status">{p.failed ? (pt ? 'Áudio indisponível' : 'Audio unavailable') :
              p.playing ? (pt ? 'Em reprodução' : 'Now playing') : p.audio.current?.dataset.recording
                ? (pt ? 'Em pausa' : 'Paused') : (pt ? 'Canal pronto' : 'Channel ready')}</span></div>
          <div className="sound-art"><div className="sound-sleeve">
            <PublicationImage asset={track.cover} alt="" fit="contain" sizes={coverSizes} loading="eager"/>
          </div></div>
          <div className="sound-notes">
            <small>{pt ? 'Cancao' : 'Song'} · {track.year}</small>
            <h2>{track.title}</h2><p className="sound-credit">{artist} <span>/</span> {album}</p>
            <p className="sound-summary">{track.summary[locale]}</p>
            <p className="sound-description">{track.subtitle[locale]} · {track.mood[locale]}</p>
          </div>
          <div className="sound-console"><Playhead/><div className="sound-controls"><Transport/><Volume/></div></div>
        </section>
        <section className="sound-library" aria-labelledby="sound-heading">
          <div className="sound-catalog-title"><small>{pt ? 'Catálogo de áudio' : 'Audio catalog'}</small>
            <h1 id="sound-heading">{title}</h1>
          </div>
          <div className="sound-list-label"><span>{recordings.length} {pt ? 'faixas' : 'tracks'}</span><span>{pt ? 'Duração' : 'Duration'}</span></div>
          <ol className="sound-list">{recordings.map((entry, i) => {
            const selected = track.id === entry.id;
            const pause = selected && p.playing;
            return <li key={entry.id}><button type="button" className="sound-row pearl-interaction" aria-current={selected || undefined}
              aria-label={(pause ? (pt ? 'Pausar' : 'Pause') : (pt ? 'Tocar' : 'Play')) + ' ' + entry.title} onClick={() => p.toggle(entry)}>
              <span className="sound-index">{selected ? <SoundIcon name={pause ? 'waveform' : 'play'} /> : String(i + 1).padStart(2, '0')}</span>
              <PublicationImage className="sound-thumb" asset={entry.cover} alt="" sizes="auto, 64px" fit="cover" />
              <span className="sound-track-info"><strong className="pearl-text">{entry.title}</strong>
                <small>{entry.artist ?? (pt ? 'Artista desconhecido' : 'Unknown artist')}</small></span>
              <span className="sound-mood">{entry.mood[locale]}</span><time>{clock(entry.duration)}</time>
            </button></li>;
          })}</ol>
        </section>
        <section className="sound-details" aria-labelledby="sound-details-heading">
          <h2 id="sound-details-heading">{pt ? 'Detalhes da faixa' : 'Track details'}</h2>
          <p className="sound-summary">{track.summary[locale]}</p>
          <dl>
            <div><dt>{pt ? 'Artista' : 'Artist'}</dt><dd>{artist}</dd></div>
            <div><dt>{pt ? 'Álbum' : 'Album'}</dt><dd>{album}</dd></div>
            <div><dt>{pt ? 'Ano' : 'Year'}</dt><dd>{track.year}</dd></div>
            <div><dt>{pt ? 'Registro' : 'Record'}</dt><dd>{track.subtitle[locale]}</dd></div>
            <div><dt>{pt ? 'Atmosfera' : 'Mood'}</dt><dd className="sound-description">{track.mood[locale]}</dd></div>
          </dl>
        </section>
      </div>
    </div>
  </m.dialog>;
}
export function Soundtracks() {
  const open = useSoundtracksOpen();
  return <AnimatePresence>{open && <ListeningRoom />}</AnimatePresence>;
}
