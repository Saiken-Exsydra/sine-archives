import { memo, useEffect, useRef } from 'react';
import { mountSingularity } from './starField';

const dial = <svg className="arc-orrery" aria-hidden="true" viewBox="-300 -300 600 600" fill="none" stroke="currentColor" strokeWidth=".65">
  <g opacity=".53">
    {Array.from({ length: 240 }, (_, i) =>
      <path key={i} transform={`rotate(${i * 1.5})`} d={`M0 -266v${i % 10 === 0 ? -17 : i % 5 === 0 ? -10 : -4}`}
        opacity={i % 10 === 0 ? .9 : .46} />)}
    <circle r="265"/><circle r="257" strokeDasharray="2 8"/><circle r="227" opacity=".34"/>
    <circle r="158" strokeDasharray="1 4"/>
    <path d="M-380 0H380M0 -260V268" opacity=".78"/>
    <ellipse rx="390" ry="104" transform="rotate(-11)" opacity=".75"/>
    <ellipse rx="305" ry="135" transform="rotate(23)" opacity=".5"/>
    <circle r="105" opacity=".5"/><circle r="92" strokeDasharray="1 4"/>
  </g>
  <g fill="var(--sine-ivory)" stroke="none">
    {[0, 45, 135, 180, 225, 315].map(angle =>
      <path key={angle} d="M265 -7l3 7-3 7-3-7z" transform={`rotate(${angle})`} />)}
  </g>
</svg>;

export const Singularity = memo(function Singularity({ playing }: { playing: boolean }) {
  const field = useRef<HTMLCanvasElement>(null);
  const dust = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof mountSingularity>>(undefined);

  useEffect(() => {
    scene.current = mountSingularity(field.current!, dust.current!);
    return () => scene.current?.dispose();
  }, []);
  useEffect(() => { scene.current?.play(playing); }, [playing]);

  return <>
    <div className="arc-space" aria-hidden="true">
      <canvas ref={field} />
      <canvas ref={dust} />
    </div>
    {dial}
  </>;
});
