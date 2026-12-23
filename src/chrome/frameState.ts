import { useLayoutEffect, useSyncExternalStore } from 'react';

export type FrameOverrides = {
  sideLabel?: string;
  folio?: string;
  focal?: { x: number; y: number };
  statusOverride?: string;
  refOverride?: string;
  catOverride?: string;
};

const sources = new Map<symbol, FrameOverrides>();
const listeners = new Set<() => void>();
let snapshot: FrameOverrides = {};

function publish() {
  snapshot = Object.assign({}, ...sources.values());
  listeners.forEach(notify => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => { listeners.delete(notify); };
}

export function useFrameOverrides() {
  return useSyncExternalStore(subscribe, () => snapshot);
}

// A room may stay mounted offscreen. Only the active room contributes to the frame.
export function usePublishFrameState({ sideLabel, folio, focal, statusOverride, refOverride, catOverride }: FrameOverrides = {}) {
  const x = focal?.x;
  const y = focal?.y;
  useLayoutEffect(() => {
    const value: FrameOverrides = {};
    if (sideLabel) value.sideLabel = sideLabel;
    if (folio) value.folio = folio;
    if (statusOverride) value.statusOverride = statusOverride;
    if (refOverride) value.refOverride = refOverride;
    if (catOverride) value.catOverride = catOverride;
    if (x !== undefined && y !== undefined) value.focal = { x, y };
    if (!Object.keys(value).length) return;
    const key = Symbol();
    sources.set(key, value);
    publish();
    return () => {
      sources.delete(key);
      publish();
    };
  }, [sideLabel, folio, x, y, statusOverride, refOverride, catOverride]);
}

// A single document title sits above its sections. Multiple headings at
// the shallowest level are themselves the sections.
export function sectionFolio(headings: readonly { depth: number; id: string }[], active: string) {
  if (!headings.length) return;
  const minimum = Math.min(...headings.map(h => h.depth));
  const hasTitle = headings.length > 1 && headings[0].depth === minimum &&
    headings.slice(1).every(h => h.depth > minimum);
  const depth = hasTitle ? Math.min(...headings.slice(1).map(h => h.depth)) : minimum;
  const sections = headings.filter(h => h.depth === depth);
  const current = headings.findIndex(h => h.id === active);
  const index = headings.slice(0, current + 1).filter(h => h.depth === depth).length;
  return '§ ' + String(Math.max(1, index)).padStart(2, '0') + ' / ' + String(sections.length).padStart(2, '0');
}
