import { flushSync } from 'react-dom';
import { prefersReducedMotion, subscribeToMotionPreference } from '../motion/system';
import { parseLocation } from '../navigation';
import { LoadedAcademy, loadAcademy } from './loadAcademy';
import { LoadedBloom, loadBloom } from '../bloom/loadBloom';

let displayedHash = window.location.hash;
const subscribers = new Set<() => void>();
let teardown: (() => void) | null = null;

function notifySubscribers() {
  for (const notify of subscribers) notify();
}

function attachSharedListener() {
  const root = document.documentElement;
  let passage: ViewTransition | undefined;
  let destination: string | undefined;

  function cancelPassage() {
    passage?.skipTransition();
    passage = undefined;
    destination = undefined;
    delete root.dataset.academyPassage;
    delete root.dataset.bloomPassage;
    delete root.dataset.historyPassage;
  }

  function changed() {
    const next = window.location.hash;
    if (next === destination) return;
    cancelPassage();
    if (next === displayedHash) return;

    const from = parseLocation(displayedHash);
    const to = parseLocation(next);
    const isIndex = (route: ReturnType<typeof parseLocation>) => route.valid && !route.domain && !route.system && !route.home && !route.systemsArchive && !route.placeholder;
    const enteringAcademy = (isIndex(from) || from.home) && to.academy === 'threshold';
    const returningAcademy = Boolean(from.academy) && (isIndex(to) || next === '#archive-index');
    const enteringBloom = (isIndex(from) || from.home) && to.bloom === 'threshold';
    const returningBloom = Boolean(from.bloom) && (isIndex(to) || next === '#archive-index');
    const enteringHistory = from.home && to.domain === 'history';
    const returningHistory = from.domain === 'history' && (next === '#archive-index' || to.home);
    const commit = () => {
      displayedHash = next;
      notifySubscribers();
    };

    if ((!enteringAcademy && !returningAcademy && !enteringBloom && !returningBloom && !enteringHistory && !returningHistory)
      || !document.startViewTransition || document.hidden || prefersReducedMotion()) {
      commit();
      return;
    }

    if (enteringHistory || returningHistory) {
      const title = document.querySelector('[data-history-title]:not([hidden] *, [inert] *)');
      const box = title?.getBoundingClientRect();
      const inView = Boolean(box && box.top >= 0 && box.bottom <= window.innerHeight && box.width > 0);
      if (enteringHistory && !inView) {
        commit();
        return;
      }
      destination = next;
      const sharedReturn = returningHistory && next === '#archive-index' && inView;
      root.dataset.historyPassage = enteringHistory ? 'enter' : sharedReturn ? 'return' : 'recede';
      const update = () => {
        if (window.location.hash === next && displayedHash !== next) flushSync(commit);
      };
      const active = document.startViewTransition(update);
      passage = active;
      void active.ready.catch(() => {});
      void active.finished.catch(() => {}).finally(() => {
        if (passage === active) cancelPassage();
      });
      return;
    }

    const isBloomPassage = enteringBloom || returningBloom;
    const emblemKind = isBloomPassage ? 'bloom' : 'redactory';
    const emblem = document.querySelector(`[data-passage-emblem="${emblemKind}"]:not([hidden] *, [inert] *)`);
    const box = emblem?.getBoundingClientRect();
    const inView = box && box.top >= 0 && box.bottom <= window.innerHeight && box.width > 0;
    const ready = emblem instanceof HTMLImageElement ? emblem.complete && emblem.naturalWidth > 0
      : emblem?.closest('[data-passage-ready]');

    // Navigation still works if there is no decoded, visible emblem to carry across.
    const shared = Boolean(inView && ready);
    const entering = isBloomPassage ? enteringBloom : enteringAcademy;
    if (entering && !shared) {
      commit();
      return;
    }

    destination = next;
    root.dataset[isBloomPassage ? 'bloomPassage' : 'academyPassage'] = shared ? entering ? 'enter' : 'return' : 'recede';
    const update = () => {
      if (window.location.hash === next && displayedHash !== next) flushSync(commit);
    };
    // A fast activation can reach the shared passage before the Systems preload finishes.
    const needsLoad = isBloomPassage ? enteringBloom && !LoadedBloom : enteringAcademy && !LoadedAcademy;
    const loader = isBloomPassage ? loadBloom : loadAcademy;
    const active = document.startViewTransition(needsLoad
      ? async () => { await loader().catch(() => {}); update(); }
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

export function getAppHash() {
  return displayedHash;
}

export function subscribeToAppHash(notify: () => void) {
  subscribers.add(notify);
  if (!teardown) teardown = attachSharedListener();
  return () => {
    subscribers.delete(notify);
    if (subscribers.size === 0 && teardown) {
      teardown();
      teardown = null;
    }
  };
}
