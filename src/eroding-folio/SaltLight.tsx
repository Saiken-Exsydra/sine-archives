import { useEffect, useRef } from 'react';

export function SaltLight() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const surface = canvas.current;
    const ctx = surface?.getContext('2d');
    if (!surface || !ctx) return;
    const motes = Array.from({ length: 48 }, () => ({
      x: Math.random(), phase: Math.random(), radius: .4 + Math.random() * .85,
      speed: .018 + Math.random() * .027,
    }));
    let width = 0, height = 0, elapsed = 0, last = 0, frame = 0, visible = false;
    const size = new ResizeObserver(([{ contentRect }]) => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      width = contentRect.width;
      height = contentRect.height;
      surface.width = Math.round(width * ratio);
      surface.height = Math.round(height * ratio);
      ctx.scale(ratio, ratio);
      ctx.fillStyle = '#f8f7f4';
    });
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (now - last < 32) return;
      elapsed += last ? Math.min(now - last, 80) / 1000 : 0;
      last = now;
      ctx.clearRect(0, 0, width, height);
      const count = Math.min(motes.length, Math.ceil(width / 20));
      for (let i = 0; i < count; i++) {
        const mote = motes[i];
        const t = (mote.phase + elapsed * mote.speed) % 1;
        const x = mote.x * width + 9 * Math.sin(t * 6 + mote.phase * 12);
        ctx.globalAlpha = .64 * Math.sin(t * Math.PI) ** 2;
        ctx.beginPath();
        ctx.arc(x, (1 - t) * height, mote.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !document.hidden && surface.isConnected) frame = requestAnimationFrame(draw);
    };
    const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    size.observe(surface);
    view.observe(surface);
    document.addEventListener('visibilitychange', sync);
    return () => {
      size.disconnect();
      view.disconnect();
      document.removeEventListener('visibilitychange', sync);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas className="ef-salt" ref={canvas} aria-hidden="true" />;
}
