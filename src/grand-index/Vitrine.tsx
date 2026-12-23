import { useRef } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { SiNECircularEmblem } from '../chrome/SiNECircularEmblem';
import { motionTokens } from '../motion/system';
import { BranchEmblem } from '../sine/BranchEmblem';
import { BRANCHES, SINE_COPY } from '../sine/copy';
import { useVitrineLight } from './vitrineLight';

const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const count = BRANCHES.length + 1;

export function Vitrine({ active, playing, shown, onSelect }: {
  active: boolean;
  playing: boolean;
  shown: number;
  onSelect: (selection: number) => void;
}) {
  // Position zero is the corporate emblem. The remaining positions follow the register.
  const branch = BRANCHES[shown - 1];
  const stack = useRef<HTMLSpanElement>(null);
  const light = useRef<HTMLCanvasElement>(null);
  useVitrineLight(stack, light, active, playing, branch?.id);

  const caption = branch ? `${numerals[shown - 1]} · ${branch.name}` : SINE_COPY.title;
  const next = () => onSelect((shown + 1) % count);
  return <div className="vitrine-display">
    <canvas className="vitrine-light" ref={light} aria-hidden="true" />
    <button type="button" className="vitrine-plate" lang="en" title="Show next emblem"
      aria-label={`${branch?.name ?? SINE_COPY.title}. Show next emblem`}
      aria-keyshortcuts="ArrowLeft ArrowRight Home Escape"
      onClick={next} onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key === 'ArrowLeft') onSelect((shown + count - 1) % count);
        else if (event.key === 'ArrowRight') next();
        else if (event.key === 'Home') onSelect(0);
        else return;
        event.preventDefault();
        event.stopPropagation();
      }}>
      <span className="vitrine-stack" ref={stack} aria-hidden="true">
        <span className="vitrine-sheet" />
        <span className="vitrine-sheet" />
        <span className="vitrine-sheet" />
        <span className="vitrine-glass">
          <span className="vitrine-rim" />
          <span className="vitrine-etch" />
          <span className="vitrine-mount">
            <AnimatePresence initial={false}>
              <m.span key={branch?.id ?? 'sine'} className="vitrine-engraving"
                initial={playing ? { opacity: 0, scale: .94, y: '4%' } : false}
                animate={{ opacity: 1, scale: 1, y: '0%' }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: playing ? motionTokens.settle : 0, ease: motionTokens.ease,
                  opacity: { duration: playing ? motionTokens.selection : 0, ease: motionTokens.ease },
                }}>
                {branch ? <BranchEmblem branch={branch.id} /> : <SiNECircularEmblem mode="seal" decorative />}
              </m.span>
            </AnimatePresence>
          </span>
          <span className="vitrine-shine" />
        </span>
      </span>
    </button>
    <div className="vitrine-legend">
      <span className="vitrine-steps" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => <i key={i} data-selected={shown === i} />)}
      </span>
      <span aria-live="polite">{caption}</span>
    </div>
  </div>;
}
