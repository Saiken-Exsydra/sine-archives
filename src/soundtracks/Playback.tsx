import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { recordings, type Recording } from './catalog';

const openingTrack = recordings.find(track => track.id === 'glass-server-archive')!;

function usePlayback() {
  const audio = useRef<HTMLAudioElement>(null);
  const [track, setTrack] = useState(openingTrack);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [volume, setVolume] = useState(0.2);
  const [muted, setMuted] = useState(false);
  const request = useRef(0);
  useLayoutEffect(() => {
    audio.current!.volume = volume;
    audio.current!.muted = muted;
  }, [volume, muted]);

  const cue = useCallback((selection: Recording) => {
    const element = audio.current!;
    if (element.dataset.recording !== selection.id || element.error) {
      element.dataset.recording = selection.id;
      element.src = import.meta.env.BASE_URL + 'music/tracks/' + selection.id + '.mp3';
    }
    return element;
  }, []);
  const play = useCallback((selection: Recording, onBlocked?: () => void) => {
    const attempt = ++request.current;
    const element = cue(selection);
    setFailed(false);
    setTrack(selection);
    void element.play().catch(error => {
      if (attempt !== request.current || error.name === 'AbortError') return;
      if (error.name === 'NotAllowedError') onBlocked?.();
      else setFailed(true);
    });
  }, [cue]);
  function toggle(selection: Recording = track) {
    if (audio.current?.dataset.recording === selection.id && !audio.current.paused) {
      request.current++;
      audio.current.pause();
    } else play(selection);
  }
  function skip(offset: number) {
    play(recordings[(recordings.indexOf(track) + offset + recordings.length) % recordings.length]);
  }
  useEffect(() => {
    const element = audio.current!;
    const activation = new AbortController();
    const openingRequest = request.current + 1;
    const retryOnActivation = (event: Event) => {
      if (!event.isTrusted || navigator.userActivation?.isActive === false) return;
      activation.abort();
      // A transport action on the same gesture takes priority over startup playback.
      if (request.current === openingRequest) play(openingTrack);
    };
    play(openingTrack, () => {
      window.addEventListener('click', retryOnActivation, { signal: activation.signal });
      window.addEventListener('keydown', retryOnActivation, { signal: activation.signal });
    });
    return () => { activation.abort(); request.current++; element.pause(); };
  }, [play]);
  return { audio, track, cue, playing, setPlaying, started, setStarted, failed, setFailed, volume, setVolume, muted, setMuted, toggle, skip };
}
type Player = ReturnType<typeof usePlayback>;
const Playback = createContext<Player | null>(null);
export const usePlayer = () => useContext(Playback);
export function SoundProvider({ children }: { children: ReactNode }) {
  const player = usePlayback();
  const syncPlaying = () => player.setPlaying(!player.audio.current!.paused);
  return <Playback.Provider value={player}>
    <audio ref={player.audio} loop preload="none" onPlay={() => {
      player.setStarted(true);
      syncPlaying();
    }} onPlaying={syncPlaying} onPause={syncPlaying} onEmptied={syncPlaying}
      onError={() => { player.setPlaying(false); player.setFailed(true); }}/>
    {children}
  </Playback.Provider>;
}
export function clock(seconds: number) {
  const value = Math.max(0, Math.floor(seconds));
  return Math.floor(value / 60) + ':' + String(value % 60).padStart(2, '0');
}
