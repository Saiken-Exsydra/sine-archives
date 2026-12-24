import { useEffect, useId, useState, type CSSProperties, type ReactNode } from 'react';
import { AcademyFigure } from './AcademyFigure';
import {
  bandToTone, depthToY, resolveDepthBand, useDiveAtmosphere, yToAtmosphereMood,
  type DepthTone,
} from './dive-atmosphere';
import { WaterStudy, waterStudy } from './WaterStudy';
import './dive-studies.css';

export type DepthBandSpec = {
  id: string;
  name: string;
  gloss: string;
  tone: Exclude<DepthTone, 'surface'>;
  /** Y coordinate (in waterStudy 0..340 space) for the band label. */
  centerY: number;
  /** Target 0..100 slider value when clicking this band directly. */
  targetDepth: number;
};

export type DepthDiagramState = {
  depth: number;
  y: number;
  bandIndex: number;
  tone: DepthTone;
  mood: number;
  status: string;
};

export type InteractiveWaterDiagramProps = {
  title: string;
  description: string;
  caption?: ReactNode;
  className?: string;
  surfaceLabel: string;
  exploreLabel: string;
  descentLabel: string;
  bands: readonly DepthBandSpec[];
  markerLabel?: string;
  initialDepth?: number;
  /** Sync the surrounding Dive page water background with this diagram's depth tone. */
  syncAtmosphere?: boolean;
  /** Optional custom SVG geometry layered inside WaterStudy. Defaults to the vertical depth trace & marker. */
  children?: ReactNode | ((state: DepthDiagramState) => ReactNode);
  /** Optional extra HTML annotations layered inside WaterStudy. */
  annotations?: ReactNode | ((state: DepthDiagramState) => ReactNode);
};

export const standardBandCenters = [98, 190, 282] as const;
export const standardBandTargets = [21, 53, 86] as const;

export function InteractiveWaterDiagram({
  title,
  description,
  caption,
  className,
  surfaceLabel,
  exploreLabel,
  descentLabel,
  bands,
  markerLabel,
  initialDepth = 21,
  syncAtmosphere = true,
  children,
  annotations,
}: InteractiveWaterDiagramProps) {
  const inputId = useId();
  const [depth, setDepth] = useState(initialDepth);
  const atmosphere = useDiveAtmosphere();

  const y = depthToY(depth);
  const bandIndex = resolveDepthBand(depth, y);
  const activeBand = bandIndex >= 0 ? bands[bandIndex] : undefined;
  const tone: DepthTone = activeBand?.tone ?? bandToTone(bandIndex);
  const mood = yToAtmosphereMood(y);
  const status = activeBand?.name ?? surfaceLabel;

  const state: DepthDiagramState = { depth, y, bandIndex, tone, mood, status };

  useEffect(() => {
    if (!syncAtmosphere || !atmosphere) return;
    atmosphere.setState({ tone, mood });
  }, [atmosphere, syncAtmosphere, tone, mood]);

  const figureClasses = ['dive-depth-figure', className].filter(Boolean).join(' ');
  const figureStyle = { '--depth-progress': (depth / 100).toFixed(3) } as CSSProperties;

  const geometry = typeof children === 'function'
    ? children(state)
    : children ?? <>
      <path d="M116 43V320" className="figure-guide depth-rail" />
      <path d="M111 94h10M111 145h10M111 190h10M111 235h10M111 282h10" className="figure-rule depth-rail-ticks" />
      <path d={'M116 43V' + y + 'H180'} className="figure-trajectory depth-trace" />
      <g fill="none" stroke="currentColor" className="depth-ripples">
        <ellipse cx="116" cy={y} rx="14" ry="13" opacity=".46" strokeDasharray="3 4" />
        <ellipse cx="116" cy={y} rx="25" ry="23" opacity=".24" />
        <ellipse cx="116" cy={y} rx="38" ry="35" opacity=".11" />
      </g>
      <circle cx="116" cy={y} r="5" fill="currentColor" className="depth-marker" />
    </>;

  const extraAnnotations = typeof annotations === 'function' ? annotations(state) : annotations;

  return <AcademyFigure
    title={title}
    className={figureClasses}
    caption={caption}
    data-depth-tone={tone}
    style={figureStyle}
    indicator={<span className="academy-figure-indicator" data-depth-band={bandIndex} data-depth-tone={tone}>{status}</span>}>
    <WaterStudy label={title} description={description} annotations={<>
      <span className="figure-surface-label" aria-hidden="true">{surfaceLabel}</span>
      {markerLabel && <span className="depth-john" style={{ top: y / waterStudy.height * 100 + '%' }} aria-hidden="true">{markerLabel}</span>}
      <div className="depth-bands sine-toggles" role="group" aria-label={title}>
        {bands.map((band, index) => {
          const selected = index === bandIndex;
          return <button
            key={band.id}
            type="button"
            className="depth-band-button"
            data-selected={selected}
            data-band-tone={band.tone}
            aria-pressed={selected}
            style={{ top: band.centerY / waterStudy.height * 100 + '%' }}
            onClick={() => setDepth(band.targetDepth)}>
            <strong>{band.name}</strong>
            <span>{band.gloss}</span>
          </button>;
        })}
      </div>
      {extraAnnotations}
    </>}>
      {geometry}
    </WaterStudy>
    <div className="figure-range">
      <label htmlFor={inputId}>{exploreLabel}</label>
      <input
        id={inputId}
        type="range"
        min="0"
        max="100"
        value={depth}
        aria-valuetext={status}
        onChange={event => setDepth(event.currentTarget.valueAsNumber)}
      />
      <div className="figure-range-scale" aria-hidden="true">
        <span>{surfaceLabel}</span>
        <span>{descentLabel}</span>
      </div>
    </div>
  </AcademyFigure>;
}
