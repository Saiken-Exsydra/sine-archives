import { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { imageProps, preloadImage, prepareImage, type AssetId } from '../images/publication';
import { motionTokens } from '../motion/system';
import { recordings } from './catalog';

const fullSizes = '(max-width: 655px) 100px, (min-width: 1800px) min(18vw, 450px), 320px';
const tintCache = new Map<AssetId, string | null>();

function sampleTint(cover: AssetId, image: HTMLImageElement) {
  if (tintCache.has(cover)) return tintCache.get(cover) ?? null;
  let tint = null;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 20;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (context) {
      context.drawImage(image, 0, 0, 20, 20);
      const { data } = context.getImageData(0, 0, 20, 20);
      const tones = new Map<number, number>();
      let dominant = null;
      let count = 0;
      for (let i = 0; i < data.length; i += 4) {
        const [red, green, blue, alpha] = data.subarray(i, i + 4);
        if (alpha < 128 || Math.max(red, green, blue) < 32 || Math.min(red, green, blue) > 235) continue;
        const tone = ((red >> 5) << 6) | ((green >> 5) << 3) | (blue >> 5);
        const hits = (tones.get(tone) ?? 0) + 1;
        tones.set(tone, hits);
        if (hits > count) {
          dominant = tone;
          count = hits;
        }
      }
      if (dominant !== null) {
        const red = (dominant >> 6) * 32 + 16;
        const green = ((dominant >> 3) & 7) * 32 + 16;
        const blue = (dominant & 7) * 32 + 16;
        tint = `rgb(${red} ${green} ${blue} / .16)`;
      }
    }
  } catch { /* The neutral art surface is available without canvas pixels. */ }
  tintCache.set(cover, tint);
  return tint;
}

export function SoundCover({ cover, index, reduced, compact = false }: {
  cover: AssetId; index: number; reduced: boolean; compact?: boolean;
}) {
  const coverSizes = compact ? '(max-width: 420px) 84px, 112px' : fullSizes;
  const [displayed, setDisplayed] = useState(() => ({ cover, available: true, tint: tintCache.get(cover) ?? null }));
  useEffect(() => {
    const previous = recordings[(index - 1 + recordings.length) % recordings.length];
    const next = recordings[(index + 1) % recordings.length];
    preloadImage(previous.cover, coverSizes, 'low');
    preloadImage(next.cover, coverSizes, 'low');
  }, [index, coverSizes]);
  useEffect(() => {
    if (cover === displayed.cover) return;
    const request = new AbortController();
    void prepareImage(cover, coverSizes, request.signal).then(
      image => { if (!request.signal.aborted) setDisplayed({ cover, available: true, tint: sampleTint(cover, image) }); },
      () => { if (!request.signal.aborted) setDisplayed({ cover, available: false, tint: null }); },
    );
    return () => request.abort();
  }, [cover, displayed.cover, coverSizes]);
  const transition = { duration: reduced ? motionTokens.control : motionTokens.selection, ease: motionTokens.ease };
  return <div className="sound-art">
    <AnimatePresence initial={false}>
      {displayed.tint && <m.span key={displayed.cover} className="sound-art-tint" aria-hidden="true"
        style={{ background: `radial-gradient(ellipse at 50% 44%, ${displayed.tint}, transparent 78%)` }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={transition} />}
    </AnimatePresence>
    <div className="sound-sleeve">
      <AnimatePresence initial={false}>
        {displayed.available && <m.img key={displayed.cover} {...imageProps(displayed.cover, coverSizes, '')}
          onLoad={event => {
            if (tintCache.has(displayed.cover)) return;
            const tint = sampleTint(displayed.cover, event.currentTarget);
            setDisplayed(current => current.cover === displayed.cover ? { ...current, tint } : current);
          }}
          onError={() => setDisplayed(current => current.cover === displayed.cover
            ? { ...current, available: false, tint: null } : current)}
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }} transition={transition} />}
      </AnimatePresence>
    </div>
  </div>;
}
