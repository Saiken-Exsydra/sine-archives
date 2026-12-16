import type { Mote } from './fieldPaint';

type Field = { bitmap: ImageBitmap; motes: Mote[] };
let pending: Promise<Field | undefined> | undefined;

// One frame of static artwork per crossing. The destination claims the result
// after mounting. Cancelled crossings release any unclaimed bitmap.
export function prepareField(width: number, height: number) {
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return;
  let worker: Worker;
  try {
    worker = new Worker(new URL('./field.worker.ts', import.meta.url), { type: 'module' });
  } catch { return; }
  let cancel: () => void;
  const job = new Promise<Field | undefined>(resolve => {
    cancel = () => resolve(undefined);
    worker.onmessage = event => resolve(event.data ?? undefined);
    worker.onerror = event => { event.preventDefault(); cancel(); };
    worker.postMessage({ width, height, density: devicePixelRatio });
  }).finally(() => worker.terminate());
  pending = job;
  return () => {
    cancel();
    if (pending === job) {
      pending = undefined;
      void job.then(result => result?.bitmap.close());
    }
  };
}

export function takeField() {
  const job = pending;
  pending = undefined;
  return job;
}
