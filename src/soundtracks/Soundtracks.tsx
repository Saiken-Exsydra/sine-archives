import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, domMax, LayoutGroup, LazyMotion, m, useIsPresent } from 'motion/react';
import { imageProps, preloadImage, prepareImage, PublicationImage, type AssetId } from '../images/publication';
import { motionTokens, useMotionPreference } from '../motion/system';
import { useLocale } from '../site';
import { recordings } from './catalog';
import { clock, usePlayer } from './Playback';
import { Playhead, SoundIcon, Transport, Volume } from './SoundtrackControl';
import { closeSoundtracks, useSoundtracksOpen } from './location';

const coverSizes = '(max-width: 720px) 100px, (min-width: 2150px) 380px, 255px';
const trackEase = [0.22, 1, 0.36, 1] as const;
const textTiming = { duration: .35, ease: trackEase, opacity: { duration: .18 } };
const selectionSpring = { type: 'spring', stiffness: 500, damping: 40 } as const;
const textVariants = {
  enter: (direction: number) => ({ opacity: 0, y: 8 * direction, filter: 'blur(6px)' }),
  current: { opacity: 1, y: 0, filter: 'blur(0px)', transition: textTiming, transitionEnd: { filter: 'none' } },
  exit: (direction: number) => ({ opacity: 0, y: -6 * direction, filter: 'blur(6px)', transition: { duration: .16, ease: trackEase } }),
};
const fadeVariants = { enter: { opacity: 0 }, current: { opacity: 1, transition: { duration: .12 } },
  exit: { opacity: 0, transition: { duration: .08 } } };

function SoundCover({ cover, index, reduced }: { cover: AssetId; index: number; reduced: boolean }) {
  const [displayed, setDisplayed] = useState({ cover, available: true });
  useEffect(() => {
    const previous = recordings[(index - 1 + recordings.length) % recordings.length];
    const next = recordings[(index + 1) % recordings.length];
    preloadImage(previous.cover, coverSizes, 'low');
    preloadImage(next.cover, coverSizes, 'low');
  }, [index]);
  useEffect(() => {
    if (cover === displayed.cover) return;
    const request = new AbortController();
    void prepareImage(cover, coverSizes, request.signal).then(
      () => { if (!request.signal.aborted) setDisplayed({ cover, available: true }); },
      () => { if (!request.signal.aborted) setDisplayed({ cover, available: false }); },
    );
    return () => request.abort();
  }, [cover, displayed.cover]);
  return <div className="sound-art"><div className="sound-sleeve">
    <AnimatePresence initial={false}>
      {displayed.available && <m.img key={displayed.cover} {...imageProps(displayed.cover, coverSizes, '')}
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
        animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }} transition={{ duration: reduced ? motionTokens.control : motionTokens.selection, ease: trackEase }} />}
    </AnimatePresence>
  </div></div>;
}

