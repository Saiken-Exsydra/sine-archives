import { createContext, useCallback, useContext, useMemo, useRef, type ReactNode } from 'react';
import { waterStudy } from './WaterStudy';

export type DepthTone = 'surface' | 'shallow' | 'deep' | 'abyssal';

export type DiveAtmosphereState = {
  tone: DepthTone;
  /** Continuous shader mood: 0 = surface/shallow teal, 1 = deep dark blue, 2 = abyssal black & crimson. */
  mood: number;
};

type AtmosphereListener = (state: DiveAtmosphereState) => void;

type DiveAtmosphereChannel = {
  getState: () => DiveAtmosphereState;
  setState: (next: DiveAtmosphereState) => void;
  subscribe: (listener: AtmosphereListener) => () => void;
};

const DiveAtmosphereContext = createContext<DiveAtmosphereChannel | null>(null);

const initialAtmosphere: DiveAtmosphereState = { tone: 'shallow', mood: 0 };

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Convert a 0..100 depth slider value into waterStudy SVG Y coordinates. */
export function depthToY(depth: number) {
  const { surface, bottom } = waterStudy;
  return surface + (bottom - surface) * clamp(depth, 0, 100) / 100;
}

/** Resolve discrete band index (-1 = Surface, 0 = Shallow, 1 = Deep, 2 = Abyssal). */
export function resolveDepthBand(depth: number, y = depthToY(depth)) {
  if (depth <= 0) return -1;
  if (y < waterStudy.shallowEnd) return 0;
  if (y < waterStudy.deepEnd) return 1;
  return 2;
}

/** Resolve semantic depth tone from band index. */
export function bandToTone(band: number): DepthTone {
  if (band < 0) return 'surface';
  if (band === 0) return 'shallow';
  if (band === 1) return 'deep';
  return 'abyssal';
}

/**
 * Map a waterStudy Y coordinate continuously to shader mood (0..2):
 * - 0.0 in Surface & Shallow
 * - 1.0 in Deep
 * - 2.0 in Abyssal
 */
export function yToAtmosphereMood(y: number) {
  const toDeep = smoothstep(waterStudy.shallowEnd - 16, waterStudy.shallowEnd + 24, y);
  const toAbyssal = smoothstep(waterStudy.deepEnd - 16, waterStudy.deepEnd + 24, y);
  return toDeep + toAbyssal;
}

export function DiveAtmosphereProvider({ children }: { children: ReactNode }) {
  const stateRef = useRef<DiveAtmosphereState>(initialAtmosphere);
  const listenersRef = useRef(new Set<AtmosphereListener>());

  const getState = useCallback(() => stateRef.current, []);
  const setState = useCallback((next: DiveAtmosphereState) => {
    const prev = stateRef.current;
    if (prev.tone === next.tone && Math.abs(prev.mood - next.mood) < 0.0005) return;
    stateRef.current = next;
    listenersRef.current.forEach(listener => listener(next));
  }, []);
  const subscribe = useCallback((listener: AtmosphereListener) => {
    listenersRef.current.add(listener);
    return () => { listenersRef.current.delete(listener); };
  }, []);

  const channel = useMemo<DiveAtmosphereChannel>(
    () => ({ getState, setState, subscribe }),
    [getState, setState, subscribe],
  );

  return <DiveAtmosphereContext.Provider value={channel}>{children}</DiveAtmosphereContext.Provider>;
}

/** Access the surrounding Dive page water atmosphere, or null when rendered standalone (e.g. Library). */
export function useDiveAtmosphere() {
  return useContext(DiveAtmosphereContext);
}
