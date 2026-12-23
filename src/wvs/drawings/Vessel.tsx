import { memo, useId, useMemo, type CSSProperties } from 'react';
import { fleet } from '../fleet';
import type { VesselId } from '../routes';
import { basilica, choir, reliquary, sepulcher } from './BlackLine';
import { transept, belfry, procession, cloister, vesper } from './Compact';
import { mercyNave, sacristy, ossuary } from './Support';
import { Engraving, repeat, type Drawing } from './Shipwright';

const profiles: Record<VesselId, (mini: boolean) => Drawing> = {
  'black-basilica': basilica,
  'black-choir': choir,
  'black-reliquary': reliquary,
  'black-sepulcher': sepulcher,
  transept,
  belfry,
  procession,
  cloister,
  vesper,
  'mercy-nave': mercyNave,
  sacristy,
  ossuary,
};

export const Silhouette = memo(function Silhouette({ id }: { id: VesselId }) {
  const design = profiles[id](true);
  return (
    <svg viewBox="0 0 1200 400" className="w-mini" aria-hidden="true">
      <path d={design.shell} />
      {design.upper}
      {design.rite}
      {design.systems}
    </svg>
  );
});

function Soundings() {
  return (
    <g className="w-ice">
      <path
        className="w-metal"
        d="M0 0H1200V52L1120 58 1086 47 958 55 872 86 779 59 696 68 593 53 520 70 455 62 331 91 226 60 128 71 0 52Z"
      />
      <path
        className="w-hatch"
        d="M0 52 85 26 128 71 232 19 331 91 416 34 455 62 592 29 696 68 767 15 872 86 921 23 958 55 1054 29 1120 58 1200 28V0H0Z"
      />
      <path
        className="w-fine"
        d="M0 34 99 21 233 34 329 8 443 25 519 23 619 47 686 34 739 27 856 38 946 17 1034 41 1120 21 1200 26M0 22 128 71 141 25 226 60 293 19 331 91 338 8 413 55 452 27 520 70 542 19 593 53 696 68 725 32 779 59 846 10 872 86 946 17 989 43 1086 47 1120 21 1160 47"
      />
      {repeat(6, (i) => (
        <path
          key={i}
          transform={'translate(0 ' + i * 6 + ')'}
          className="w-fine"
          d="M0 348Q100 382 182 361T398 365T634 363T868 366T1056 356L1200 331"
        />
      ))}
      {[266, 864, 1070].map((x) => (
        <g key={x} transform={'translate(' + x + ' 360)'} className="w-gilt">
          <path d="M-9 0 0-11 9 0ZM-15 0H15M-20-11Q0-31 20-11M-29-17Q0-47 29-17" />
        </g>
      ))}
    </g>
  );
}

function Domain({ id }: { id: VesselId }) {
  switch (id) {
    case 'black-basilica':
      return (
        <>
          {repeat(6, (i) => (
            <path
              key={i}
              pathLength="1"
              className="w-strike"
              d={'M' + (i % 2 ? '935 211' : '800 163') + ' Q1000 ' + (16 + i * 46) + ' 1157 114H1198'}
            />
          ))}
          <path d="M933 150 1157 114 789 231M985 114H1196" />
          <path d="M1129 88h-9v14m0 24v14h9m56 0h9v-14m0-24V88h-9M1151 114l6-6 6 6-6 6Z" />
        </>
      );
    case 'black-choir':
      return (
        <>
          {[252, 440, 793].map((x) => (
            <g key={x} transform={'translate(' + x + ' 123)'}>
              {repeat(4, (i) => (
                <circle key={i} r={52 + i * 20} strokeDasharray="40 4" opacity={0.9 - i * 0.19} />
              ))}
            </g>
          ))}
          <path d="M16 190Q252 40 440 123T793 123Q950 42 1180 151M16 208Q252 58 440 141T793 141Q950 60 1180 169" />
        </>
      );
    case 'black-reliquary':
      return (
        <>
          <path d="M230 127 1050 92 505 97M930 123 1050 92 725 274M1050 92 530 296" strokeDasharray="7 4" />
          {repeat(4, (i) => (
            <ellipse
              key={i}
              cx="1050"
              cy="92"
              rx={25 + i * 18}
              ry={25 + i * 7}
              transform={'rotate(' + -i * 22 + ' 1050 92)'}
            />
          ))}
          <path d="M1041 92l9-9 9 9-9 9Z" fill="currentColor" />
        </>
      );
    case 'black-sepulcher':
      return (
        <>
          {repeat(9, (i) => (
            <path key={i} className="w-strike" pathLength="1" d={'M' + (270 + i * 100) + ' 295v67l-9-13m9 13 9-13'} />
          ))}
          <path d="M233 369H1111M243 375H1101M197 365Q558 187 1138 365" strokeWidth="2" />
        </>
      );
  }
}

