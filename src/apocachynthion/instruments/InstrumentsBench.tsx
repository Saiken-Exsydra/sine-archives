import { useId, useState, type ReactNode } from 'react';
import { useLocale } from '../../site';
import { navigateTabs } from '../referenceTabs';
import { PublicationImage } from '../../images/publication';
import {
  instruments,
  type AnchorLensId,
  type FormFactorId,
  type InstrumentLayerId,
  type ScriptModeId,
} from './instruments-data';
import { PointWireframe } from './PointWireframe';
import { ScriptComparisonSvg } from './ScriptComparisonSvg';
import './instruments.css';

function ChairLensGlyph({ motif }: { motif: 'ferrous' | 'ignition' | 'refraction' }) {
  const uid = useId();
  return (
    <svg viewBox="0 0 96 84" className="ins-chair-svg" data-motif={motif} aria-hidden="true">
      <defs>
        <pattern id={`${uid}-chair-hatch`} width="5" height="5" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="5" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.35" />
        </pattern>
      </defs>
      {/* Shared Broad Script Articulated Chair geometry */}
      <polyline points="24,14 28,44 68,44 74,72" className="ins-chair-frame" />
      <polyline points="28,44 22,72" className="ins-chair-frame" />
      <line x1="25" y1="24" x2="54" y2="24" className="ins-chair-slat" />
      <line x1="27" y1="34" x2="56" y2="34" className="ins-chair-slat" />
      <line x1="25" y1="58" x2="71" y2="58" className="ins-chair-brace" />

      {/* Anchor-specific structural expression */}
      {motif === 'ferrous' && (
        <g className="ins-chair-ferrous">
          {/* Riveted cross-tension wires and lock pins */}
          <line x1="28" y1="44" x2="71" y2="58" className="ins-chair-accent" />
          <line x1="68" y1="44" x2="25" y2="58" className="ins-chair-accent" />
          <circle cx="28" cy="44" r="2.8" className="ins-chair-joint" />
          <circle cx="68" cy="44" r="2.8" className="ins-chair-joint" />
          <circle cx="24" cy="14" r="2.2" className="ins-chair-joint" />
        </g>
      )}

      {motif === 'ignition' && (
        <g className="ins-chair-ignition">
          {/* Tempered ceramic slats + faint thermal convection lines */}
          <rect x="26" y="19" width="28" height="19" fill={`url(#${uid}-chair-hatch)`} className="ins-chair-plate" />
          <path d="M 38 11 C 36 7, 42 6, 40 2" className="ins-chair-heat" />
          <path d="M 52 13 C 50 9, 56 8, 54 4" className="ins-chair-heat" />
          <path d="M 62 38 C 60 34, 66 33, 64 29" className="ins-chair-heat" />
        </g>
      )}

      {motif === 'refraction' && (
        <g className="ins-chair-refraction">
          {/* Faceted clear prism planes + light dispersion rays */}
          <polygon points="28,44 68,44 60,36 22,36" className="ins-chair-prism" />
          <line x1="64" y1="40" x2="88" y2="28" className="ins-chair-ray" />
          <line x1="64" y1="40" x2="90" y2="40" className="ins-chair-ray ins-chair-ray--lilac" />
          <line x1="64" y1="40" x2="88" y2="52" className="ins-chair-ray" />
        </g>
      )}
    </svg>
  );
}

