import { useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { motionTokens, useMotionPreference } from '../motion/system';
import { imageProps, PublicationImage } from '../images/publication';
import { useLocale } from '../site';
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
export function SoundtrackToggle({ floating = false }: { floating?: boolean }) {
  const p = usePlayer();
  const pt = useLocale() === 'pt-br';
  if (!p?.started) return null;
  const action = p.playing ? (pt ? 'Pausar' : 'Pause') : (pt ? 'Tocar' : 'Play');
  const label = pt ? `${action} trilha sonora` : `${action} soundtrack`;
  const toggle = <button type="button" className="sound-toggle"
    aria-label={label} title={label} onClick={() => p.toggle()}>
    <SoundIcon name={p.playing ? 'pause' : 'play'} />{floating && <span>{action}</span>}
  </button>;
  if (!floating) return toggle;
  const playerLabel = pt ? 'Abrir player de trilhas sonoras' : 'Open soundtrack player';
  return <div className="sound-toggle-floating">
    {toggle}
    <button type="button" className="sound-toggle" aria-haspopup="dialog" aria-label={playerLabel} title={playerLabel}
      onClick={event => { event.currentTarget.focus({ preventScroll: true }); openSoundtracks(); }}>
      <SoundIcon name="waveform" />
    </button>
  </div>;
}
export function Playhead({ animated = false }: { animated?: boolean }) {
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
    {animated ? <div className="sound-progress">
      <m.span aria-hidden="true" initial={false} animate={{ scaleX: Math.min(1, position / track.duration) }}
        transition={{ duration: reduced ? 0 : motionTokens.control, ease: motionTokens.ease }} />
      {slider}
    </div> : slider}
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
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (!preview || open || !panel.current || !trigger.current) return;
    const place = () => {
      const button = trigger.current!.getBoundingClientRect();
      const width = panel.current!.offsetWidth;
      const left = Math.max(8, Math.min(button.left + (button.width - width) / 2, document.documentElement.clientWidth - width - 8));
      panel.current!.style.left = left - button.left + 'px';
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [preview, open]);
  if (!p) return null;
  const label = pt ? 'Trilhas Sonoras' : 'Soundtracks';
  function launch() {
    trigger.current?.focus({ preventScroll: true });
    setPreview(false);
    openSoundtracks();
  }
  const above = Boolean(trigger.current?.closest('.registry-footer'));
  const folded = { opacity: 0, y: above ? 16 : -16, clipPath: above ? 'inset(100% 0 0% 0)' : 'inset(0% 0 100% 0)' };
  return <div className="sound-access" onPointerEnter={e => { if (e.pointerType === 'mouse') setPreview(true); }}
    onPointerLeave={e => { if (!e.currentTarget.contains(document.activeElement) || !document.activeElement?.matches(':focus-visible') || document.activeElement === trigger.current) setPreview(false); }}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setPreview(false); }}
    onKeyDown={e => { if (e.key === 'Escape' && preview) { e.stopPropagation(); e.preventDefault(); trigger.current?.focus(); setPreview(false); } }}>
    <button className="sound-launch" type="button" ref={trigger} aria-haspopup="dialog" aria-expanded={open}
      aria-label={label} data-playing={p.playing} onFocus={e => { if (!open && e.currentTarget.matches(':focus-visible')) setPreview(true); }}
      onClick={launch}><SoundIcon name={p.muted || !p.volume ? 'waveform-slash' : 'waveform'} /></button>
    <AnimatePresence>{preview && !open && <m.section ref={panel} aria-label={pt ? 'Player compacto' : 'Quick player'} className="sound-preview">
      <m.div className="sound-preview-inner" initial={reduced ? false : folded} exit={folded} animate={{ opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }} transition={{ duration: reduced ? 0 : motionTokens.selection, ease: motionTokens.ease }}>
        <div className="sound-preview-title"><PublicationImage asset={p.track.cover} alt="" sizes="92px" />
          <div><small>{pt ? 'Canal sonoro' : 'Sound channel'}</small><strong>{p.track.title}</strong></div>
        </div>
        <Playhead/><div className="sound-controls"><Transport/><Volume/></div>
        {p.failed && <p role="status">{pt ? 'Falha ao carregar o áudio.' : 'Audio could not be loaded.'}</p>}
        <button className="sound-browse" onClick={launch}>{pt ? 'Abrir catálogo' : 'Open catalog'}</button>
      </m.div>
    </m.section>}</AnimatePresence>
  </div>;
}
