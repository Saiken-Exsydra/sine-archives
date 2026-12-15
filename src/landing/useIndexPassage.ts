import { useLayoutEffect, useRef, type MouseEvent, type RefObject } from 'react';
import { cubicBezier } from 'motion/react';
import { motionTokens, prefersReducedMotion, subscribeToMotionPreference } from '../motion/system';

// Ease into the depth change before the leading edge crosses the inscription.
const crossing = cubicBezier(.39, .05, .38, 1);
const duration = 2 * motionTokens.settle * 1000;

function canScrollInside(target: EventTarget | null, down: boolean) {
  for (let el = target instanceof Element ? target : null; el && el !== document.body; el = el.parentElement) {
    if (el.scrollHeight <= el.clientHeight || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
    if (down ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 1) return true;
  }
  return false;
}

export function useIndexPassage(
  hero: RefObject<HTMLElement | null>, shelf: RefObject<HTMLElement | null>,
  enabled: boolean, finishIntro: () => void,
) {
  const followLink = useRef<(() => void) | null>(null);
  useLayoutEffect(() => {
    if (!enabled) return;
    const entrance = hero.current!;
    const index = shelf.current!;
    const root = document.documentElement;
    const listeners = new AbortController();
    const { signal } = listeners;
    let frame = 0;
    let destination: 0 | 1 = 0;
    let linkOrigin: string | undefined;
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      delete root.dataset.indexPassage;
    };
    const land = () => {
      window.scrollTo({ top: destination * entrance.offsetHeight, behavior: 'instant' });
      stop();
      if (linkOrigin) {
        window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL: linkOrigin, newURL: location.href }));
      }
      if (destination && (linkOrigin || document.activeElement?.closest('.home-masthead, .awakening-hero'))) {
        index.focus({ preventScroll: true });
      }
      if (!destination && index.contains(document.activeElement)) entrance.querySelector('h1')?.focus({ preventScroll: true });
    };
    function travel(down: boolean, link = false) {
      if (frame) return;
      const height = entrance.offsetHeight;
      destination = down ? 1 : 0;
      if (!height || (!link && Math.abs(window.scrollY - destination * height) <= 1)) return;
      const from = window.scrollY / height;
      // Record the departure scroll position for Back. Notify the router only
      // at arrival, so its focus/scroll restoration cannot race the crossing.
      linkOrigin = link && location.hash !== '#archive-index' ? location.href : undefined;
      if (linkOrigin) history.pushState(null, '', '#archive-index');
      if (down && entrance.closest('[data-phase="dormant"], [data-phase="awakening"]')) finishIntro();
      if (prefersReducedMotion() || from === destination) return land();
      // Suspend snapping only while this animation owns the scroll position.
      // Retain native scroll coordinates for the frame, focus and the Index.
      root.dataset.indexPassage = down ? 'enter' : 'return';
      const start = performance.now();
      function tick(now: number) {
        const elapsed = (now - start) / duration;
        if (elapsed >= 1) return land();
        const progress = from + (destination - from) * crossing(Math.max(0, elapsed));
        window.scrollTo({ top: progress * entrance.offsetHeight, behavior: 'instant' });
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }
    followLink.current = () => travel(true, true);

    const available = () => !document.querySelector(':modal') && (window.visualViewport?.scale ?? 1) === 1;
    let wheel = 0;
    let last = 0;
    window.addEventListener('wheel', event => {
      if (event.defaultPrevented || event.ctrlKey || event.shiftKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)
        || !available() || !event.cancelable) return;
      const down = event.deltaY > 0;
      if (!frame && canScrollInside(event.target, down)) return;
      event.preventDefault();
      if (frame) return;
      if (event.timeStamp - last > 150 || (wheel > 0) !== down) wheel = 0;
      last = event.timeStamp;
      wheel += event.deltaY;
      if (event.deltaMode || Math.abs(wheel) >= 32) {
        travel(down);
        wheel = 0;
      }
    }, { passive: false, signal });

    let finger: Touch | undefined;
    window.addEventListener('touchstart', event => {
      finger = event.touches.length === 1 && available() ? event.touches[0] : undefined;
    }, { passive: true, signal });
    window.addEventListener('touchmove', event => {
      if (!finger || event.touches.length !== 1 || !event.cancelable || event.defaultPrevented) return;
      const dy = finger.clientY - event.touches[0].clientY;
      if (Math.abs(dy) <= Math.abs(finger.clientX - event.touches[0].clientX)
        || (!frame && canScrollInside(event.target, dy > 0))) {
        finger = undefined;
        return;
      }
      event.preventDefault();
      if (Math.abs(dy) >= 24) {
        finger = undefined;
        travel(dy > 0);
      }
    }, { passive: false, signal });

    window.addEventListener('keydown', event => {
      if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || !available()) return;
      if (event.key === 'Tab' && frame) return land();
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable], [role="slider"]')) return;
      if (event.key === ' ' && event.target instanceof Element && event.target.closest('button')) return;
      const down = ['PageDown', 'End', 'ArrowDown'].includes(event.key) || (event.key === ' ' && !event.shiftKey);
      if (!down && !['PageUp', 'Home', 'ArrowUp', ' '].includes(event.key)) return;
      if (!frame && canScrollInside(event.target, down)) return;
      event.preventDefault();
      travel(down);
    }, { signal });
    const settle = () => { if (frame) land(); };
    const unsubscribe = subscribeToMotionPreference(settle);
    document.addEventListener('visibilitychange', settle, { signal });
    window.addEventListener('hashchange', stop, { signal });
    return () => {
      listeners.abort();
      unsubscribe();
      stop();
      followLink.current = null;
    };
  }, [hero, shelf, enabled, finishIntro]);

  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (!followLink.current || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    followLink.current();
  };
}
