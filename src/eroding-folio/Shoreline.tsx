import { memo, useId, useLayoutEffect, useRef } from 'react';
import { shoresPath } from '../navigation';
import { Filaments } from './Filaments';
import { SaltLight } from './SaltLight';
import './Shoreline.css';

// Horizontal tangents ease each stretch of the crest into the next.
// Equally spaced control points in x let the filaments use the same cubic.
const coast = [
  [0, 47], [77, 57], [141, 53], [236, 67], [336, 57], [410, 61],
  [535, 59], [649, 63], [731, 53], [856, 68], [918, 64], [1000, 49],
];
const edge = coast.reduce((path, [x, y], i) => {
  if (!i) return `M${x} ${y}`;
  const [prevX, prevY] = coast[i - 1];
  const step = (x - prevX) / 3;
  return path + `C${prevX + step} ${prevY} ${x - step} ${y} ${x} ${y}`;
}, '');

function waterline(x: number, width: number, height: number) {
  const u = Math.max(0, Math.min(1000, x * 1000 / width));
  const i = Math.max(1, coast.findIndex(([point]) => point >= u));
  const [x0, y0] = coast[i - 1];
  const [x1, y1] = coast[i];
  const t = (u - x0) / (x1 - x0);
  return (y0 + (y1 - y0) * t * t * (3 - 2 * t)) * height / 120;
}

export const Shoreline = memo(function Shoreline({ active, playing }: { active: boolean; playing: boolean }) {
  const id = useId();
  const line = '#' + id + '-edge';
  return <>
    <div className="ef-glass" aria-hidden="true" />
    {playing && <SaltLight />}
    <svg className="ef-coast" viewBox="0 0 1000 120" preserveAspectRatio="none"
      aria-hidden="true" fill="none">
      <defs>
        <path id={id + '-edge'} d={edge} />
        <linearGradient id={id + '-undertow'}>
          <stop stopColor="#4a121c" />
          <stop offset=".18" stopColor="#681a27" />
          <stop offset=".39" stopColor="#4a121c" stopOpacity="0" />
          <stop offset=".61" stopColor="#4a121c" stopOpacity="0" />
          <stop offset=".82" stopColor="#681a27" />
          <stop offset="1" stopColor="#4a121c" />
        </linearGradient>
        <linearGradient id={id + '-pearl'}>
          <stop stopColor="#cdd2de" stopOpacity=".25" />
          <stop offset=".26" stopColor="#f8f7f4" />
          <stop offset=".74" stopColor="#f8f7f4" />
          <stop offset="1" stopColor="#cdd2de" stopOpacity=".25" />
        </linearGradient>
        <linearGradient id={id + '-wash'} x2="0" y2="1">
          <stop stopColor="#cdd2de" stopOpacity=".09" />
          <stop offset="1" stopColor="#cdd2de" stopOpacity="0" />
        </linearGradient>
        <filter id={id + '-mist'} x="-5%" width="110%" y="-250%" height="600%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
      </defs>
      <path d={edge + 'V120H0Z'} fill={`url(#${id}-wash)`} />
      <g filter={`url(#${id}-mist)`}>
        <use href={line} transform="translate(0 12)" stroke={`url(#${id}-undertow)`} strokeWidth="26" opacity=".5" />
        <use href={line} stroke={`url(#${id}-pearl)`} strokeWidth="12" opacity=".22" />
      </g>
      <g className="ef-crest" stroke={`url(#${id}-pearl)`}>
        <use href={line} strokeWidth="1.1" />
        <path d="M0 59 C90 72 132 42 197 60 S310 67 378 64 S554 71 646 59
          S726 43 805 64 S918 57 1000 55" strokeWidth=".8" opacity=".42" />
        <path d="M0 48 Q55 68 120 60 T236 70 C305 82 352 46 446 59
          S635 75 714 60 S840 89 938 65 Q970 58 1000 61" strokeWidth=".7" opacity=".28" />
      </g>
    </svg>
    {active && <Filaments waterline={waterline} />}
    <a lang="en" data-destination="shores" href={'#' + shoresPath} className="ef-shores pearl-interaction" aria-label="The Shores">
      <span className="ef-shores-title pearl-text">The Shores</span>
      <span className="ef-concept">Threshold · Exposed Syntax</span>
    </a>
  </>;
});

export function ShoresEntry() {
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    document.title = 'The Shores · SiNE Archives';
    window.scrollTo({ top: 0, behavior: 'instant' });
    heading.current?.focus({ preventScroll: true });
  }, []);

  return <main className="ef-placeholder ef-title" id="reading" tabIndex={-1} lang="en">
    <h1 ref={heading} tabIndex={-1}>The <em>Shores</em></h1>
    <p>This page is a work in progress.</p>
    <a className="pearl-interaction pearl-text" href="#/systems"><span aria-hidden="true">← </span>Return to the Infinite Index</a>
  </main>;
}
