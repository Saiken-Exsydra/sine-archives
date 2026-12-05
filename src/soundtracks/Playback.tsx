import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { recordings, type Recording } from './catalog';

function preference(key: string) {
  try { return localStorage.getItem('sine:music:' + key); } catch { return null; }
}
function remember(key: string, value: string) {
  try { localStorage.setItem('sine:music:' + key, value); } catch { /* Playback works without storage. */ }
}
function initialVolume() {
  const stored = Number(preference('volume') ?? 0.2);
  return Number.isFinite(stored) ? Math.max(0, Math.min(1, stored)) : 0.2;
}
function resumeTime(id: string) {
  try {
    const saved = JSON.parse(sessionStorage.getItem('sine:music:position') ?? 'null');
    if (saved?.id === id && Number.isFinite(saved.seconds) && saved.seconds >= 0) return saved.seconds as number;
  } catch { /* A fresh session starts at the beginning. */ }
  return 0;
}
function usePlayback() {
  const audio = useRef<HTMLAudioElement>(null);
  const [track, setTrack] = useState(() => recordings.find(t => t.id === preference('track'))
    ?? recordings.find(t => t.id === 'sistera-no-1')!);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [volume, setVolume] = useState(initialVolume);
  const [muted, setMuted] = useState(() => preference('muted') === 'true');
  const request = useRef(0);
  const [initialPosition] = useState(() => resumeTime(track.id));
  const startAt = useRef(initialPosition);
  useLayoutEffect(() => {
    audio.current!.volume = volume;
    audio.current!.muted = muted;
    remember('volume', String(volume));
    remember('muted', String(muted));
  }, [volume, muted]);

  function cue(selection: Recording) {
    const element = audio.current!;
    if (element.dataset.recording !== selection.id || element.error) {
      element.dataset.recording = selection.id;
      element.src = import.meta.env.BASE_URL + 'music/tracks/' + selection.id + '.mp3';
      if (selection === track && startAt.current) element.currentTime = startAt.current;
      startAt.current = 0;
    }
    return element;
  }
  function play(selection: Recording = track) {
    const attempt = ++request.current;
    const element = cue(selection);
    setFailed(false);
    setTrack(selection);
    remember('track', selection.id);
    void element.play().catch(error => {
      if (attempt === request.current && error.name !== 'AbortError') setFailed(true);
    });
  }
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
    const save = () => {
      if (!element.dataset.recording) return;
      try {
        sessionStorage.setItem('sine:music:position', JSON.stringify({ id: element.dataset.recording, seconds: element.currentTime }));
      } catch { /* The current page still retains the playhead. */ }
    };
    window.addEventListener('pagehide', save);
    return () => { window.removeEventListener('pagehide', save); request.current++; element.pause(); };
  }, []);
  return { audio, track, startAt, cue, playing, setPlaying, failed, setFailed, volume, setVolume, muted, setMuted, toggle, skip };
}
type Player = ReturnType<typeof usePlayback>;
const Playback = createContext<Player | null>(null);
export const usePlayer = () => useContext(Playback);
export function SoundProvider({ children }: { children: ReactNode }) {
  const player = usePlayback();
  return <Playback.Provider value={player}>
    <audio ref={player.audio} loop preload="none" onPlaying={() => player.setPlaying(true)}
      onPause={() => player.setPlaying(false)} onEmptied={() => player.setPlaying(false)}
      onError={() => { player.setPlaying(false); player.setFailed(true); }}/>
    {children}
  </Playback.Provider>;
}
export function clock(seconds: number) {
  const value = Math.max(0, Math.floor(seconds));
  return Math.floor(value / 60) + ':' + String(value % 60).padStart(2, '0');
}
