import { renderHourglassPlates, type HourglassGrainData } from './hourglassPlates';

export type HourglassPlates = HourglassGrainData & {
  back: ImageBitmap | HTMLCanvasElement;
  front: ImageBitmap | HTMLCanvasElement;
  grains: ImageBitmap | HTMLCanvasElement;
};

let cached: HourglassPlates | undefined;
let worker: Worker | undefined;

export function prepareHourglass() {
  if (cached || worker || typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return;
  try {
    worker = new Worker(new URL('./hourglass.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    worker = undefined;
    return;
  }
  const active = worker;
  active.onmessage = (event: MessageEvent<HourglassPlates | null>) => {
    const result = event.data;
    if (result) {
      if (cached) {
        if ('close' in result.back) result.back.close();
        if ('close' in result.front) result.front.close();
        if ('close' in result.grains) result.grains.close();
      } else {
        cached = result;
      }
    }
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

export function getHourglassPlatesSync(): HourglassPlates {
  if (cached) return cached;
  if (worker) {
    worker.terminate();
    worker = undefined;
  }
  const back = document.createElement('canvas');
  back.width = 900;
  back.height = 1440;
  const front = document.createElement('canvas');
  front.width = 900;
  front.height = 1440;
  const grains = document.createElement('canvas');
  grains.width = 480;
  grains.height = 1120;
  const backCtx = back.getContext('2d')!;
  const frontCtx = front.getContext('2d')!;
  const grainsCtx = grains.getContext('2d')!;
  const data = renderHourglassPlates(backCtx, frontCtx, grainsCtx);
  cached = { back, front, grains, ...data };
  return cached;
}