export function InstrumentsBench({
  title,
  backLink,
}: {
  title: string;
  backLink: ReactNode;
}) {
  const locale = useLocale();
  const pt = locale === 'pt-br';
  const { instrumentLayers, formFactors, anchorLenses, commonQuireItems, registerTelemetry } = instruments[locale];
  const [activeLayer, setActiveLayer] = useState<InstrumentLayerId>('casing');
  const [formFactor, setFormFactor] = useState<FormFactorId>('pin');
  const [exploded, setExploded] = useState(false);
  const [leafEjected, setLeafEjected] = useState(false);
  const [purityAlertOpen, setPurityAlertOpen] = useState(false);
  const [scriptMode, setScriptMode] = useState<ScriptModeId>('broad');
  const [gateOpen, setGateOpen] = useState(true);
  const [selectedQuireId, setSelectedQuireId] = useState<string>('articulated-chair');
  const [anchorLens, setAnchorLens] = useState<AnchorLensId>('ferrous-tension');

  const currentLayer = instrumentLayers.find((l) => l.id === activeLayer) ?? instrumentLayers[0];
  const currentForm = formFactors.find((f) => f.id === formFactor) ?? formFactors[0];
  const currentQuire = commonQuireItems.find((item) => item.id === selectedQuireId) ?? commonQuireItems[0];
  const currentLens = anchorLenses.find((lens) => lens.id === anchorLens) ?? anchorLenses[0];

  function handleSelectLayer(layer: InstrumentLayerId) {
    setActiveLayer(layer);
    setLeafEjected(layer === 'leaf');
  }

  return (
    <section className="redactory-wing-room ins-room" aria-labelledby="academy-instruments-title">
      <div className="ins-inner">
        <div className="redactory-wing-top">
          <p className="redactory-file-strip mark-meta">{pt ? 'SINE-RED-INS · INSTRUMENTO' : 'SINE-RED-INS · APPARATUS'}</p>
          {backLink}
        </div>
        <header className="ins-header">
          <h1 id="academy-instruments-title" className="redactory-wing-title" tabIndex={-1} data-academy-heading>
            {title}
          </h1>
          <p className="ins-lead">
            {pt
              ? 'O Point é o instrumento do Redactor. O cristal ajuda a manter a rota estável durante o Dive. Selecione uma peça pra ver como o Point lê um Script e registra o trabalho.'
              : 'The Point is a Redactor’s instrument. Its crystal helps them hold a route steady during a Dive. Select a part to see how the Point reads a Script and records the work.'}
          </p>
        </header>

        <div className="ins-layer-strip sine-toggles" role="tablist" onKeyDown={navigateTabs} aria-label={pt ? 'Partes do Point' : 'Parts of the Point'}>
          {instrumentLayers.map((layer) => {
            const selected = layer.id === activeLayer;
            return (
              <button
                key={layer.id}
                type="button"
                role="tab"
                tabIndex={selected ? 0 : -1}
                id={`ins-tab-${layer.id}`}
                aria-selected={selected}
                aria-controls="ins-readout-panel"
                className="ins-layer-tab pearl-interaction"
                data-selected={selected}
                data-layer={layer.id}
                onClick={() => handleSelectLayer(layer.id)}
              >
                <span className="ins-layer-code">{layer.code}</span>
                <span className="ins-layer-name pearl-text">{layer.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Main 2-Column Frameless Diagnostic Bench */}
        <div className="ins-bench-grid">
          {/* Left / Center Stage: Interactive Pin Wireframe + Bottom Hairline Global Controls */}
          <div className="ins-stage-column">
            <PointWireframe
              activeLayer={activeLayer}
              onSelectLayer={handleSelectLayer}
              formFactor={formFactor}
              exploded={exploded}
              leafEjected={leafEjected}
              purityAlertOpen={purityAlertOpen && activeLayer === 'core'}
              openingGateActive={activeLayer === 'leaf' && scriptMode === 'prescriptive' && gateOpen}
            />

            {/* Global Controls — Bottom Hairline Bar */}
            <div className="ins-global-bar" aria-label={pt ? 'Formato e montagem do Point' : 'Point form factor and assembly view controls'}>
              <div className="ins-control-group">
                <span className="ins-control-label">{pt ? 'CARCAÇA' : 'CASING'}</span>
                <div className="ins-segmented sine-toggles" role="group" aria-label={pt ? 'Carcaça do Point' : 'Point casing'}>
                  {formFactors.map((ff) => {
                    const selected = formFactor === ff.id;
                    return (
                      <button
                        key={ff.id}
                        type="button"
                        className="ins-seg-btn"
                        aria-pressed={selected}
                        data-selected={selected}
                        onClick={() => setFormFactor(ff.id)}
                      >
                        {ff.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="ins-control-group ins-control-group--explode">
                <span className="ins-control-label">{pt ? 'MONTAGEM' : 'ASSEMBLY'}</span>
                <button
                  type="button"
                  className="ins-explode-btn sine-toggle"
                  aria-pressed={exploded}
                  data-active={exploded}
                  onClick={() => setExploded((prev) => !prev)}
                >
                  <span className="ins-explode-indicator" aria-hidden="true" />
                  <span>{exploded ? (pt ? 'REMONTAR' : 'REASSEMBLE') : (pt ? 'DESMONTAR' : 'EXPLODED VIEW')}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Borderless Hairline Diagnostic Readout Panel */}
          <div
            id="ins-readout-panel"
            key={activeLayer}
            tabIndex={0}
            role="tabpanel"
            aria-labelledby={`ins-tab-${activeLayer}`}
            className="ins-readout-column"
          >
            <div className="ins-readout-head">
              <div className="ins-readout-kicker">
                <span className="ins-readout-num">{pt ? 'CAMADA' : 'LAYER'} {currentLayer.code}</span>
                <span className="ins-readout-tag">{currentLayer.tag}</span>
              </div>
              <h2 className="ins-readout-title">{currentLayer.title}</h2>
            </div>

            {/* ================================================================
                LAYER 1: CASING & FORM FACTOR
               ================================================================ */}
            {activeLayer === 'casing' && (
              <div className="ins-layer-body">
                <p className="ins-prose">
                  {pt
                    ? 'A Academia paga o primeiro Point de cada aluno. O Redactor pode levar o instrumento consigo, usar como joia ou fazer um implante.'
                    : 'The Academy pays for each student’s first Point. A Redactor can carry it, wear it as jewelry or have it implanted.'}
                </p>
                <div className="ins-spec-block" aria-live="polite">
                  <div className="ins-spec-block-head">
                    <span className="ins-micro-label">{pt ? 'EM EXIBIÇÃO' : 'ON DISPLAY'}</span>
                    <span className="ins-aqua-tag">{currentForm.shortLabel}</span>
                  </div>
                  <p className="ins-spec-summary">{currentForm.summary}</p>
                </div>
                <div className="ins-footnote-rule">
                  {pt
                    ? <><span>TESTE //</span> Troque a carcaça e observe o cristal no centro. Selecione <strong>Desmontar</strong> pra separar as peças.</>
                    : <><span>STUDY //</span> Switch casings and watch the crystal at the center. Select <strong>Exploded view</strong> to separate the parts.</>}
                </div>
              </div>
            )}

            {/* ================================================================
                LAYER 2: BRIGHTCRYSTAL ROUTING LATTICE (CORE)
               ================================================================ */}
            {activeLayer === 'core' && (
              <div className="ins-layer-body">
                <blockquote className="ins-axiom">
                  {pt
                    ? '“O Point ajuda a mão. Ele não escreve sozinho.”'
                    : '“The Point assists the hand. It does not write by itself.”'}
                </blockquote>

                <p className="ins-prose">
                  {pt
                    ? <>O <strong>BrightCrystal</strong> no centro ajuda o Redactor a manter a rota estável. Ao encaixar uma Folha, você ganha acesso ao Script dela durante o Dive.</>
                    : <>The <strong>BrightCrystal</strong> at the center helps the Redactor hold a route steady. Insert a Leaf and the core makes its Script available during the Dive.</>}
                </p>
                <p className="ins-prose">
                  {pt
                    ? 'Dá pra entrar no Dive sem um Point. Com ou sem ele, o Redactor precisa achar o caminho de volta. Até com um instrumento perfeito pode ocorrer Sinking, uma descida além do ponto previsto.'
                    : 'A Redactor can still Dive without a Point. With or without one, they must find their own way back. Even a perfect instrument cannot prevent Sinking.'}
                </p>

                {/* Alert Crimson Purity Ceiling Flag */}
                <div className="ins-purity-block" data-open={purityAlertOpen}>
                  <button
                    type="button"
                    className="ins-purity-flag"
                    aria-expanded={purityAlertOpen}
                    onClick={() => setPurityAlertOpen((prev) => !prev)}
                  >
                    <span className="ins-purity-flag-left">
                      <span className="ins-crimson-dot" aria-hidden="true" />
                      <span>{pt ? 'PUREZA MÁXIMA DA FOLHA · 98,0%' : 'LEAF PURITY LIMIT · 98.0%'}</span>
                    </span>
                    <span className="ins-purity-toggle">
                      {purityAlertOpen ? (pt ? 'OCULTAR NOTA −' : 'HIDE FIELD NOTE −') : (pt ? 'POR QUE ESSE LIMITE? +' : 'WHY THIS LIMIT? +')}
                    </span>
                  </button>

                  {purityAlertOpen && (
                    <div className="ins-purity-drawer">
                      <p className="ins-purity-kicker">{pt ? 'ALERTA DE PUREZA // DESASTRE DO VIDRO PERFEITO, 1156' : 'ASSAY WARNING // 1156 PERFECT GLASS DISASTER'}</p>
                      <p className="ins-prose">
                        {pt
                          ? <>Em 1156, parecia fácil demais usar BrightCrystal quase puro. Sob muita pressão, até os Redactors mais experientes perdiam o controle das rotas. Hoje, o limite de pureza do BrightCrystal em uma Folha conectada ao Point é de <strong>98,0%</strong>.</>
                          : <>In 1156, almost pure BrightCrystal seemed unusually easy to use. Under heavy strain, routes slipped out of control even in experienced hands. Today the purity limit for BrightCrystal in a Leaf connected to a Point is <strong>98.0%</strong>.</>}
                      </p>
                      <p className="ins-prose ins-prose--muted">
                        {pt
                          ? 'Mesmo abaixo do limite, a Folha precisa passar por uma inspeção.'
                          : 'Even a Leaf below the limit must pass inspection.'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ================================================================
                LAYER 3: LEAF BAY, SCRIPTS & COMMON QUIRE
               ================================================================ */}
            {activeLayer === 'leaf' && (
              <div className="ins-layer-body">
                <div className="ins-leaf-action-row">
                  <span className="ins-micro-label">{pt ? 'ENCAIXE · ~1 CM' : 'LEAF BAY · ~1 CM'}</span>
                  <button
                    type="button"
                    className="ins-mini-btn sine-toggle"
                    aria-pressed={leafEjected}
                    onClick={() => setLeafEjected((prev) => !prev)}
                  >
                    {leafEjected ? (pt ? 'INSERIR FOLHA ←' : 'INSERT LEAF ←') : (pt ? 'RETIRAR FOLHA →' : 'SLIDE LEAF OUT →')}
                  </button>
                </div>

                {/* Script vs Leaf clear distinction */}
                <div className="ins-dual-matrix">
                  <div className="ins-matrix-col">
                    <span className="ins-matrix-head ins-matrix-head--aqua">SCRIPT</span>
                    <p className="ins-matrix-copy">
                      {pt
                        ? 'Uma rota já pronta que o Redactor pode seguir. O Script de uma cadeira, por exemplo, mostra como criar um assento que aguente peso.'
                        : 'A prepared route the Redactor can follow. A chair Script, for example, tells them how to make a seat that will bear weight.'}
                    </p>
                  </div>
                  <div className="ins-matrix-col">
                    <span className="ins-matrix-head ins-matrix-head--aqua">{pt ? 'FOLHA' : 'LEAF'}</span>
                    <p className="ins-matrix-copy">
                      {pt
                        ? <>Um pedacinho de <strong>BrightCrystal</strong> com o Script gravado nele. Dá pra usar a mesma Folha várias vezes.</>
                        : <>A small piece of <strong>BrightCrystal</strong> that carries the Script. The same Leaf can be used again and again.</>}
                    </p>
                  </div>
                </div>

                {/* Broad vs Prescriptive Toggle + SVG comparison */}
                <div className="ins-sub-section">
                  <div className="ins-sub-head">
                    <span className="ins-micro-label">{pt ? 'COMPARE OS SCRIPTS' : 'COMPARE SCRIPTS'}</span>
                    <div className="ins-segmented ins-segmented--compact sine-toggles" role="group" aria-label={pt ? 'Compare a flexibilidade dos Scripts' : 'Script tolerance comparison'}>
                      <button
                        type="button"
                        className="ins-seg-btn"
                        aria-pressed={scriptMode === 'broad'}
                        data-selected={scriptMode === 'broad'}
                        onClick={() => setScriptMode('broad')}
                      >
                        {pt
                          ? 'ABERTO'
                          : 'BROAD'}
                      </button>
                      <button
                        type="button"
                        className="ins-seg-btn"
                        aria-pressed={scriptMode === 'prescriptive'}
                        data-selected={scriptMode === 'prescriptive'}
                        onClick={() => setScriptMode('prescriptive')}
                      >
                        {pt
                          ? 'PRESCRITIVO'
                          : 'PRESCRIPTIVE'}
                      </button>
                    </div>
                  </div>

                  <ScriptComparisonSvg mode={scriptMode} gateOpen={gateOpen} />

                  {scriptMode === 'broad' ? (
                    <p className="ins-caption">
                      {pt
                        ? <>Um <strong>Script aberto</strong> deixa algumas escolhas por conta do Redactor. A mesma cadeira pode sair de aço nas mãos de um e de vidro nas de outro.</>
                        : <>A <strong>broad Script</strong> leaves some choices open. The same chair might be steel for one Redactor and glass for another.</>}
                    </p>
                  ) : (
                    <div className="ins-prescriptive-bar">
                      <p className="ins-caption">
                        {pt
                          ? <>Um <strong>Script prescritivo</strong> também define o material e as medidas. Como em todo Script aprovado, o Opening Gate confere se a autorização corresponde à inscrição.</>
                          : <>A <strong>prescriptive Script</strong> specifies the material and dimensions too. As with any approved Script, the Opening Gate checks whether the authorization matches the inscription.</>}
                      </p>
                      <button
                        type="button"
                        className="ins-gate-btn sine-toggle"
                        aria-pressed={gateOpen}
                        data-open={gateOpen}
                        onClick={() => setGateOpen((prev) => !prev)}
                      >
                        {gateOpen ? (pt ? 'MOSTRAR DIVERGÊNCIA' : 'SHOW MISMATCH') : (pt ? 'MOSTRAR CORRESPONDÊNCIA' : 'SHOW MATCH')}
                      </button>
                    </div>
                  )}
                </div>

                {/* 10-Slot Common Quire Hairline Tray */}
                <div className="ins-sub-section">
                  <div className="ins-sub-head">
                    <span className="ins-micro-label">{pt ? 'A COMMON QUIRE' : 'THE COMMON QUIRE'}</span>
                    <span className="ins-quire-counter">{pt ? 'FOLHA' : 'SLOT'} {currentQuire.slot} / 10</span>
                  </div>

                  <p className="ins-caption">{pt ? 'Uma Quire é um conjunto de Folhas. A Academia fornece estas dez pra tarefas do dia a dia. Escolha uma pra conhecer o Script dela.' : 'A Quire is a set of Leaves. The Academy issues these ten for everyday tasks. Choose one to explore its Script.'}</p>
                  <div className="ins-quire-tray sine-toggles" role="group" aria-label={pt ? 'Dez Folhas da Common Quire' : 'Common Quire ten-slot tray'}>
                    {commonQuireItems.map((item) => {
                      const selected = item.id === currentQuire.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className="ins-quire-slot"
                          aria-pressed={selected}
                          data-selected={selected}
                          data-has-lens={Boolean(item.hasAnchorLens)}
                          onClick={() => setSelectedQuireId(item.id)}
                        >
                          <span className="ins-quire-num">{item.slot}</span>
                          <span className="ins-quire-name">{item.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Quire Leaf Readout */}
                  <div className="ins-quire-readout">
                    <div className="ins-quire-readout-head">
                      <strong>{currentQuire.name}</strong>
                      <span className="ins-quire-tags">
                        <span>{pt ? 'SCRIPT' : currentQuire.kind.toUpperCase()}</span>
                        <span>{pt ? (currentQuire.kind === 'Broad' ? 'ABERTO' : 'PRESCRITIVO') : 'SCRIPT'}</span>
                      </span>
                    </div>
                    <p className="ins-caption">{currentQuire.brief}</p>

                    {/* Articulated Chair Anchor Lens Interactive Preview */}
                    {currentQuire.hasAnchorLens && (
                      <div className="ins-lens-box">
                        <div className="ins-sub-head">
                          <span className="ins-micro-label">{pt ? 'UMA CADEIRA · TRÊS ANCHORS' : 'ONE CHAIR · THREE ANCHORS'}</span>
                        </div>
                        <div className="ins-segmented ins-segmented--compact sine-toggles" role="group" aria-label={pt ? 'Efeito da Anchor na cadeira articulada' : 'Anchor lens for Articulated Chair'}>
                          {anchorLenses.map((lens) => {
                            const selected = lens.id === anchorLens;
                            return (
                              <button
                                key={lens.id}
                                type="button"
                                className="ins-seg-btn"
                                aria-pressed={selected}
                                data-selected={selected}
                                onClick={() => setAnchorLens(lens.id)}
                              >
                                {lens.label}
                              </button>
                            );
                          })}
                        </div>
                        <div className="ins-lens-result">
                          <div className="ins-lens-visual">
                            <ChairLensGlyph motif={currentLens.svgMotif} />
                          </div>
                          <div className="ins-lens-copy">
                            <span className="ins-lens-class">{currentLens.anchorClass}</span>
                            <p className="ins-lens-manifest">{currentLens.manifestation}</p>
                            <dl className="ins-lens-specs">
                              <div>
                                <dt>MATERIAL</dt>
                                <dd>{currentLens.material}</dd>
                              </div>
                              <div>
                                <dt>{pt ? 'COMPORTAMENTO' : 'BEHAVIOR'}</dt>
                                <dd>{currentLens.behavior}</dd>
                              </div>
                            </dl>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ================================================================
                LAYER 4: PROTECTED REGISTER (AUDIT & PROXIMITY SENSOR)
               ================================================================ */}
            {activeLayer === 'register' && (
              <div className="ins-layer-body">
                {/* Margin Insignia + Mock Telemetry Extract */}
                <div className="ins-telemetry-strip">
                  <div className="ins-telemetry-head">
                    <div className="ins-telemetry-id">
                      <span className="ins-micro-label">{pt ? 'EXEMPLO' : 'SAMPLE ENTRY'}</span>
                      <span className="ins-telemetry-sub">{pt ? 'REGISTRO PROTEGIDO' : 'PROTECTED REGISTER'}</span>
                    </div>
                    <div className="ins-margin-emblem" title={pt ? 'Insígnia da Margin' : 'Margin Branch Insignia'}>
                      <PublicationImage
                        asset="apocachynthion-branch-margin"
                        alt={pt ? 'Insígnia da Margin' : 'Margin branch insignia'}
                        sizes="44px"
                        className="academy-monochrome-mark"
                      />
                    </div>
                  </div>

                  <dl className="ins-telemetry-table">
                    {registerTelemetry.map((row) => (
                      <div key={row.key} className="ins-telemetry-row" data-tone={row.tone}>
                        <dt>{row.key}</dt>
                        <dd>{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {/* Clear Legal Boundary Callout */}
                <blockquote className="ins-axiom ins-axiom--legal">
                  {pt
                    ? '“O registro guarda a rota. A alma é só sua.”'
                    : '“Records the route, not the soul.”'}
                </blockquote>

                <p className="ins-prose">
                  {pt
                    ? 'O Point guarda um registro privado de cada uso. Também detecta o uso de Redactory por perto. Pra consultar o registro, é preciso seguir os trâmites legais. Ele não transmite dados ao vivo nem revela o que o Redactor pensou ou por que agiu.'
                    : 'The Point keeps a private record of each use. It can also sense nearby Redactory. Reading the register requires a lawful process. It has no live feed and cannot reveal what the Redactor thought or why they acted.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
