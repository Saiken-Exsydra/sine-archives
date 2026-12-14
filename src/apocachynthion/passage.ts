import { flushSync } from 'react-dom';
import { prefersReducedMotion, subscribeToMotionPreference } from '../motion/system';
import { parseLocation, type Location } from '../navigation';
import { LoadedAcademy, loadAcademy } from './loadAcademy';
import { LoadedBloom, loadBloom } from '../bloom/loadBloom';

let displayedHash = window.location.hash;
const subscribers = new Set<() => void>();
let teardown: (() => void) | null = null;

function notifySubscribers() {
  for (const notify of subscribers) notify();
}

function discipline(route: Location) {
  if (route.academy) return 'redactory';
  if (route.bloom) return 'bloom';
  if (route.placeholder === 'divination') return 'divination';
}

const passageKeys = { redactory: 'academyPassage', bloom: 'bloomPassage', divination: 'divinationPassage' };

function attachSharedListener() {
  const root = document.documentElement;
  let passage: ViewTransition | undefined;
  let destination: string | undefined;
  let folioScroll = 0;
  let focusFrame = 0;

  function cancelPassage() {
    passage?.skipTransition();
    passage = undefined;
    destination = undefined;
    for (const key of Object.values(passageKeys)) delete root.dataset[key];
    delete root.dataset.historyPassage;
  }

  function changed() {
    const next = window.location.hash;
    if (next === destination) return;
    cancelPassage();
    if (next === displayedHash) return;
    cancelAnimationFrame(focusFrame);

    const from = parseLocation(displayedHash);
    const to = parseLocation(next);
    const entering = (from.home || /^#\/systems\/?$/.test(displayedHash))
      && (to.academy === 'threshold' || to.bloom === 'threshold' || to.placeholder === 'divination');
    const emblemKind = entering ? discipline(to) : next === '#archive-index' ? discipline(from) : undefined;
    const enteringHistory = from.home && to.domain === 'history';
    const returningHistory = from.domain === 'history' && (next === '#archive-index' || to.home);
    if (entering) folioScroll = document.querySelector('#archive-index .ef-room')?.scrollTop ?? 0;
    const commit = () => {
      displayedHash = next;
      notifySubscribers();
    };
    const update = () => {
      if (window.location.hash !== next || displayedHash === next) return;
      flushSync(commit);
      if (!emblemKind || entering) return;
      // A short landscape viewport can scroll the folio inside the Grand Index.
      // Restore it before the browser measures the returning emblem.
      const index = document.getElementById('archive-index');
      const room = index?.querySelector('.ef-room');
      const plate = room?.querySelector<HTMLElement>(`[data-destination="${emblemKind}"]`);
      if (!room || !plate) return;
      room.scrollTop = folioScroll;
      plate.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      // On Back, restore keyboard focus after native fragment navigation focuses the section.
      if (history.state?.folioDestination === emblemKind) {
        focusFrame = requestAnimationFrame(() => {
          if (document.activeElement === index) plate.focus({ preventScroll: true });
        });
      }
    };

    if ((!emblemKind && !enteringHistory && !returningHistory)
      || !document.startViewTransition || document.hidden || prefersReducedMotion()) {
      if (emblemKind && !entering) update();
      else commit();
      return;
    }

    function begin(load?: Promise<unknown>) {
      destination = next;
      const active = document.startViewTransition(load ? async () => { await load.catch(() => {}); update(); } : update);
      passage = active;
      // Skipping a capture rejects ready even when the route update succeeds.
      void active.ready.catch(() => {});
      void active.finished.catch(() => {}).finally(() => {
        if (passage === active) cancelPassage();
      });
    }

    if (!emblemKind) {
      const title = document.querySelector('[data-history-title]:not([hidden] *, [inert] *)');
      const box = title?.getBoundingClientRect();
      const inView = Boolean(box && box.top >= 0 && box.bottom <= window.innerHeight && box.width > 0);
      if (enteringHistory && !inView) {
        commit();
        return;
      }
      const sharedReturn = returningHistory && next === '#archive-index' && inView;
      root.dataset.historyPassage = enteringHistory ? 'enter' : sharedReturn ? 'return' : 'recede';
      begin();
      return;
    }

    const emblem = document.querySelector(`[data-passage-emblem="${emblemKind}"]:not([hidden] *, [inert] *)`);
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

    root.dataset[passageKeys[emblemKind]] = shared ? entering ? 'enter' : 'return' : 'recede';
    // A fast activation can reach the shared passage before the Systems preload finishes.
    begin(entering && to.academy && !LoadedAcademy ? loadAcademy()
      : entering && to.bloom && !LoadedBloom ? loadBloom() : undefined);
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
    cancelAnimationFrame(focusFrame);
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
