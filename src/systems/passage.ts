import { flushSync } from 'react-dom';
import { prefersReducedMotion, subscribeToMotionPreference } from '../motion/system';
import { parseLocation, type Location } from '../navigation';
import { LoadedAcademy, loadAcademy } from '../apocachynthion/loadAcademy';
import { LoadedBloom, loadBloom } from '../bloom/loadBloom';
import { LoadedDivination, loadDivination } from '../divination/loadDivination';
import { beginArchivePassage, beginArchiveReturn } from '../infinite-index/archivePassage';
import { beginSaltfall } from '../shores/loadShores';

let displayedHash = window.location.hash;
const subscribers = new Set<() => void>();
let teardown: (() => void) | null = null;

function notifySubscribers() {
  for (const notify of subscribers) notify();
}

function discipline(route: Location) {
  if (route.academy) return 'redactory';
  if (route.bloom) return 'bloom';
  if (route.divination) return 'divination';
}

const passageKeys = { redactory: 'academyPassage', bloom: 'bloomPassage', divination: 'divinationPassage' };

function attachSharedListener() {
  const root = document.documentElement;
  let passage: ViewTransition | undefined;
  let cancelArchive: (() => void) | undefined;
  let salt: ReturnType<NonNullable<typeof beginSaltfall>>;
  let opposite: string | undefined;
  let destination: string | undefined;
  let folioScroll = 0;
  let focusFrame = 0;

  function cancelPassage() {
    salt?.dispose();
    salt = undefined;
    opposite = undefined;
    cancelArchive?.();
    cancelArchive = undefined;
    passage?.skipTransition();
    passage = undefined;
    destination = undefined;
    for (const key of Object.values(passageKeys)) delete root.dataset[key];
    delete root.dataset.historyPassage;
  }

  // Native fragment navigation can focus the section after the link gets focus.
  function restoreFocus(link: HTMLElement) {
    cancelAnimationFrame(focusFrame);
    focusFrame = requestAnimationFrame(() => {
      if (document.activeElement?.id === 'archive-index') link.focus({ preventScroll: true });
    });
  }

  function changed() {
    const next = window.location.hash;
    if (next === destination) return;
    if (salt && next === opposite) {
      opposite = destination;
      destination = next;
      salt.reverse();
      return;
    }
    if (cancelArchive && next === displayedHash && next === '#archive-index') {
      const spine = document.querySelector<HTMLElement>('#archive-index .ef-spine');
      if (spine) restoreFocus(spine);
    }
    cancelPassage();
    if (next === displayedHash) return;
    cancelAnimationFrame(focusFrame);

    const from = parseLocation(displayedHash);
    const to = parseLocation(next);
    const fromIndex = from.home || /^#\/systems\/?$/.test(displayedHash);
    const entering = fromIndex && (to.academy === 'threshold' || to.bloom === 'threshold' || to.divination === 'threshold');
    const enteringArchive = fromIndex && to.systemsArchive === 'singularity';
    const leavingArchive = from.systemsArchive && (next === '#archive-index' || /^#\/systems\/?$/.test(next));
    const returningArchive = (leavingArchive || fromIndex) && next === '#archive-index' && history.state?.folioDestination === 'archive';
    const enteringShores = fromIndex && to.shores === 'coast';
    const returningShores = from.shores && (next === '#archive-index' || /^#\/systems\/?$/.test(next));
    const emblemKind = entering ? discipline(to) : next === '#archive-index' ? discipline(from) : undefined;
    const enteringHistory = from.home && to.domain === 'history';
    const returningHistory = from.domain === 'history' && (next === '#archive-index' || to.home);
    if (entering || enteringArchive || enteringShores) folioScroll = document.querySelector('#archive-index .ef-room')?.scrollTop ?? 0;
    const commit = () => {
      displayedHash = next;
      notifySubscribers();
    };
    const restorePlate = (returning: string) => {
      // A short landscape viewport can scroll the folio inside the Grand Index.
      // Restore it before the browser measures the returning emblem.
      const index = document.getElementById('archive-index');
      const room = index?.querySelector('.ef-room');
      const plate = room?.querySelector<HTMLElement>(`[data-destination="${returning}"]`);
      if (!room || !plate) return;
      room.scrollTop = folioScroll;
      plate.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      if (history.state?.folioDestination === returning) restoreFocus(plate);
    };
    const update = () => {
      if (window.location.hash !== next || displayedHash === next) return;
      flushSync(commit);
      const returning = returningArchive ? 'archive' : emblemKind;
      if (returning && !entering) restorePlate(returning);
    };

    if (enteringShores || returningShores) {
      const updateShores = () => {
        const target = window.location.hash;
        if (target === displayedHash || target !== destination) return;
        displayedHash = target;
        flushSync(notifySubscribers);
        if (target === '#archive-index') restorePlate('shores');
      };
      if (!document.hidden && !prefersReducedMotion()) {
        salt = beginSaltfall?.(enteringShores, updateShores, cancelPassage);
        if (salt) {
          opposite = enteringShores ? '#archive-index' : displayedHash;
          destination = next;
          return;
        }
      }
      update();
      if (next === '#archive-index') restorePlate('shores');
      return;
    }

    if ((enteringArchive || leavingArchive) && !document.hidden && !prefersReducedMotion()) {
      const beginArchive = enteringArchive ? beginArchivePassage : beginArchiveReturn;
      cancelArchive = beginArchive(update, cancelPassage);
      if (cancelArchive) {
        destination = next;
        return;
      }
    }

    if ((!emblemKind && !enteringHistory && !returningHistory)
      || !document.startViewTransition || document.hidden || prefersReducedMotion()) {
      if (returningArchive || (emblemKind && !entering)) update();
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
      : entering && to.divination && !LoadedDivination ? loadDivination()
      : entering && to.bloom && !LoadedBloom ? loadBloom() : undefined);
  }

  window.addEventListener('hashchange', changed);
  window.addEventListener('popstate', changed);
  const unsubscribeMotion = subscribeToMotionPreference(() => {
    if (!prefersReducedMotion()) return;
    const crossing = !!cancelArchive || !!salt;
    cancelPassage();
    if (crossing) changed();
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
