import { useEffect, useRef, useState, type MouseEventHandler } from 'react';
import { m as motion, useTransform, type MotionValue } from 'motion/react';
import { useLocale } from '../site';

export function ScrollIndicator({ reveal, scroll, ready, onClick }: {
  reveal: MotionValue<number>; scroll: MotionValue<number>; ready: boolean; onClick: MouseEventHandler<HTMLAnchorElement>;
}) {
  const pt = useLocale() === 'pt-br';
  const link = useRef<HTMLAnchorElement>(null);
  const [pulse, setPulse] = useState(false);
  const opacity = useTransform(() => reveal.get() * (1 - Math.min(1, scroll.get() * 6)));
  useEffect(() => {
    let inView = false;
    const update = () => setPulse(inView && !document.hidden);
    // Edge contact at the Index snap point counts as intersecting even at zero area.
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .01;
      update();
    }, { threshold: .01 });
    observer.observe(link.current!);
    document.addEventListener('visibilitychange', update);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, []);
  return <motion.a className="index-indicator" ref={link} style={{ opacity }} inert={!ready} aria-hidden={!ready}
    data-pulse={ready && pulse} href="#archive-index" onClick={onClick}>
    {pt ? 'ÍNDICE' : 'INDEX'}<span className="indicator-line" aria-hidden="true" /><i aria-hidden="true" />
  </motion.a>;
}