export function CoreSection({ vault: [x, y, r] }: { vault: [number, number, number] }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + r / 50 + ')'} className="w-lock">
      <path className="w-sanctum" d="M-90-19-57-45H57L90-19V19L57 45H-57L-90 19Z" />
      <path className="w-hatch" d="M-78-17-52-37H52L78-17V17L52 37H-52L-78 17Z" />
      {[-1, 1].map((dir) => (
        <path
          key={dir}
          transform={'scale(' + dir + ' 1)'}
          className="w-gilt"
          d="M48-29H56L73-13V13L56 29H48M49-15H58L68-5V5L58 15H49M52 0H84"
        />
      ))}
      <circle r={50} className="w-sanctum" strokeWidth="2" />
      <circle r={46} className="w-gilt" strokeWidth="4" strokeDasharray="2 3" />
      <circle r={41} className="w-metal" />
      <circle r={36} className="w-sanctum" strokeWidth="2" />
      {repeat(12, (i) => (
        <path key={i} className="w-gilt" transform={'rotate(' + i * 30 + ')'} d="M-7-38-6-31-2-22H2L6-31 7-38Z" />
      ))}
      <circle r={23} className="w-gilt" />
      <path className="w-sanctum" d="M-9-12-5-18H5L9-12 6 17H-6ZM0-10V11" />
      <circle r="4" fill="var(--church-ivory)" stroke="none" />
    </g>
  );
}

export const Vessel = memo(function Vessel({
  id,
  selected,
  linked,
}: {
  id: VesselId;
  selected?: number;
  linked?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const { shell, armor, upper, inner, rite, systems, vault } = useMemo(() => profiles[id](false), [id]);
  const sub = id === 'black-sepulcher';
  const ship = fleet[id];
  const station = selected === undefined ? undefined : ship.stations[selected];
  const paint = Object.fromEntries(
    ['steel', 'plate', 'hatch', 'rivets'].map((key) => ['--w-' + key + '-paint', 'url(#' + uid + key + ')']),
  );
  // The live stage has one set of addressable layers. Small register drawings use no IDs.
  return (
    <svg
      className="w-blueprint"
      style={paint as CSSProperties}
      viewBox="0 0 1200 400"
      role="img"
      aria-labelledby={uid + 'title'}
      aria-describedby={uid + 'desc'}
    >
      <title id={uid + 'title'}>
        {ship.name} · {ship.type}
      </title>
      <desc id={uid + 'desc'}>{ship.role}</desc>
      <Engraving uid={uid} />
      <defs>
        <clipPath id={uid + 'body'}>
          <path d={shell} />
        </clipPath>
      </defs>
      {sub && <Soundings />}
      <g id="layer-sine-hull">
        {upper}
        <path d={shell} className="w-metal" />
        <g clipPath={'url(#' + uid + 'body)'}>
          <path d={shell} fill={'url(#' + uid + 'rivets)'} stroke="none" />
          <g className="w-outer">{armor}</g>
          <g className="w-inside">
            <path className="w-dark" d={shell} />
            <path
              className="w-fine"
              d="M104 263H1095M115 267H1091M123 300H1098M133 308H1093M154 318H1094M197 329H1089M196 342H1081"
            />
            {repeat(26, (i) => (
              <path
                key={i}
                transform={'translate(' + (146 + i * 36) + ' 0)'}
                className="w-fine"
                d="M0 219V352H4V219M8 273H32V296H8Z"
              />
            ))}
            {sub && armor}
            {inner}
          </g>
        </g>
        <path className="w-keel" d={shell} pathLength="1" />
      </g>
      <g id="layer-victorian-rite">{rite}</g>
      <g id="layer-weapons-systems">{systems}</g>
      {vault && (
        <g id="layer-black-core">
          {linked &&
            ship.stations.map(([x, y, name]) => {
              const [cx, cy] = vault;
              if (name === 'Black Core') return null;
              return (
                <g key={name} className="w-linked-station">
                  <path d={`M${cx} ${cy} H${(cx + x) / 2} L${x} ${y}`} pathLength="1" />
                  <circle cx={x} cy={y} r="11" />
                  <circle cx={x} cy={y} r="4" fill="currentColor" />
                </g>
              );
            })}
          <CoreSection vault={vault} />
        </g>
      )}
      {vault && (
        <g id="layer-domain-fx">
          <path d={shell} className="w-gilt" strokeWidth="2" />
          <Domain id={id} />
        </g>
      )}
      <g id="layer-telemetry" className="w-fine">
        {!sub && <path d="M20 302H1180" strokeDasharray="14 4 2 4" opacity=".5" />}
        <path d="M38 383H1162M38 372V389M1162 372V389M600 376V390" />
        <path className="w-scale" d="M40 383H1160" strokeDasharray="1 15" strokeWidth={6} />
        {station && (
          <g className="w-target" transform={'translate(' + station[0] + ' ' + station[1] + ')'}>
            <path d={station[1] < 165 ? 'M16 18 46 48H98' : 'M16-18 46-48H98'} />
            <circle cx="98" cy={station[1] < 165 ? 48 : -48} r="3" fill="currentColor" />
            <circle r={24} strokeDasharray="26 11.7" />
            <circle r={15} />
            <path d="M-6 0 0-6 6 0 0 6Z" fill="currentColor" />
          </g>
        )}
      </g>
    </svg>
  );
});
