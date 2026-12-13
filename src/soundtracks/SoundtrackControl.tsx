import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { motionTokens, useMotionPreference } from '../motion/system';
import { imageProps } from '../images/publication';
import { useLocale } from '../site';
import { recordings } from './catalog';
import { SoundCover } from './SoundCover';
import { clock, usePlayer } from './Playback';
import { openSoundtracks, useSoundtracksOpen } from './location';
import './soundtracks.css';

type Icon = 'waveform' | 'waveform-slash' | 'play' | 'pause' | 'next' | 'previous' | 'speaker-mute' | 'speaker-low' | 'speaker-high';
export function SoundIcon({ name }: { name: Icon }) {
  const { src } = imageProps(`audio-${name}`, '20px', '');
  return <span className="sound-icon" aria-hidden="true" style={{ maskImage: `url("${src}")` }} />;
}
export function SoundButton({ icon, label, action, primary }: { icon: Icon; label: string; action: () => void; primary?: boolean }) {
  return <button className={'sound-key' + (primary ? ' primary' : '')} type="button" aria-label={label} title={label} onClick={action}>
    <SoundIcon name={icon} />
  </button>;
}
export function Playhead() {
  const { audio, track, cue } = usePlayer()!;
  const pt = useLocale() === 'pt-br';
  const reduced = useMotionPreference();
  const [position, setPosition] = useState(0);
  useLayoutEffect(() => {
    const element = audio.current!;
    const update = () => setPosition(element.dataset.recording === track.id ? element.currentTime : 0);
    update();
    element.addEventListener('timeupdate', update);
    return () => element.removeEventListener('timeupdate', update);
  }, [audio, track]);
  const slider = <input type="range" aria-label={pt ? 'Posição na faixa' : 'Seek position'} min="0" max={track.duration} step=".1"
    value={position} aria-valuetext={clock(position)} onChange={e => {
      const element = cue(track);
      element.currentTime = Number(e.target.value);
      setPosition(element.currentTime);
    }}/>;
  return <div className="sound-playhead">
    <div className="sound-progress">
      <m.span aria-hidden="true" initial={false} animate={{ scaleX: Math.min(1, position / track.duration) }}
        transition={{ duration: reduced ? 0 : motionTokens.control, ease: motionTokens.ease }} />
      {slider}
    </div>
    <div className="sound-playhead-time"><span>{clock(position)}</span><span>{clock(track.duration)}</span></div>
  </div>;
}
export function Transport({ onSkip }: { onSkip?: (offset: -1 | 1) => void }) {
  const p = usePlayer()!;
  const pt = useLocale() === 'pt-br';
  const skip = onSkip ?? p.skip;
  return <div className="sound-transport">
    <SoundButton icon="previous" label={pt ? 'Faixa anterior' : 'Previous track'} action={() => skip(-1)} />
    <SoundButton primary icon={p.playing ? 'pause' : 'play'} label={p.playing ? (pt ? 'Pausar' : 'Pause') : (pt ? 'Tocar' : 'Play')} action={() => p.toggle()} />
    <SoundButton icon="next" label={pt ? 'Próxima faixa' : 'Next track'} action={() => skip(1)} />
  </div>;
}
export function Volume() {
  const p = usePlayer()!;
  const pt = useLocale() === 'pt-br';
  return <div className="sound-volume">
    <SoundButton icon={p.muted || !p.volume ? 'speaker-mute' : p.volume > .5 ? 'speaker-high' : 'speaker-low'}
      label={p.muted ? (pt ? 'Restaurar áudio' : 'Unmute') : (pt ? 'Silenciar' : 'Mute')}
      action={() => p.setMuted(!p.muted)} />
    <input aria-label="Volume" type="range" min="0" max="100" value={Math.round(p.volume * 100)} onChange={e => {
      p.setVolume(Number(e.target.value) / 100); p.setMuted(false);
    }} />
  </div>;
}
export function SoundtrackControl() {
  const p = usePlayer();
  const pt = useLocale() === 'pt-br';
  const open = useSoundtracksOpen();
  const reduced = useMotionPreference();
  const [preview, setPreview] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (!preview || open || !panel.current || !trigger.current) return;
    const place = () => {
      const button = trigger.current!.getBoundingClientRect();
      const width = panel.current!.offsetWidth;
      const left = Math.max(8, Math.min(button.left + (button.width - width) / 2, document.documentElement.clientWidth - width - 8));
      panel.current!.style.left = left - button.left + 'px';
      panel.current!.style.setProperty('--sound-origin', button.left + button.width / 2 - left + 'px');
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [preview, open]);
  useEffect(() => {
    if (!preview || open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (container.current && !container.current.contains(event.target as Node)) {
        setPreview(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [preview, open]);
  if (!p) return null;
  const label = pt ? 'Trilhas Sonoras' : 'Soundtracks';
  const index = recordings.indexOf(p.track);
  const status = p.failed ? (pt ? 'Falha ao carregar o áudio.' : 'Audio could not be loaded.')
    : p.playing ? (pt ? 'Em reprodução' : 'Now playing') : (pt ? 'Em pausa' : 'Paused');
  function togglePreview() {
    setPreview(prev => !prev);
  }
  function launch() {
    trigger.current?.focus({ preventScroll: true });
    setPreview(false);
    openSoundtracks();
  }
  const above = Boolean(trigger.current?.closest('.registry-footer'));
  const folded = { opacity: 0, y: above ? 10 : -10, clipPath: above ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' };
  return <div ref={container} className="sound-access"
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setPreview(false); }}
    onKeyDown={e => { if (e.key === 'Escape' && preview) { e.stopPropagation(); e.preventDefault(); trigger.current?.focus(); setPreview(false); } }}>
    <button className="sound-launch" type="button" ref={trigger} aria-expanded={preview}
      aria-label={label} data-playing={p.playing}
      onClick={togglePreview}><SoundIcon name={p.muted || !p.volume ? 'waveform-slash' : 'waveform'} /></button>
    <AnimatePresence>{preview && !open && <m.section ref={panel} tabIndex={-1}
      aria-label={pt ? 'Player compacto' : 'Quick player'} className="sound-preview"
      onTouchStart={event => event.stopPropagation()}
      onKeyDown={event => { if (event.key.startsWith('Arrow')) event.stopPropagation(); }}>
      <m.div className="sound-preview-inner sine-glass--smoked"
        initial={reduced ? false : folded} animate={{ opacity: 1, y: 0, clipPath: 'inset(-24% -12% -24% -12%)' }}
        exit={reduced ? undefined : { ...folded, transition: { duration: motionTokens.control, ease: motionTokens.ease } }}
        transition={{ duration: reduced ? 0 : motionTokens.selection, ease: motionTokens.ease }}>
        <span className="sine-grain-layer" aria-hidden="true" />
        <span className="sine-brackets sound-preview-frame" aria-hidden="true" />
        <div className="sound-preview-record">
          <SoundCover cover={p.track.cover} index={index} reduced={reduced} compact />
          <div className="sound-preview-info">
            <div className="sound-preview-meta">
              <small role="status"><SoundIcon name={p.playing ? 'waveform' : 'pause'} />{status}</small>
              <span className="mark-meta" aria-hidden="true">TRK-{String(index + 1).padStart(2, '0')} / {String(recordings.length).padStart(2, '0')}</span>
            </div>
            <div aria-live="polite" aria-atomic="true">
              <m.div key={p.track.id} className="sound-preview-title"
                initial={reduced ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: motionTokens.selection, ease: motionTokens.ease }}>
                <strong>{p.track.title}</strong>
                <span>{p.track.artist ?? (pt ? 'Artista desconhecido' : 'Unknown artist')}</span>
              </m.div>
            </div>
            <Playhead/>
          </div>
        </div>
        <div className="sound-controls">
          <Transport/><Volume/>
          <button className="sound-browse pearl-interaction" type="button" aria-haspopup="dialog" onClick={launch}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
              <path d="M1 3.5h2m2 0h10M1 8h2m2 0h10M1 12.5h2m2 0h10" />
            </svg>
            <span className="pearl-text">{pt ? 'Faixas' : 'Tracks'}</span>
          </button>
        </div>
      </m.div>
    </m.section>}</AnimatePresence>
  </div>;
}
