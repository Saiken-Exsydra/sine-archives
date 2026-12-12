import { SiNEDiamond, SiNEPlusColumn } from '../chrome/markers';
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, LayoutGroup, m, useIsPresent } from 'motion/react';
import { SiNEWindow } from '../chrome/SiNEWindow';
import { PublicationImage } from '../images/publication';
import { motionTokens, useMotionPreference } from '../motion/system';
import { useLocale } from '../site';
import { recordings } from './catalog';
import { clock, usePlayer } from './Playback';
import { Playhead, SoundIcon, Transport, Volume } from './SoundtrackControl';
import { SoundCover } from './SoundCover';
import { closeSoundtracks } from './location';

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
  const signature = useRef<HTMLDivElement>(null);
  // The shared hook also updates when the preference changes with the dialog open.
  const reduced = useMotionPreference();
  const present = useIsPresent();
  const trackText = reduced ? fadeVariants : textVariants;
  const panelTiming = { duration: reduced ? .12 : motionTokens.selection, ease: motionTokens.ease };
  function skip(offset: -1 | 1) {
    setDirection(offset);
    p.skip(offset);
  }
  function handleKeys(event: KeyboardEvent<HTMLDialogElement>) {
    if (!present || event.defaultPrevented || event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = event.target;
    if (!(target instanceof HTMLElement) || target.isContentEditable || target.closest('input, textarea, select, [role="textbox"]')) return;
    if (event.key === ' ' && !target.closest('button, a[href], summary')) {
      event.preventDefault();
      if (!event.repeat) p.toggle();
      return;
    }
    const offset = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1
      : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
    if (!offset) return;
    event.preventDefault();
    if (event.repeat) return;
    skip(offset);
    if (target.closest('.sound-row')) {
      const next = (index + offset + recordings.length) % recordings.length;
      event.currentTarget.querySelectorAll<HTMLButtonElement>('.sound-row')[next]?.focus();
    }
  }
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    signature.current?.focus({ preventScroll: true });
    return () => element.close();
  }, []);
  useEffect(() => {
    const previous = document.title;
    const caption = title + ' · SiNE Archives';
    document.title = caption;
    return () => { if (document.title === caption) document.title = previous; };
  }, [title]);
  return <m.dialog ref={dialog} className="sound-pane" aria-labelledby="sound-heading" layoutRoot layoutScroll
    onCancel={e => { e.preventDefault(); closeSoundtracks(); }} onKeyDown={handleKeys}>
    <m.div className="sound-diffusion" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      exit={{ opacity: 0 }} transition={panelTiming} />
    <m.div className="sound-backdrop" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      exit={{ opacity: 0 }} transition={panelTiming} />
    <m.div className="sound-sheet" inert={!present}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: .99 }}
      animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: .99 }} transition={panelTiming}>
      <SiNEWindow
        className="sound-window"
        surface="obsidian"
        refCode="SINE-AUD-008"
        cat={pt ? 'SALA DE AUDIÇÃO' : 'LISTENING ROOM'}
        headerSlot={<span className="mark-meta sound-track-count" aria-hidden="true">
          Tracks {String(index + 1).padStart(2, '0')} / {String(recordings.length).padStart(2, '0')}
        </span>}
        status={p.playing ? 'AUDIO // LIVE' : 'CHANNEL // READY'}
        watermark
        ticks
        animateChrome={false}
      >
      <div className="sound-window-inner">
      <header className="sound-mast">
        <div className="sound-signature" ref={signature} tabIndex={-1}><SoundIcon name="waveform" /><span>SiNE Archives</span></div>
        <button className="sound-close" onClick={closeSoundtracks} aria-label={pt ? 'Fechar trilhas sonoras' : 'Close soundtracks'}>
          {pt ? 'Fechar' : 'Close'}
        </button>
      </header>
      <div className="sound-announcement" aria-live="polite" aria-atomic="true">
        {pt ? 'Faixa selecionada' : 'Selected track'}. {track.title}
      </div>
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
              <small>{pt ? 'Canção' : 'Song'} · {track.year}</small>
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
          <div className="sound-register"><SiNEPlusColumn />
          <LayoutGroup id="soundtrack-catalog"><m.ol className="sound-list" role="list" initial="closed" animate="open"
            variants={{ open: { transition: { staggerChildren: reduced ? 0 : .04 } } }}>
          {recordings.map((entry, i) => {
            const selected = track.id === entry.id;
            const pause = selected && p.playing;
            return <m.li key={entry.id} variants={{ closed: reduced ? { opacity: 0 } : { opacity: 0, y: 8 },
              open: reduced ? { opacity: 1 } : { opacity: 1, y: 0 } }} transition={panelTiming}>
              <button type="button" className="sound-row pearl-interaction" aria-current={selected || undefined}
                aria-label={(pause ? (pt ? 'Pausar' : 'Pause') : (pt ? 'Tocar' : 'Play')) + ' ' + entry.title}
                aria-describedby={`sound-artist-${entry.id} sound-mood-${entry.id} sound-duration-${entry.id}`} onClick={() => {
                  if (!selected) setDirection(i < index ? -1 : 1);
                  p.toggle(entry);
                }}>
                {selected && <>
                  <m.span className="sound-active-bg" aria-hidden="true" layoutId={reduced ? undefined : 'active-bg'} transition={{ layout: selectionSpring }} />
                  <m.span className="sound-active-indicator" aria-hidden="true" layoutId={reduced ? undefined : 'active-indicator'} transition={{ layout: selectionSpring }} />
                </>}
                <span className="sound-index" aria-hidden="true">
                  {pause && <SiNEDiamond />}TRK-{String(i + 1).padStart(2, '0')}
                </span>
                <PublicationImage className="sound-thumb" asset={entry.cover} alt="" sizes="auto, 64px" fit="cover" />
                <span className="sound-track-info"><strong className="pearl-text">{entry.title}</strong>
                  <small id={`sound-artist-${entry.id}`}>{entry.artist ?? (pt ? 'Artista desconhecido' : 'Unknown artist')}</small></span>
                <span className="sound-mood" id={`sound-mood-${entry.id}`}>{entry.mood[locale]}</span>
                <time id={`sound-duration-${entry.id}`} dateTime={`PT${Math.floor(entry.duration)}S`}>{clock(entry.duration)}</time>
              </button>
            </m.li>;
          })}</m.ol></LayoutGroup>
          </div>
        </section>
        <section className="sound-details" aria-labelledby="sound-details-heading">
          <h2 id="sound-details-heading">{pt ? 'Detalhes da faixa' : 'Track details'}</h2>
          <AnimatePresence initial={false} mode="wait" custom={direction}>
            <m.div key={track.id} className="sound-details-content" custom={direction} variants={trackText}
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
      </SiNEWindow>
    </m.div>
  </m.dialog>;
}

export default function ListeningRoomShell({ open }: { open: boolean }) {
  return <AnimatePresence>{open && <ListeningRoom />}</AnimatePresence>;
}
