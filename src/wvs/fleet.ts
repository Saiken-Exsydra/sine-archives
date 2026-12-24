import { blackIds, classIds, type VesselId } from './routes';

type Station = [x: number, y: number, label: string, description: string];
type Vessel = {
  name: string;
  type: string;
  role: string;
  count: number;
  // Drawing units for the recognition plate, independent of physical dimensions.
  span: number;
  stations: Station[];
  register?: string[];
  domain?: string;
  manifestation?: string;
};

export const fleet: Record<VesselId, Vessel> = {
  'black-basilica': {
    name: 'Black Basilica',
    type: 'Heavy capital battleship',
    count: 1,
    span: 1,
    domain: 'Hunger',
    role: 'The line rallies around Black Basilica. Her capital batteries deliver concentrated fire against committed structure and survivors of Needlefall.',
    manifestation:
      'Hunger binds the arsenal into one act of acquisition. The batteries still require an established target and a physical strike.',
    stations: [
      [
        885,
        202,
        'Capital batteries',
        'Even with the Core Closed, human recursion and Resonance control bring the target within reach of kinetic and structural impact.',
      ],
      [
        558,
        135,
        'Consecrated architecture',
        'Victorian crews coordinate the ship’s liturgical work with the delivery of each concentrated strike.',
      ],
      [
        604,
        302,
        'Black Core',
        'Armor and isolation protect the sarcophagus. When the seals open, Hunger reaches through the weapon systems to the designated target.',
      ],
    ],
  },
  'black-choir': {
    name: 'Black Choir',
    type: 'Coherence-command battleship',
    count: 1,
    span: 0.85,
    domain: 'Correspondence',
    role: 'Black Choir holds the fleet’s largest mobile coherence envelope. She keeps allied ships distinct in the confusion of a Calling and parts the false unity of the Fog.',
    manifestation:
      'Correspondence traces shared patterns through scattered expressions. True relations strengthen across the line. Imitations separate.',
    stations: [
      [
        440,
        135,
        'Antiphon',
        'The Leviathan Call interrogates the sea through sound and Resonance. Allied ships tune their protection to the precise waveform before release.',
      ],
      [
        760,
        295,
        'BrightCrystal firing array',
        'Cold fusion supplies the load. The array shapes it and breaks on discharge. Each full Call consumes one of the finite arrays aboard.',
      ],
      [
        292,
        300,
        'Winterwake',
        'The Quench extracts heat from overloaded banks and routing systems. Thermal isolation protects occupied spaces as the plant recovers.',
      ],
    ],
  },
  'black-reliquary': {
    name: 'Black Reliquary',
    type: 'Command and fixation battleship',
    count: 1,
    span: 0.88,
    domain: 'Knowledge',
    role: 'Black Reliquary reconciles independent observations, defines the engagement envelope and builds the case for Needlefall. Clepsydra validates or refuses it.',
    manifestation:
      'Knowledge gives increasing Weight to the routes toward an accepted Canon. A change in the evidence can narrow the Canon or undo it.',
    stations: [
      [
        505,
        100,
        'The Concordance',
        'Authorized observations retain their origins. Concord distinguishes a physical body from its displaced effects and records unresolved contradictions.',
      ],
      [
        804,
        233,
        'Layered interception',
        'Defensive Redactors, redundant command, point defense and coordinated interception give Reliquary the strongest total defense in the Black Line.',
      ],
      [
        365,
        289,
        'Processing citadels',
        'Separated citadels protect correlation assemblies and source histories. Participating vessels retain local portions of the Concord Picture through a lost link.',
      ],
    ],
  },
  'black-sepulcher': {
    name: 'Black Sepulcher',
    type: 'Heavy submarine',
    count: 1,
    span: 0.72,
    domain: 'Death · Finality',
    role: 'Beneath the ice, Black Sepulcher finds the submerged extent of a contact and holds the lower boundary of the engagement.',
    manifestation:
      'Finality makes a closed route harder to reopen. The ship must first bring about the consequence she holds in place.',
    stations: [
      [
        1006,
        235,
        'Subsurface detection',
        'An apparent surface body may leave much of the expression submerged. The ship follows its coherence through water, ice, wreckage and seabed.',
      ],
      [
        542,
        258,
        'Black Core',
        'The protected sarcophagus extends the domain of Death through the submerged vessel. A separation already achieved becomes harder to reverse.',
      ],
      [
        358,
        301,
        'Reference beacons',
        'Temporary beacons hold a positional reference under the ice for Imperial anti-submersible groups and the Concordance.',
      ],
    ],
  },
  transept: {
    name: 'Transept',
    type: 'Heavy coherence and formation cruiser',
    count: 6,
    span: 0.57,
    role: 'Transept cruisers hold formation beside Black Choir and break the apparent unity of overlapping Fog expressions.',
    stations: [
      [
        507,
        129,
        'Coherence section',
        'Victorian operators preserve the identity of allied vessels inside the formation.',
      ],
      [680, 212, 'Liturgical section', 'Liturgical crews work alongside contracted Redactors to separate false unity.'],
      [
        300,
        295,
        'Formation honors',
        'WVS Pale Covenant carries the honors of WVS Hallowed Silence, a formation cruiser of the Cathedral generation.',
      ],
    ],
    register: [
      'Sanctum Veil',
      'Hallowed Reach',
      'Pale Covenant',
      'Lantern of the Nave',
      'Canticle at Dusk',
      'Last Sanctuary',
    ],
  },
  belfry: {
    name: 'Belfry',
    type: 'Command, observation and fixation cruiser',
    count: 6,
    span: 0.54,
    role: 'Belfry cruisers sustain command and observation as the fleet fixes the extent of a contact.',
    stations: [
      [640, 91, 'Observation', 'Observation watches preserve distinct accounts of a contact through interference.'],
      [663, 190, 'Command', 'The command watch keeps the formation in contact with the ships holding the envelope.'],
      [
        436,
        235,
        'Fixation',
        'Liturgical operators and contracted Redactors support the fixation of a coherent expression.',
      ],
    ],
    register: ['Unbroken Name', 'Ashen Witness', 'Ninth Bell', 'Veiled Testament', 'Closed Canticle', 'Deep Vigil'],
  },
  procession: {
    name: 'Procession',
    type: 'Heavy destroyer',
    count: 12,
    span: 0.395,
    role: 'Procession destroyers carry compact combat teams into the interlocking lines of a combined formation.',
    stations: [
      [844, 232, 'Weapons', 'Victorian gunners operate conventional weapons built and maintained by SiNE.'],
      [592, 159, 'Navigation', 'The ship follows its WVS Captain within the maneuver ordered by the Commodore.'],
      [266, 298, 'Propulsion', 'SiNE engineers maintain propulsion and report the limits of safe operation.'],
    ],
  },
  cloister: {
    name: 'Cloister',
    type: 'Screening frigate',
    count: 12,
    span: 0.32,
    role: 'Cloister frigates screen the compact formation, working alongside Imperial lines under their own captains.',
    stations: [
      [
        567,
        164,
        'Screening watch',
        'The watch maintains the frigate’s place in the screen while other vessels concentrate on the contact.',
      ],
      [798, 234, 'Combat team', 'Compact combat teams serve aboard the screening frigates.'],
      [328, 295, 'Engineering', 'SiNE technicians maintain the machinery that keeps the screen mobile.'],
    ],
  },
  vesper: {
    name: 'Vesper',
    type: 'Patrol, warning and rescue corvette',
    count: 10,
    span: 0.225,
    role: 'Vesper corvettes carry warning watches along the Darkmargin and answer calls for rescue.',
    stations: [
      [
        691,
        144,
        'Warning watch',
        'Contradictory currents, impossible ice movement and sudden silence can all prompt a warning.',
      ],
      [
        403,
        230,
        'Rescue',
        'In an immediate rescue the senior capable captain can coordinate survival across both flags.',
      ],
      [
        318,
        294,
        'Patrol',
        'The corvettes work the intermittently frozen water between the stable shore and the Drowned Shelf.',
      ],
    ],
  },
  'mercy-nave': {
    name: 'Mercy-Nave',
    type: 'Hospital and anomalous-recovery vessel',
    count: 4,
    span: 0.485,
    role: 'Mercy-Nave crews receive the injured and care for survivors of anomalous contact.',
    stations: [
      [310, 227, 'Reception', 'Patient custody follows the casualty through every transfer.'],
      [
        632,
        178,
        'Ecclesiastic Surgeons',
        'Surgeons monitor strain in Diviners and distinguish vessel pressure from ordinary trauma.',
      ],
      [
        805,
        270,
        'Contamination control',
        'Specialists assess harmful residue and continuity disagreement before onward transfer.',
      ],
    ],
  },
  sacristy: {
    name: 'Sacristy',
    type: 'Repair, supply and consecration tender',
    count: 4,
    span: 0.43,
    role: 'Sacristy tenders bring repair, supply and consecration work to the northern line.',
    stations: [
      [335, 170, 'Repair', 'SiNE engineering teams sustain the hulls and conventional equipment of the compact.'],
      [
        541,
        231,
        'Supply',
        'The tenders draw on a supply chain extending through Cliffhaven to the Northern Coastal Freight Route.',
      ],
      [814, 199, 'Consecration', 'The Rite retains authority over the sacred work undertaken during repair.'],
    ],
  },
  ossuary: {
    name: 'Ossuary',
    type: 'Survey, training and deep-contact vessel',
    count: 2,
    span: 0.275,
    role: 'Two Ossuary vessels serve in survey, training and deep-contact work.',
    stations: [
      [
        644,
        155,
        'Survey',
        'The broken shelf and changing ice require repeated observation before a route can be trusted.',
      ],
      [394, 234, 'Deep contact', 'Observations from beneath the surface help establish the true extent of a contact.'],
      [777, 228, 'Training', 'Crews practice navigation and communication through the loss of a live network.'],
    ],
  },
};

export const vessels = [...blackIds, ...classIds];
export const standardCount = classIds.reduce((sum, id) => sum + fleet[id].count, 0);
export const activeCount = blackIds.length + standardCount;
