import { useLayoutEffect, useRef, useState } from 'react';
import { ArchiveUtilities, SkipLink, useLocale } from '../site';
import { SiNEPrincipalLogo } from '../chrome/SiNEPrincipalLogo';
import { usePublishFrameState } from '../chrome/frameState';
import { PublicationImage } from '../images/publication';
import { chapters, blackIds, fleetHref, isBlack, type FleetView, type VesselId, type BlackId } from './routes';
import { fleet, vessels } from './fleet';
import { CoreStudy } from './CoreStudy';
import { Fleet } from './Recognition';
import { Convergence } from './Doctrine';
import './atlas.css';
import './core-study.css';
import './engraving.css';

const labels = ['Fleet', 'Victorian Rite', 'Black Cores', 'Convergence'];

export default function NavalAtlas({ view }: { view: FleetView }) {
  const index = Math.max(0, (chapters as readonly FleetView[]).indexOf(view));
  const vessel = vessels.find((id) => id === view) ?? blackIds[0];
  const reading = useRef<HTMLElement>(null);
  const pt = useLocale() === 'pt-br';
  const [last, setLast] = useState<VesselId>(vessel);
  const title = index ? labels[index] : fleet[vessel].name;
  usePublishFrameState({ sideLabel: 'WVS · ' + title.toUpperCase(), folio: '§ 0' + (index + 1) + ' / 0' + chapters.length });
  useLayoutEffect(() => {
    if (!index) setLast(vessel);
    document.title = title + ' · WVS Fleet · SiNE Archives';
    const el = reading.current;
    if (!el) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (!el.querySelector('.w-register')?.contains(document.activeElement)) el.focus({ preventScroll: true });
  }, [title, index, vessel]);

  return (
    <div className="w-atlas" lang="en">
      <SkipLink />
      <header className="w-rail">
        <div className="w-brand">
          <a href="#/" aria-label="SiNE Archives">
            <SiNEPrincipalLogo decorative />
          </a>
          <a href="#archive-index" className="pearl-interaction pearl-text" lang={pt ? 'pt-BR' : 'en'}>
            ← {pt ? 'Grande índice' : 'Grand Index'}
          </a>
        </div>
        <nav aria-label="WVS Fleet">
          {chapters.map((id, i) => (
            <a
              key={id}
              href={fleetHref(i ? id : last === blackIds[0] ? 'fleet' : last)}
              className="pearl-interaction"
              aria-current={i === index ? 'page' : undefined}
            >
              <span aria-hidden="true">0{i + 1}</span>
              <span className="pearl-text">{labels[i]}</span>
            </a>
          ))}
        </nav>
        <ArchiveUtilities />
      </header>
      <main ref={reading} id="reading" tabIndex={-1} aria-label={title}>
        {index === 0 ? (
          <Fleet vessel={vessel} />
        ) : (
          <div className="w-chapter" key={index}>
            <small>Cliffhaven · WVS Fleet &nbsp; / &nbsp; IY 1568</small>
            {view !== 'black-cores' && <h1>{index === 3 ? 'Combined Naval Convergence' : labels[index]}</h1>}
            {view === 'victorian-rite' && <Rite />}
            {view === 'black-cores' && <Cores initial={isBlack(last) ? last : blackIds[0]} />}
            {view === 'convergence' && <Convergence />}
            <footer>
              <a href={fleetHref(last)} className="pearl-interaction pearl-text">
                ← {fleet[last].name}
              </a>
              <a href={fleetHref(chapters[(index + 1) % chapters.length])} className="pearl-interaction pearl-text">
                {labels[(index + 1) % labels.length]} ↗
              </a>
            </footer>
          </div>
        )}
      </main>
    </div>
  );
}

