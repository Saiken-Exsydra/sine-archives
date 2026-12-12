import { useId, type SVGProps } from 'react';
import { EMBLEM_RAYS, OPEN_RING_PATH, WONDERWALL_QUILL_PATHS, WORDMARK_PATHS } from './brandPaths';
import './brand.css';

export type SiNEPrincipalLogoProps = Omit<SVGProps<SVGSVGElement>, 'viewBox'> & {
  decorative?: boolean;
  title?: string;
};

export function SiNEPrincipalLogo({
  decorative = false,
  title = 'SiNE Principal Lockup',
  className,
  ...svgProps
}: SiNEPrincipalLogoProps) {
  const uid = useId().replace(/:/g, '');
  const emblemGrad = `${uid}-pearl-emblem`;
  const letteringGrad = `${uid}-pearl-lettering`;
  const whiteGrad = `${uid}-pearl-white`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="-8 -8 772 346"
      width="772"
      height="346"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      focusable="false"
      className={['sine-principal-logo', className].filter(Boolean).join(' ')}
      {...svgProps}
    >
      {!decorative && <title>{title}</title>}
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
        <linearGradient id={letteringGrad} gradientUnits="userSpaceOnUse" x1="498" y1="112" x2="739" y2="275">
          <stop offset="0%" stopColor="#F1E9F2" />
          <stop offset="22%" stopColor="#F8F7F4" />
          <stop offset="43%" stopColor="#E0F3F2" />
          <stop offset="61%" stopColor="#F8F7F4" />
          <stop offset="79%" stopColor="#EEE3F2" />
          <stop offset="100%" stopColor="#F7F3E8" />
        </linearGradient>
        <linearGradient id={whiteGrad} gradientUnits="userSpaceOnUse" x1="311" y1="117" x2="479" y2="282">
          <stop offset="0%" stopColor="#F8F6F0" />
          <stop offset="38%" stopColor="#F8F7F4" />
          <stop offset="73%" stopColor="#F3F6F4" />
          <stop offset="100%" stopColor="#F5F2F3" />
        </linearGradient>
      </defs>
      <g data-part="corporate-emblem" transform="translate(-74.6 .5) scale(.414)" fill={`url(#${emblemGrad})`}>
        <path data-part="open-ring" d={OPEN_RING_PATH} />
        <g className="sine-logo-rays">
          {EMBLEM_RAYS.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      </g>
      <g data-part="wordmark" className="sine-logo-wordmark" fill={`url(#${whiteGrad})`}>
        <path d={WORDMARK_PATHS.s} />
        <path fill={`url(#${letteringGrad})`} d={WORDMARK_PATHS.n} />
        <path d={WORDMARK_PATHS.i} />
        <path fill={`url(#${letteringGrad})`} d={WORDMARK_PATHS.e} />
      </g>
      <g data-part="wonderwall-quill" transform="translate(411.4 69.4) scale(.0745)">
        {WONDERWALL_QUILL_PATHS.map((segment, i) => (
          <path key={i} fill={segment.fill} d={segment.d} />
        ))}
      </g>
    </svg>
  );
}
