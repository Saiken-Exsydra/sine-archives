import { useId, type HTMLAttributes, type ReactNode, type SVGProps } from 'react';
import '../../chrome/chrome.css';
import './illustrations.css';

export function AcademyFigure({ title, indicator, caption, className, children, ...figure }: HTMLAttributes<HTMLElement> & {
  title: string;
  indicator?: ReactNode;
  caption?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();

  return <figure {...figure} className={['academy-figure', 'sine-panel', className].filter(Boolean).join(' ')} aria-labelledby={id}>
    <div className="academy-figure-heading">
      <span id={id}>{title}</span>
      {indicator}
    </div>
    {children}
    {caption && <figcaption className="academy-figure-caption">{caption}</figcaption>}
  </figure>;
}

export function DiagramSvg({ label, description, children, className, ...svg }: SVGProps<SVGSVGElement> & {
  label: string;
  description: string;
}) {
  const id = useId();
  const descriptionId = id + '-description';

  return <svg {...svg} className={['academy-diagram', className].filter(Boolean).join(' ')}
    role="img" aria-labelledby={id} aria-describedby={descriptionId} focusable="false">
    <title id={id}>{label}</title>
    <desc id={descriptionId}>{description}</desc>
    {children}
  </svg>;
}
