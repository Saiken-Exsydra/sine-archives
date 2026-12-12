import { m } from 'motion/react';
import { useMotionPreference } from '../motion/system';
import './chrome.css';

export type SiNEReticleProps = {
  layoutId: string;
  className?: string;
};

const reticleSpring = {
  type: 'spring',
  stiffness: 480,
  damping: 38,
} as const;

export function SiNEReticle({ layoutId, className }: SiNEReticleProps) {
  const reduced = useMotionPreference();

  return (
    <m.span
      aria-hidden="true"
      className={['sine-reticle', className].filter(Boolean).join(' ')}
      layoutId={reduced ? undefined : layoutId}
      transition={reduced ? { duration: 0 } : { layout: reticleSpring }}
    />
  );
}