function Rite() {
  return (
    <>
      <div className="w-rite-intro">
        <div>
          <small>The Victorian Formation</small>
          <h2>The watch at Cliffhaven</h2>
          <p>
            The Church keeps its northern watch from Cliffhaven. Under an autonomous charter, the Victorian Rite commands
            the sixty ships of the Northern Compact across the Darkmargin.
          </p>
          <p>
            Each hull bears the prefix WVS, <em>Wonderwall Victorian Ship</em>, in honor of Primus Victoria D’arc. For
            twenty-seven years she governed the Church. She founded the charter before giving her life to forge a
            Covenant with the Seraphim of the Crown through the relic <em>Song of the Waves</em>.
          </p>
        </div>
        <PublicationImage
          asset="church-emblem"
          sizes="280px"
          alt="Church of the Unnamed Sovereign · Tenfold Firmament"
        />
      </div>
      <section className="w-copy">
        <small>Cliffhaven Consolidation Articles · IY 1542</small>
        <h2>One crew, two responsibilities</h2>
        <div className="w-compact-bar">
          <span>~60% · Victorian Rite</span>
          <span>~40% · SiNE</span>
        </div>
        <p>
          Most sailors, gunners, navigators and hands on watch are un-fused. Diviners serve in selected posts alongside
          liturgical operators, Ecclesiastic Surgeons and Confessor Priests. The Rite excludes coerced Vestiges from
          service.
        </p>
        <p>
          SiNE owns and builds the hulls. Its engineers and technicians sustain the machinery and set engineering safety
          limits. The share of personnel varies with each mission.
        </p>
        <ol className="w-ledger">
          <li>
            <b>Vicar of Victoria</b>
            <span>
              An un-fused human by permanent law. The Vicar answers to the Grand Vicar of Obsidian and commands the
              northern formation.
            </span>
          </li>
          <li>
            <b>Fifty-six hulls</b>
            <span>Fleet and Squadron Commodores direct WVS Captains and their officers.</span>
          </li>
          <li>
            <b>The Four Black</b>
            <span>
              Each Lord-Captain holds at least Cardinal Star Glory. The ships deploy independently of every fleet and
              squadron. The battle line yields sea room on their arrival.
            </span>
          </li>
        </ol>
        <h2>Bearing and recovery</h2>
        <p>
          Holding the aperture open accelerates the erosion of a Lord-Captain’s identity. Ecclesiastic Surgeons and
          Confessor Priests follow each Diviner’s condition. The Vicar orders rotations in consultation with the
          Surgeons. Crews return to Cliffhaven for recovery.
        </p>
      </section>
      <div className="w-affiliations">
        <div>
          <PublicationImage asset="house-wonderwall-quill" alt="House Wonderwall Quill" sizes="110px" />
          <h2>House Wonderwall</h2>
          <p>
            The Church and the Wonderwall Company developed the Black ships together. SiNE maintains their yards and
            sustainment chain. Evanote (S-LG) handles physical freight, energy distribution and grid transport.
          </p>
        </div>
        <div>
          <PublicationImage asset="hourglass-emblem-monochrome" alt="HourGlass" sizes="256px" />
          <h2>HourGlass · S-IF</h2>
          <p>
            Threshold Command serves on land and Corridor Command in the air. HourGlass supplies weapons, embedded
            specialists and Redactors. It owns no ships and holds no naval command.
          </p>
        </div>
      </div>
      <div className="w-copy">
        <h2>Glass custody</h2>
        <p>
          Clepsydra remains outside both fleets’ command chains. It governs Thread and Lens access, witnesses SaintGlass
          verification and decides whether a Needlefall can proceed.
        </p>
      </div>
    </>
  );
}

function Cores({ initial }: { initial: BlackId }) {
  const [ship, setShip] = useState(initial);
  return (
    <>
      <div className="w-study-heading">
        <h1>Black Cores</h1>
        <div className="w-row w-tabs sine-toggles">
          {blackIds.map((id) => (
            <button type="button" aria-pressed={id === ship} key={id} onClick={() => setShip(id)}>
              {fleet[id].name}
            </button>
          ))}
        </div>
      </div>
      <CoreStudy ship={ship} key={ship} />
    </>
  );
}
