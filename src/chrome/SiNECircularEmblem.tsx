import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { m, useMotionValue, useTransform, type MotionStyle, type MotionValue } from 'motion/react';
import { EMBLEM_RAYS, OPEN_RING_PATH, WONDERWALL_QUILL_PATHS } from './brandPaths';
import './brand.css';

export type SiNECircularEmblemMode = 'hero' | 'watermark' | 'loading' | 'seal';

export type SiNECircularEmblemProps = {
  mode?: SiNECircularEmblemMode;
  size?: number;
  decorative?: boolean;
  label?: string;
  className?: string;
  style?: MotionStyle;
  /** Optional 0..1 optical luminance driver (used by hero awakening sequence). */
  luminance?: MotionValue<number>;
};

export function SiNECircularEmblem({
  mode = 'seal',
  size,
  decorative,
  label = 'SiNE Principal Emblem',
  className,
  style,
  luminance,
}: SiNECircularEmblemProps) {
  const uid = useId().replace(/:/g, '');
  const emblemGrad = `${uid}-pearl-emblem`;
  const titleId = `${uid}-title`;
  const svgRef = useRef<SVGSVGElement>(null);
  const [visible, setVisible] = useState(true);
  const fallbackLuminance = useMotionValue(1);
  const activeLuminance = luminance ?? fallbackLuminance;
  const heroRingFilter = useTransform(
    activeLuminance,
    [0, 1],
    ['brightness(0.92)', 'brightness(1.08)'],
  );
  const heroRaysOpacity = useTransform(activeLuminance, [0, 1], [0.84, 1]);

  const isDecorative = decorative ?? (mode === 'watermark' || mode === 'seal');
  const resolvedWidth =
    size ?? (mode === 'loading' ? 40 : mode === 'seal' ? 18 : undefined);
  const resolvedHeight =
    resolvedWidth !== undefined ? Math.round((resolvedWidth * 1004) / 716) : undefined;

  useEffect(() => {
    if (mode !== 'watermark') return;
    const node = svgRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.01 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [mode]);

  return (
    <m.svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="164 -14 716 1004"
      width={resolvedWidth}
      height={resolvedHeight}
      role={isDecorative ? undefined : 'img'}
      aria-hidden={isDecorative ? true : undefined}
      aria-labelledby={isDecorative ? undefined : titleId}
      focusable="false"
      data-mode={mode}
      data-visible={mode === 'watermark' ? String(visible) : undefined}
      className={['sine-circular-emblem', className].filter(Boolean).join(' ')}
      style={style}
    >
      {!isDecorative && <title id={titleId}>{label}</title>}
      <defs>
        <linearGradient id={emblemGrad} gradientUnits="userSpaceOnUse" x1="225" y1="165" x2="811" y2="641">
          <stop offset="0%" stopColor="#F8F7F4" />
          <stop offset="17%" stopColor="#F6ECD6" />
          <stop offset="33%" stopColor="#F8F7F4" />
          <stop offset="49%" stopColor="#C2EFF0" />
          <stop offset="59%" stopColor="#DDE0E6" />
          <stop offset="70%" stopColor="#E3CEEF" />
          <stop offset="85%" stopColor="#F8F7F4" />
          <stop offset="100%" stopColor="#F6EFDE" />
        </linearGradient>
      </defs>
      <g data-part="corporate-emblem" transform="translate(0 0)" fill={`url(#${emblemGrad})`}>
        {/* Pivot rotation strictly on #open-ring around (519, 448); never rotate #wonderwall-quill */}
        <g transform="translate(519 448)">
          <m.g
            className="sine-emblem-ring-rotor"
            style={mode === 'hero' && luminance ? { filter: heroRingFilter } : undefined}
          >
            <path data-part="open-ring" d={OPEN_RING_PATH} transform="translate(-519 -448)" />
          </m.g>
        </g>
        <m.g
          data-part="emblem-rays"
          style={mode === 'hero' && luminance ? { opacity: heroRaysOpacity } : undefined}
        >
          {EMBLEM_RAYS.map((d, i) => (
            <path
              key={i}
              d={d}
              className="sine-emblem-ray"
              style={mode === 'loading' || mode === 'hero' ? ({ '--ray-index': i } as CSSProperties) : undefined}
            />
          ))}
        </m.g>
      </g>
      <g data-part="wonderwall-quill" transform="translate(425 810) scale(.136)">
        {WONDERWALL_QUILL_PATHS.map((segment, i) => (
          <path key={i} fill={segment.fill} d={segment.d} />
        ))}
      </g>
    </m.svg>
  );
}
