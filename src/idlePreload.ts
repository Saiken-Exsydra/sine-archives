type IdleHandle = { kind: 'idle'; id: number } | { kind: 'timeout'; id: number };

const hasIdleCallback = typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function';

function scheduleNext(callback: () => void): IdleHandle {
  if (hasIdleCallback) {
    return { kind: 'idle', id: window.requestIdleCallback(callback, { timeout: 1500 }) };
  }
  return { kind: 'timeout', id: window.setTimeout(callback, 32) };
}

function cancelScheduled(handle: IdleHandle) {
  if (handle.kind === 'idle') window.cancelIdleCallback(handle.id);
  else window.clearTimeout(handle.id);
}

/**
 * Run preload tasks sequentially, one per idle slice, after an optional delay.
 * Returns a cleanup function that cancels any pending task.
 */
export function scheduleIdlePreloads(tasks: readonly (() => unknown)[], delayMs = 0): () => void {
  if (!tasks.length) return () => {};
  let cancelled = false;
  let index = 0;
  let handle: IdleHandle | undefined;

  const runNext = () => {
    handle = undefined;
    if (cancelled || index >= tasks.length) return;
    const task = tasks[index++];
    try {
      void Promise.resolve(task()).catch(() => {});
    } catch {
      // Preloads are strictly best-effort.
    }
    if (!cancelled && index < tasks.length) {
      handle = scheduleNext(runNext);
    }
  };

  if (delayMs > 0) {
    handle = { kind: 'timeout', id: window.setTimeout(() => {
      handle = undefined;
      if (!cancelled) handle = scheduleNext(runNext);
    }, delayMs) };
  } else {
    handle = scheduleNext(runNext);
  }

  return () => {
    cancelled = true;
    if (handle) {
      cancelScheduled(handle);
      handle = undefined;
    }
  };
}
