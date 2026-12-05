import { useSyncExternalStore } from 'react';

const changed = 'sine:soundtracks';
function subscribe(callback: () => void) {
  window.addEventListener(changed, callback);
  window.addEventListener('popstate', callback);
  window.addEventListener('hashchange', callback);
  return () => {
    window.removeEventListener(changed, callback);
    window.removeEventListener('popstate', callback);
    window.removeEventListener('hashchange', callback);
  };
}
const directRoute = /^#\/soundtracks\/?$/;
function isOpen() {
  return directRoute.test(location.hash) || new URL(location.href).searchParams.get('panel') === 'soundtracks';
}
export function useSoundtracksOpen() { return useSyncExternalStore(subscribe, isOpen); }
export function openSoundtracks() {
  if (isOpen()) return;
  const url = new URL(location.href);
  url.searchParams.set('panel', 'soundtracks');
  history.pushState({ ...history.state, soundtrackPane: true }, '', url);
  window.dispatchEvent(new Event(changed));
}
let returning = false;
export function closeSoundtracks() {
  if (!isOpen() || returning) return;
  if (history.state?.soundtrackPane) {
    returning = true;
    window.addEventListener('popstate', () => { returning = false; }, { once: true });
    history.back();
  } else {
    const url = new URL(location.href);
    url.searchParams.delete('panel');
    const direct = directRoute.test(url.hash);
    if (direct) url.hash = '/';
    history.replaceState(history.state, '', url);
    if (direct) window.dispatchEvent(new HashChangeEvent('hashchange'));
    window.dispatchEvent(new Event(changed));
  }
}