function ListeningRoom() {
  const p = usePlayer()!;
  const { track } = p;
  const index = recordings.indexOf(track);
  const [direction, setDirection] = useState(1);
  const locale = useLocale();
  const pt = locale === 'pt-br';
  const title = pt ? 'Trilhas Sonoras' : 'Soundtracks';
  const artist = track.artist ?? (pt ? 'Artista desconhecido' : 'Unknown artist');
  const album = track.album ?? (pt ? 'Álbum desconhecido' : 'Unknown album');
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const reduced = useMotionPreference();
  const present = useIsPresent();
  const trackText = reduced ? fadeVariants : textVariants;
  function skip(offset: -1 | 1) {
    setDirection(offset);
    p.skip(offset);
  }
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
  return <m.dialog ref={dialog} className="sound-pane" aria-labelledby="sound-heading" layoutRoot layoutScroll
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
          <SoundCover cover={track.cover} index={index} reduced={reduced} />
          <AnimatePresence initial={false} mode="wait" custom={direction}>
            <m.div key={track.id} className="sound-notes" custom={direction} variants={trackText}
              initial="enter" animate="current" exit="exit">
              <small>{pt ? 'Cancao' : 'Song'} · {track.year}</small>
              <h2>{track.title}</h2><p className="sound-credit">{artist} <span>/</span> {album}</p>
              <p className="sound-summary">{track.summary[locale]}</p>
              <p className="sound-description">{track.subtitle[locale]} · {track.mood[locale]}</p>
            </m.div>
          </AnimatePresence>
          <div className="sound-console"><Playhead animated/><div className="sound-controls"><Transport onSkip={skip}/><Volume/></div></div>
        </section>
        <section className="sound-library" aria-labelledby="sound-heading">
          <div className="sound-catalog-title"><small>{pt ? 'Catálogo de áudio' : 'Audio catalog'}</small>
            <h1 id="sound-heading">{title}</h1>
          </div>
          <div className="sound-list-label"><span>{recordings.length} {pt ? 'faixas' : 'tracks'}</span><span>{pt ? 'Duração' : 'Duration'}</span></div>
          <LayoutGroup id="soundtrack-catalog"><ol className="sound-list">{recordings.map((entry, i) => {
            const selected = track.id === entry.id;
            const pause = selected && p.playing;
            return <li key={entry.id}><button type="button" className="sound-row pearl-interaction" aria-current={selected || undefined}
              aria-label={(pause ? (pt ? 'Pausar' : 'Pause') : (pt ? 'Tocar' : 'Play')) + ' ' + entry.title} onClick={() => {
                if (!selected) setDirection(i < index ? -1 : 1);
                p.toggle(entry);
              }}>
              {selected && <>
                <m.span className="sound-active-bg" aria-hidden="true" layoutId={reduced ? undefined : 'active-bg'} transition={{ layout: selectionSpring }} />
                <m.span className="sound-active-indicator" aria-hidden="true" layoutId={reduced ? undefined : 'active-indicator'} transition={{ layout: selectionSpring }} />
              </>}
              <span className="sound-index" aria-hidden="true">
                <AnimatePresence initial={false}>
                  <m.span key={selected ? 'waveform' : 'number'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    {selected ? <span className="sound-wave" data-playing={pause}><SoundIcon name="waveform" /></span> : String(i + 1).padStart(2, '0')}
                  </m.span>
                </AnimatePresence>
              </span>
              <PublicationImage className="sound-thumb" asset={entry.cover} alt="" sizes="auto, 64px" fit="cover" />
              <span className="sound-track-info"><strong className="pearl-text">{entry.title}</strong>
                <small>{entry.artist ?? (pt ? 'Artista desconhecido' : 'Unknown artist')}</small></span>
              <span className="sound-mood">{entry.mood[locale]}</span><time>{clock(entry.duration)}</time>
            </button></li>;
          })}</ol></LayoutGroup>
        </section>
        <section className="sound-details" aria-labelledby="sound-details-heading">
          <h2 id="sound-details-heading">{pt ? 'Detalhes da faixa' : 'Track details'}</h2>
          <AnimatePresence initial={false} mode="wait" custom={direction}>
            <m.div key={track.id} custom={direction} variants={trackText}
              initial="enter" animate="current" exit="exit">
              <p className="sound-summary">{track.summary[locale]}</p>
              <dl>
                <div><dt>{pt ? 'Artista' : 'Artist'}</dt><dd>{artist}</dd></div>
                <div><dt>{pt ? 'Álbum' : 'Album'}</dt><dd>{album}</dd></div>
                <div><dt>{pt ? 'Ano' : 'Year'}</dt><dd>{track.year}</dd></div>
                <div><dt>{pt ? 'Registro' : 'Record'}</dt><dd>{track.subtitle[locale]}</dd></div>
                <div><dt>{pt ? 'Atmosfera' : 'Mood'}</dt><dd className="sound-description">{track.mood[locale]}</dd></div>
              </dl>
            </m.div>
          </AnimatePresence>
        </section>
      </div>
    </div>
  </m.dialog>;
}
export function Soundtracks() {
  const open = useSoundtracksOpen();
  return <LazyMotion features={domMax}><AnimatePresence>{open && <ListeningRoom />}</AnimatePresence></LazyMotion>;
}
