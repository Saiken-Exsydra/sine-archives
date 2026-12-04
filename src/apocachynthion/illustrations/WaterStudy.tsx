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

const surfaceLine = 'M0 43 C57 27 112 29 168 43 S275 58 337 42 S437 29 488 43 S563 51 600 40';

export function WaterStudy({ label, description, children, annotations }: {
  label: string;
  description: string;
  children: ReactNode;
  annotations?: ReactNode;
}) {
  const fill = useId();

  return <div className="academy-water-study">
    <DiagramSvg viewBox="0 0 600 340" preserveAspectRatio="none" label={label} description={description}>
      <defs>
        <linearGradient id={fill} x2="0" y2="1">
          <stop stopColor="var(--figure-water-light)" />
          <stop offset=".43" stopColor="var(--figure-water-mid)" />
          <stop offset="1" stopColor="var(--figure-water-dark)" />
        </linearGradient>
      </defs>
      <path d="M0 0H600V340H0Z" fill={'url(#' + fill + ')'} className="academy-water-fill" />
      <path className="figure-water-surface" d={surfaceLine} />
      <path className="figure-guide" d={'M0 ' + waterStudy.shallowEnd + 'H600 M0 ' + waterStudy.deepEnd + 'H600'} />
      {children}
    </DiagramSvg>
    {annotations}
  </div>;
}
