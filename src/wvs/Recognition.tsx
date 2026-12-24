import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { SiNECalibratedRule } from '../chrome/markers';
import { useMotionPreference } from '../motion/system';
import { activeCount, fleet, standardCount, vessels } from './fleet';
import { blackIds, classIds, isBlack, fleetHref, type VesselId } from './routes';
import { Silhouette, Vessel } from './drawings/Vessel';
import { CoreSwitch, useSaintGlass, Verification } from './SaintGlass';
import { Antiphon, Concordance } from './Signature';

type Mode = 'Profile' | 'Section' | 'Systems' | 'Compare';
type Authority = 'Together' | 'Victorian Rite' | 'SiNE';
const modes: Mode[] = ['Profile', 'Section', 'Systems', 'Compare'];
const compact = {
  Together:
    'The Victorian Rite commands every WVS ship. SiNE owns the hulls. The proportions describe the crew aboard each vessel.',
  'Victorian Rite':
    'Sailors, navigators, gunners and liturgical crews carry out the Vicar’s orders. Consecrated architecture and Black Core custody belong to the Rite.',
  SiNE: 'SiNE builds and sustains the hull, propulsion, hardware and conventional weapons. Engineers hold responsibility for technical safety.',
};

export function Fleet({ vessel }: { vessel: VesselId }) {
  return (
    <>
      <Examination id={vessel} key={vessel} />
      <nav className="w-register" aria-label="Vessel recognition">
        {[blackIds, classIds].map((group, tier) => (
          <div key={group[0]}>
            <div className="w-tier">
              <small>{tier ? 'Compact classes' : 'The Black Line'}</small>
              <SiNECalibratedRule />
              <span>{tier ? standardCount : '04'} hulls</span>
            </div>
            <div className="w-list">
              {group.map((id) => (
                <a
                  key={id}
                  className="pearl-interaction"
                  href={fleetHref(id)}
                  aria-current={id === vessel ? 'page' : undefined}
                  aria-label={tier ? fleet[id].name + ' class, ' + fleet[id].count + ' hulls' : 'WVS ' + fleet[id].name}
                >
                  <Silhouette id={id} />
                  <span className="pearl-text">{fleet[id].name.replace('Black ', '')}</span>
                  {tier === 1 && <small>×{fleet[id].count}</small>}
                </a>
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="w-foot">
        <span>Wonderwall Victorian Ship &nbsp; · &nbsp; {activeCount} active hulls</span>
        <a href={fleetHref('victorian-rite')}>The Victorian Rite ↗</a>
      </div>
    </>
  );
}

function Examination({ id }: { id: VesselId }) {
  const ship = fleet[id];
  const black = isBlack(id);
  const sub = id === 'black-sepulcher';
  const seal = useSaintGlass();
  const [mode, setMode] = useState<Mode>('Profile');
  const [authority, setAuthority] = useState<Authority>();
  const [station, setStation] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<[number, number]>([0, 0]);
  const drag = useRef<{ x: number; y: number; baseX: number; baseY: number } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const instrument = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const dossier = useRef<HTMLDialogElement>(null);
  const target = useRef<HTMLDivElement>(null);
  const reduced = useMotionPreference();
  const current = ship.stations[station];
  const systems = mode === 'Systems';
  const compare = mode === 'Compare';
  const partner = authority === 'SiNE' ? 'engineering' : authority === 'Victorian Rite' ? 'rite' : 'all';
  const magnification = systems ? Math.max(zoom, 1.38) : zoom;
  const [cx, cy] = systems ? current : [600, 200];
  const limit = (magnification - 1) * 50;
  const bound = (offset: number) => Math.min(limit, Math.max(-limit, offset));
  const x = bound((50 - cx / 12) * (magnification - 1) + pan[0]);
  const y = bound((50 - cy / 4) * (magnification - 1) + pan[1]);
  const camera = {
    '--w-zoom': magnification,
    '--w-x': x + '%',
    '--w-y': y + '%',
  } as CSSProperties;

  function point(e: PointerEvent<HTMLDivElement>) {
    if (magnification === 1 || e.button !== 0 || seal.verifying || !e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.dataset.dragging = 'true';
    drag.current = { x: e.clientX, y: e.clientY, baseX: pan[0], baseY: pan[1] };
  }
  function panBy(dx: number, dy: number) {
    const px = (50 - cx / 12) * (magnification - 1);
    const py = (50 - cy / 4) * (magnification - 1);
    setPan([bound(px + dx) - px, bound(py + dy) - py]);
  }
  function track(e: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    const camera = stage.current;
    if (start && camera) {
      panBy(
        start.baseX + ((e.clientX - start.x) * 100) / camera.offsetWidth,
        start.baseY + ((e.clientY - start.y) * 100) / camera.offsetHeight,
      );
    }
    if (!target.current || reduced || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    target.current.style.transform =
      'translate3d(' + (e.clientX - rect.left) + 'px,' + (e.clientY - rect.top) + 'px,0)';
  }
  function changeMode(next: Mode) {
    setPan([0, 0]);
    setMode(next);
    setZoom(1);
    setAuthority(undefined);
  }
  function examine() {
    changeMode('Systems');
    requestAnimationFrame(() => {
      const panel = instrument.current;
      if (!panel) return;
      panel.querySelector('button')?.focus({ preventScroll: true });
      panel.scrollIntoView({ block: 'nearest', behavior: reduced ? 'instant' : 'smooth' });
    });
  }
  useEffect(() => {
    if (!seal.verifying) return;
    if (seal.step === 1) board.current?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'instant' : 'smooth' });
    function cancel(e: KeyboardEvent) {
      if (e.key === 'Escape' && !dossier.current?.open) seal.toggle();
    }
    window.addEventListener('keydown', cancel);
    return () => window.removeEventListener('keydown', cancel);
  }, [seal, reduced]);

  return (
    <section className="w-exam" data-vessel={id} data-mode={mode} data-authority={partner} data-open={seal.open}>
      <div className="w-identity">
        <div>
          <small>
            WVS Fleet &nbsp; / &nbsp; Cliffhaven &nbsp; · &nbsp; IY 1568
            <span className="w-total"> &nbsp; / &nbsp; {activeCount} active hulls</span>
          </small>
          <h1>
            {compare ? (
              'Fleet comparison'
            ) : (
              <>
                {black ? <em>WVS </em> : null}
                {ship.name}
                {black ? null : <em> class</em>}
              </>
            )}
          </h1>
        </div>
        <div className="w-designation">
          <span>{compare ? 'Three capital battleships · One heavy submarine' : ship.type}</span>
          <small>{compare ? 'Four Black · Eight classes' : (ship.domain ?? ship.count + ' active hulls')}</small>
        </div>
        <button type="button" className="w-dossier-link" onClick={() => dossier.current?.showModal()}>
          Dossier ↗
        </button>
      </div>
      <Dossier id={id} dialog={dossier} />
      {compare ? (
        <Comparison onReturn={() => changeMode('Profile')} />
      ) : (
        <div
          ref={board}
          className="w-board sine-brackets"
          onPointerMove={track}
          data-sub={sub}
          data-verifying={seal.verifying}
        >
          <div
            className="w-plot"
            style={camera}
            onPointerDown={point}
            onLostPointerCapture={(e) => {
              drag.current = null;
              delete e.currentTarget.dataset.dragging;
            }}
          >
            <div className="w-camera" ref={stage}>
              <Vessel id={id} selected={systems ? station : undefined} />
            </div>
          </div>
          {id === 'black-basilica' && !reduced && !compare && (
            <div className="w-parting" aria-hidden="true">
              <Silhouette id="cloister" />
              <Silhouette id="procession" />
            </div>
          )}
          <div className="w-reticle" ref={target} aria-hidden="true" />
          <div className="w-datum" inert={seal.verifying}>
            <small>
              {String(vessels.indexOf(id) + 1).padStart(2, '0')} / 12 &nbsp; · &nbsp; {sub ? 'Under ice' : 'Starboard'}{' '}
              <span> / {mode}</span>
            </small>
            <div className="w-lens">
              {magnification > 1 && (
                <button
                  type="button"
                  className="w-pan"
                  aria-label="Pan vessel with arrow keys"
                  title="Drag to pan · Arrow keys"
                  onKeyDown={(e) => {
                    const offsets: Record<string, [number, number]> = {
                      ArrowLeft: [10, 0],
                      ArrowRight: [-10, 0],
                      ArrowUp: [0, 10],
                      ArrowDown: [0, -10],
                    };
                    const offset = offsets[e.key];
                    if (offset) {
                      e.preventDefault();
                      panBy(pan[0] + offset[0], pan[1] + offset[1]);
                    }
                  }}
                  onClick={() => setPan([0, 0])}
                >
                  ↔
                </button>
              )}
              <button
                type="button"
                aria-label="Zoom out"
                disabled={zoom === 1}
                onClick={() => {
                  setPan([0, 0]);
                  setZoom(zoom - 0.5);
                }}
              >
                −
              </button>
              <button
                type="button"
                aria-label="Reset magnification"
                onClick={() => {
                  setPan([0, 0]);
                  setZoom(1);
                }}
              >
                {magnification.toFixed(2)}×
              </button>
              <button type="button" aria-label="Zoom in" disabled={zoom === 3} onClick={() => setZoom(zoom + 0.5)}>
                +
              </button>
            </div>
          </div>
          {systems && (
            <div className="w-pin">
              <small>
                0{station + 1} &nbsp; {current[2]}
              </small>
            </div>
          )}
          {black && seal.verifying && <Verification seal={seal} ship={id} />}
        </div>
      )}
      <div className="w-controls">
        <fieldset className="w-views sine-toggles" aria-label="Recognition view">
          {modes.map((item) => (
            <button
              type="button"
              key={item}
              aria-pressed={mode === item}
              disabled={seal.verifying}
              onClick={() => changeMode(item)}
            >
              {item}
            </button>
          ))}
        </fieldset>
        {!compare && (
          <div className="w-switches sine-toggles">
            <button
              type="button"
              className="w-authority"
              aria-pressed={!!authority}
              disabled={seal.verifying}
              onClick={() => setAuthority(authority ? undefined : 'Victorian Rite')}
            >
              <span aria-hidden="true">◩</span> 60/40 Authority
            </button>
            {black && <CoreSwitch seal={seal} />}
          </div>
        )}
      </div>
      {!compare && (
        <>
          {authority && (
            <div className="w-authorities">
              <div className="w-row sine-toggles">
                {(['Victorian Rite', 'SiNE', 'Together'] as const).map((choice, i) => (
                  <button
                    type="button"
                    key={choice}
                    aria-pressed={authority === choice}
                    onClick={() => setAuthority(choice)}
                  >
                    {['~60% · ', '~40% · ', ''][i]}
                    {choice}
                  </button>
                ))}
              </div>
              <p>{compact[authority]}</p>
              <p>
                Clepsydra holds independent Glass custody. Evanote (S-LG) carries freight, energy and grid traffic.
                HourGlass (S-IF) supplies weapons and embedded Redactors through land and air commands. It owns no hulls
                and holds no naval command. <a href={fleetHref('victorian-rite')}>Read the charter ↗</a>
              </p>
            </div>
          )}
          {systems && (
            <div className="w-stations" ref={instrument}>
              <div className="w-row w-tabs sine-toggles">
                {ship.stations.map(([, , label], i) => (
                  <button
                    type="button"
                    aria-pressed={station === i}
                    key={label}
                    onClick={() => {
                      setStation(i);
                      setPan([0, 0]);
                    }}
                  >
                    0{i + 1} · {label}
                  </button>
                ))}
              </div>
              <p>{current[3]}</p>
              {id === 'black-choir' && <Antiphon />}
              {id === 'black-reliquary' && <Concordance open={seal.open} />}
            </div>
          )}
          {!systems && !authority && (
            <div className="w-summary">
              <span>
                {seal.open
                  ? ship.manifestation
                  : mode === 'Section' && black
                    ? 'The Black Core houses a preserved Black Relic, its sarcophagus and the ship interface. Conventional generation supplies power. Opening makes the ship a Divine Vessel. The saint remains dead.'
                    : ship.role}
              </span>
              <button type="button" onClick={examine} disabled={seal.verifying}>
                {id === 'black-choir' ? 'Antiphon' : id === 'black-reliquary' ? 'Concordance' : 'Examine systems'} ↗
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function Dossier({ id, dialog }: { id: VesselId; dialog: React.RefObject<HTMLDialogElement | null> }) {
  const ship = fleet[id];
  const black = isBlack(id);
  return (
    <dialog ref={dialog} className="w-dossier" aria-labelledby="w-dossier-title" closedby="any">
      <article>
        <button type="button" className="w-dismiss" onClick={() => dialog.current?.close()}>
          Close ×
        </button>
        <small>Cliffhaven · IY 1568</small>
        <h2 id="w-dossier-title">{black ? 'WVS ' + ship.name : ship.name + ' class'}</h2>
        <p>{ship.role}</p>
        <dl>
          <dt>Classification</dt>
          <dd>{ship.type}</dd>
          <dt>Active hulls</dt>
          <dd>{ship.count}</dd>
          <dt>Command</dt>
          <dd>
            {black
              ? 'Vicar of Victoria · Independent Lord-Captain, Cardinal Star Glory or higher'
              : 'Vicar of Victoria · Fleet & Squadron Commodores · WVS Captains'}
          </dd>
          <dt>Complement</dt>
          <dd>~60% Victorian Rite · ~40% SiNE</dd>
          <dt>Hull title</dt>
          <dd>SiNE</dd>
          {black && (
            <>
              <dt>Domain</dt>
              <dd>{ship.domain}</dd>
              <dt>Black Core</dt>
              <dd>Relic, sarcophagus and ship interface. Power generation remains separate.</dd>
              <dt>Broken Seal Protocol</dt>
              <dd>Never invoked</dd>
            </>
          )}
        </dl>
        {ship.stations.map(([, , label, detail]) => (
          <div key={label}>
            <small>{label}</small>
            <p>{detail}</p>
          </div>
        ))}
        {ship.register && (
          <>
            <small>Active register</small>
            {ship.register.map((name) => (
              <p key={name}>WVS {name}</p>
            ))}
          </>
        )}
        <a href={fleetHref(black ? 'black-cores' : 'victorian-rite')}>
          {black ? 'Black Core custody' : 'Victorian Rite'} ↗
        </a>
      </article>
    </dialog>
  );
}

function Comparison({ onReturn }: { onReturn: () => void }) {
  return (
    <div className="w-comparison">
      {[blackIds, classIds].map((group) => (
        <div key={group[0]}>
          {group.map((id) => (
            <a
              key={id}
              href={fleetHref(id)}
              onClick={(e) => {
                if (e.currentTarget.hash === location.hash) onReturn();
              }}
            >
              <span>{fleet[id].name}</span>
              <span style={{ width: fleet[id].span * 100 + '%' }}>
                <Silhouette id={id} />
              </span>
              <small>×{fleet[id].count}</small>
            </a>
          ))}
        </div>
      ))}
      <small>Recognition silhouettes · Relative proportions</small>
    </div>
  );
}
