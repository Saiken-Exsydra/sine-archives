import { useId } from 'react';

export function HammerSpecimen({ struck, released, dependent, before = false, reshape = false, routingStep, showRoute = true, detail = false }: {
  struck: boolean; released: boolean; dependent: boolean; before?: boolean; reshape?: boolean; routingStep?: number; showRoute?: boolean; detail?: boolean;
}) {
  const id = useId();
  const present = !before && (!released || !dependent);
  return <svg className="dive-hammer-specimen" viewBox={detail ? (reshape ? "101 38 117 129" : "208 37 92 65") : "0 0 320 174"} aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={id + '-steel'} x2="0" y2="1">
        <stop stopColor="#c7cecc" />
        <stop offset=".23" stopColor="#87989b" />
        <stop offset=".76" stopColor="#46585e" />
        <stop offset="1" stopColor="#7d8b8d" />
      </linearGradient>
      <pattern id={id + '-wall'} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(42)">
        <path d="M0 0v9" stroke="currentColor" strokeWidth="1" strokeOpacity=".22" />
      </pattern>
    </defs>
    <path className="dive-hammer-bench" d="M24 49V23h26m244 0h-26m26 0v26M24 126v26h26m244 0h-26m26 0v-26M24 65h270" />
    {!reshape && <><path className="dive-hammer-wall" d="M249 24h42v127h-42z" />
    <path d="M249 24h42v127h-42z" fill={`url(#${id}-wall)`} />
    <path className="dive-hammer-wall-front" d="M249 24v127" />
    <g className="dive-nail" data-struck={struck}>
      <path d="M220 65h26l7 2-7 2h-26zM219 61h3v12h-3z" />
    </g>
    </>}
    {routingStep !== undefined && routingStep >= 1 && routingStep <= 3 && <g className="dive-hammer-line">
      <path d="M49 102l7 7-7 7-7-7zM56 109h27" />
      <circle cx="86" cy="109" r="3" />
      {routingStep === 2 && <path d="M91 109h20l27-33h46v-9h-54l-8 12-22 29" fill="none" strokeDasharray="4 3" />}
    </g>}
    {reshape && <g className="dive-change" data-shown={before}>
      <path className="dive-stock" d="M88 69h123l18 15v23H105L88 94Z" />
      <path className="dive-hammer-line" d="m88 69 17 15h124m-124 0v23" />
    </g>}
    <g className="dive-change dive-hammer-route" data-shown={showRoute && !released && !before}>
      <path d={routingStep === undefined ? "M46 127h76l18-15" : "M86 109h16l23-23"} strokeDasharray="3 4" />
      {routingStep === undefined && <path d="M41 122l5 5-5 5-5-5z" />}
    </g>
    <g className="dive-hammer-tool dive-change" data-shown={present}>
      <g className="dive-hammer-swing" data-strike={struck && !released}>
        <path d="M148 68h13l-1 39 3 47q0 5-5 5h-11q-5 0-5-5l6-47z" fill={`url(#${id}-steel)`} />
        <path className="dive-hammer-line" d="M151 82v25l-4 46m10-71-1 26 3 45" />
        <path d="M116 84q6-23 23-29l10-4h14l8 7 10 3 7-5h14v22h-14l-7-5-11 1-8 6h-15l-8-9q-11 1-18 14l3-12z" fill={`url(#${id}-steel)`} />
        <path className="dive-hammer-line" d="M122 75q8-14 22-15l5 5m2-10h9m32 4v15m6-15v16" />
      </g>
    </g>
  </svg>;
}
