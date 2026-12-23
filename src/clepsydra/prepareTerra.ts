import { computeTerraData, type TerraData } from './terraData';

let cached: TerraData | undefined;
let worker: Worker | undefined;

export function prepareTerra() {
  if (cached || worker || typeof Worker === 'undefined') return;
  try {
    worker = new Worker(new URL('./terra.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    worker = undefined;
    return;
  }
  const active = worker;
  active.onmessage = (event: MessageEvent<TerraData>) => {
    if (!cached) cached = event.data;
    active.terminate();
    if (worker === active) worker = undefined;
  };
  active.onerror = event => {
    event.preventDefault();
    active.terminate();
    if (worker === active) worker = undefined;
  };
  active.postMessage(null);
}

export function getTerraDataSync(): TerraData {
  if (cached) return cached;
  if (worker) {
    worker.terminate();
    worker = undefined;
  }
  cached = computeTerraData();
  return cached;
}
