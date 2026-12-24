import { useEffect, useRef, type ReactNode } from 'react';
import { useLocale } from '../../site';
import { lessonCopy } from './lesson-copy';
import { usePainting } from './Folio';
import { engraveFloor, lastAnchor } from './engraving';

export function EndOfDive({ returnLink }: { returnLink: ReactNode }) {
  const locale = useLocale(),
    text = lessonCopy[locale];
  const print = useRef<HTMLCanvasElement>(null);
  const { canvas } = usePainting((c, w, h, dt, t) => lastAnchor(c, w, h, t));
  useEffect(() => {
    const el = print.current!;
    let frame = 0,
      visible = false,
      dirty = true;
    function schedule() {
      if (!visible || !dirty || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!el.clientWidth || !el.clientHeight || !visible) return;
        engraveFloor(el, el.clientWidth, el.clientHeight);
        dirty = false;
      });
    }
    const size = new ResizeObserver(() => {
      dirty = true;
      schedule();
    });
    const watch = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        schedule();
      },
      { rootMargin: '180px' },
    );
    size.observe(el);
    watch.observe(el);
    return () => {
      size.disconnect();
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div className="folio-ending">
      <canvas aria-hidden="true" className="layer" ref={print} />
      <section className="dive-void-panel" data-dive-lesson="void" data-dive-light=".99" data-dive-mood="3">
        <div className="tag">VII &nbsp; / &nbsp; The last light</div>
        <h3 tabIndex={-1}>{locale === 'en' ? 'Where does the Dive end?' : text.voidTitle}</h3>
        <p>
          {locale === 'en'
            ? 'Think back to John’s coffee. We traced the heat from his hands into the cup, then asked what laws govern that exchange. At the very bottom we reached temperature itself.'
            : text.voidLine}
        </p>
        <p className="hint">{locale === 'en' ? 'Follow the line down past the last light.' : text.voidCue}</p>
        <canvas className="end-anchor" aria-hidden="true" ref={canvas} />
      </section>
      <section
        className="dive-strata-floor"
        data-dive-lesson="shores"
        data-dive-light="1"
        data-dive-mood="3"
        data-dive-strata="1"
      >
        <h3 tabIndex={-1}>{locale === 'en' ? 'The floor of the Dive' : text.shoresTitle}</h3>
        <p>
          {locale === 'en'
            ? 'Picture a bed of black sand. Here you find the simplest ideas a Redactor can reach, like light, motion and temperature. These deepest layers are called the strata.'
            : text.shores}
        </p>
        <p className="shores-detail">
          {locale === 'en' ? (
            <>
              Below the sand lie <em>the Shores</em>. They’re outside the Dive. Going deeper can’t take you there.
            </>
          ) : (
            text.shoresDetail
          )}
        </p>
        <div className="dive-exit">{returnLink}</div>
      </section>
    </div>
  );
}
