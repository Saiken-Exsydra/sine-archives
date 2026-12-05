import { flushSync } from 'react-dom';
import { prefersReducedMotion, subscribeToMotionPreference } from '../motion/system';
import { parseLocation } from '../navigation';
import { LoadedAcademy, loadAcademy } from './loadAcademy';

let displayedHash = window.location.hash;

export function getAppHash() {
  return displayedHash;
}

export function subscribeToAppHash(notify: () => void) {
  const root = document.documentElement;
  let passage: ViewTransition | undefined;
  let destination: string | undefined;

  function cancelPassage() {
    passage?.skipTransition();
    passage = undefined;
    destination = undefined;
    delete root.dataset.academyPassage;
  }

  function changed() {
    const next = window.location.hash;
    if (next === destination) return;
    cancelPassage();
    if (next === displayedHash) return;

    const from = parseLocation(displayedHash);
    const to = parseLocation(next);
    const isIndex = (route: ReturnType<typeof parseLocation>) => route.valid && !route.domain && !route.system && !route.home && !route.systemsArchive && !route.placeholder;
    const entering = (isIndex(from) || from.home) && to.academy === 'threshold';
    const returning = Boolean(from.academy) && (isIndex(to) || next === '#archive-index');
    const commit = () => {
      displayedHash = next;
      notify();
    };

    if ((!entering && !returning) || !document.startViewTransition || document.hidden
      || prefersReducedMotion()) {
      commit();
      return;
    }

    const emblem = document.querySelector('[data-passage-emblem]:not([hidden] *, [inert] *)');
    const box = emblem?.getBoundingClientRect();
    const inView = box && box.top >= 0 && box.bottom <= window.innerHeight && box.width > 0;
    const ready = emblem instanceof HTMLImageElement ? emblem.complete && emblem.naturalWidth > 0
      : emblem?.closest('[data-passage-ready]');

    // Navigation still works if there is no decoded, visible emblem to carry across.
    const shared = Boolean(inView && ready);
    if (entering && !shared) {
      commit();
      return;
    }

    destination = next;
    root.dataset.academyPassage = shared ? entering ? 'enter' : 'return' : 'recede';
    const update = () => {
      if (window.location.hash === next && displayedHash !== next) flushSync(commit);
    };
    // A fast activation can reach the shared passage before the Systems preload finishes.
    const active = document.startViewTransition(entering && !LoadedAcademy
      ? async () => { await loadAcademy().catch(() => {}); update(); }
      : update);
    passage = active;
    // Skipping a capture rejects ready even when the route update succeeds.
    void active.ready.catch(() => {});
    void active.finished.catch(() => {}).finally(() => {
      if (passage === active) cancelPassage();
    });
  }

  window.addEventListener('hashchange', changed);
  window.addEventListener('popstate', changed);
  const unsubscribeMotion = subscribeToMotionPreference(() => {
    if (prefersReducedMotion()) cancelPassage();
  });
  changed();
  return () => {
    window.removeEventListener('hashchange', changed);
    window.removeEventListener('popstate', changed);
    unsubscribeMotion();
    cancelPassage();
  };
}
