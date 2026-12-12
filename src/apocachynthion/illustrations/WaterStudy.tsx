import { useId, type ReactNode } from 'react';
import { DiagramSvg } from './AcademyFigure';

export const waterStudy = {
  width: 600,
  height: 340,
  surface: 43,
  shallowEnd: 145,
  deepEnd: 235,
  bottom: 320,
};

const surfaceLine = 'M12 43 C68 29 124 31 180 43 S286 56 346 42 S444 31 496 43 S558 49 588 41';

export function WaterStudy({ label, description, children, annotations }: {
  label: string;
  description: string;
  children: ReactNode;
  annotations?: ReactNode;
}) {
  const maskId = useId();

  return <div className="academy-water-study">
    <DiagramSvg viewBox="0 0 600 340" preserveAspectRatio="none" label={label} description={description}>
      <defs>
        <linearGradient id={maskId + '-v'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000" />
          <stop offset="6%" stopColor="#fff" />
          <stop offset="90%" stopColor="#fff" />
          <stop offset="100%" stopColor="#000" />
        </linearGradient>
        <linearGradient id={maskId + '-h'} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000" />
          <stop offset="6%" stopColor="#fff" />
          <stop offset="94%" stopColor="#fff" />
          <stop offset="100%" stopColor="#000" />
        </linearGradient>
        <mask id={maskId}>
          <rect width="600" height="340" fill={`url(#${maskId}-v)`} />
          <rect width="600" height="340" fill={`url(#${maskId}-h)`} style={{ mixBlendMode: 'multiply' }} />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`}>
        <path className="figure-water-surface" d={surfaceLine} />
        <path className="figure-guide" d={'M18 ' + waterStudy.shallowEnd + 'H582 M18 ' + waterStudy.deepEnd + 'H582'} />
        <path className="figure-rule figure-water-ticks" d="M24 43h8M24 145h8M24 235h8M24 320h8M568 145h8M568 235h8" />
        {children}
      </g>
    </DiagramSvg>
    {annotations}
  </div>;
}
