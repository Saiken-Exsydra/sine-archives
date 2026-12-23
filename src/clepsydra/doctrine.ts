import type { NodeId } from './routes';

export const watchCount = 9;
export const threadCount = 9;
export const secured = 16;

export const labels: Record<NodeId, string> = {
  orbit: 'Terra Orbit', glasswatchers: 'GlassWatchers', glassthreaders: 'GlassThreaders',
  'glass-sink': 'Glass Sink', crystallink: 'CrystalLink',
};

export const inventory = [
  { id: 'glasswatchers', name: 'GlassWatchers', summary: 'Watch Terra from orbit · Built by SiNE', total: watchCount },
  { id: 'glassthreaders', name: 'GlassThreaders', summary: 'Connect ground stations · Built by Precursors', total: threadCount },
  { id: 'glass-sink', name: 'Glass Sinks', summary: 'Anchor links underground · Built by Precursors', total: secured },
] as const;

type Brief = {
  role: string;
  title: string;
  lead: string;
  diagram: string;
  facts?: [string, string][];
  notes: [string, string][];
};
export const brief: Record<NodeId, Brief> = {
  orbit: {
    role: '01 · Overview  /  SiNE branch',
    title: 'Clepsydra',
    diagram: 'Nine GlassWatchers and nine GlassThreaders orbit Terra. A marker shows a Glass Sink on the surface.',
    lead: 'Clepsydra is the SiNE branch that operates the Glass Lattice—an orbital network that watches Terra from above and links buried ground stations instantly. Its officers control every scan, link, and access level.',
    notes: [],
  },
  glasswatchers: {
    role: `02 · Observation  /  ${watchCount} satellites in orbit`,
    title: 'GlassWatcher',
    diagram: 'A white-glass lens faces Terra. When it opens, a cone of light marks the area the Watcher can see.',
    lead: 'GlassWatchers are nine white-glass satellites built by SiNE and placed in orbit to watch Terra. Clepsydra’s Lens Officers operate them to track storms, troop movements, and changes in a Calling’s rhythm.',
    facts: [['Built by', 'SiNE'], ['Material', 'White glass'], ['Operators', 'Lens Officers']],
    notes: [
      ['How Clepsydra handles them', 'Raw satellite feeds stay restricted. Lens Officers interpret what the Watchers see and deliver curated reports or validated warnings to authorized commands.'],
      ['Passing a warning on', 'Watchers only observe—they cannot send messages to the ground. When a Watcher spots danger, Clepsydra relays the warning through the GlassThreaders to stations below.'],
    ],
  },
  glassthreaders: {
    role: `03 · Connection  /  ${threadCount} satellites in orbit`,
    title: 'GlassThreader',
    diagram: 'A black-glass Threader orbits above two Glass Sinks. When the Thread opens, both rings light up together.',
    lead: 'GlassThreaders are nine irreplaceable black-glass satellites built by the Precursors and placed in orbit by SiNE. Clepsydra’s Thread Officers use them to link distant Glass Sinks instantaneously.',
    facts: [['Built by', 'Precursors'], ['Material', 'Black glass'], ['Capacity', '3–4 Threads']],
    notes: [
      ['How a Thread works', 'No signal crosses space—a Thread makes two Sinks share one state at once. Storms, distance, and Callings cannot interrupt it, and black glass is immune to SOE-001.'],
      ['Strict capacity limits', 'The nine satellites run 3 to 4 Threads at full speed, with one slot always held by the Live Thread. Forcing 5 or 6 cuts speed to a third and risks hardware SiNE cannot replace.'],
    ],
  },
  'glass-sink': {
    role: `04 · Ground Anchor  /  ${secured} secured stations`,
    title: 'Glass Sink',
    diagram: 'A cutaway of a buried station shows its black-glass core, cooling system and connections to local equipment.',
    lead: 'Glass Sinks are buried black-glass stations built by the Precursors. They anchor the orbital lattice underground, linking Threaders to offices, city relays, and local terminals.',
    facts: [['Built by', 'Precursors'], ['Material', 'Black glass'], ['Active', '15 of 16']],
    notes: [
      ['Anchoring the Live Thread', 'Fifteen active Sinks serve the Empire; one is retired. The Sink beneath SiNE headquarters holds the permanent Live Thread open, feeding local lines and CrystalLink relays.'],
      ['When a Sink goes offline', 'Periodically, a Sink’s black glass rearranges itself, taking it offline for 30 to 40 minutes while cooling spikes. The glass stays immune to SOE-001, so Clepsydra quarantines human relays.'],
    ],
  },
  crystallink: {
    role: '05 · Public Network  /  Empire messaging',
    title: 'CrystalLink',
    diagram: 'A southern public terminal and a northern terminal connect through City Relays to buried Glass Sinks. The Sinks stay linked on Clepsydra’s Live Thread and exchange queued batches every five minutes.',
    lead: 'The Empire’s paid messaging network—run on the ground by Evanote and carried between cities over Clepsydra’s permanent WhiteGlass Live Thread. Letters take hours; CrystalLink takes minutes.',
    notes: [
      ['Public booths and City Relays', 'Citizens log into public booths to send messages, audio, images, or files to one person or office—no social media. Each city’s encrypted City Relay holds mail for pickup at any local booth.'],
      ['The permanent Live Thread', 'Clepsydra keeps one WhiteGlass Live Thread open continuously through the Glass Sinks. Every five minutes, City Relays exchange queued batches across it instantly in both directions.'],
      ['Why batches wait five minutes', 'Precursor black glass is immune to SOE-001, and the Live Thread stays open. Five-minute batches protect the human City Relays and stored records from informational collapse.'],
    ],
  },
};

export const priorities = ['BlackGlass', 'WhiteGlass', 'GoldenGlass', 'SaintGlass'] as const;
export type Priority = typeof priorities[number];
export const doctrine: Record<Priority, { mode: string; thread: string; lens: string; pattern: string }> = {
  BlackGlass: {
    mode: 'Direct',
    thread: 'Clepsydra opens and closes the link directly, without mediating or recording what crosses it.',
    lens: 'Delivers the raw orbital view directly to the authorized recipient, with no officer commentary.',
    pattern: '1 5',
  },
  WhiteGlass: {
    mode: 'Mediated',
    thread: 'Clepsydra monitors, routes, and records traffic—including the permanent Live Thread for CrystalLink.',
    lens: 'Lens Officers interpret the orbital view and send curated reports or warnings to authorized commands.',
    pattern: '4 2 1 2',
  },
  GoldenGlass: {
    mode: 'Special authority',
    thread: 'Links multiple Threaders at once under Glass-Delegate approval; can temporarily pause the Live Thread.',
    lens: 'Lets a qualified Redactor couple directly with the Watchers and see from orbit as a shared eye.',
    pattern: '8 2 2 2 2 2',
  },
  SaintGlass: {
    mode: 'Church seal',
    thread: 'Clepsydra witnesses the link without interfering and seals the record under Church encryption.',
    lens: 'Grants sealed orbital observation for treaty-protected Church operations.',
    pattern: '12 2 1 2',
  },
};

// An example conversation. The Live Thread stays open; City Relays exchange batches every five minutes.
export const exchange = [
  { time: '09:03', label: 'Send', open: false, from: 'south',
    message: '“Did you get there safely?”', note: 'A family logs into a southern booth and sends a message. The Live Thread stays open, while the southern City Relay queues it for the 09:05 batch.' },
  { time: '09:05', label: 'Batch', open: true, from: 'south',
    message: '“Did you get there safely?”', note: 'City Relays exchange their five-minute batches across the Live Thread through the Glass Sinks. The message is ready at any northern booth instantly.' },
  { time: '09:07', label: 'Reply', open: false, from: 'north',
    message: '“Yes. I’m home.”', note: 'The traveler logs in and replies two minutes later. The northern City Relay queues the reply for the next five-minute batch.' },
  { time: '09:10', label: 'Return', open: true, from: 'north',
    message: '“Yes. I’m home.”', note: 'The 09:10 batch carries the reply back across the Live Thread—seven minutes after the first message. The next batch runs at 09:15.' },
] as const;
export type ExchangeStep = (typeof exchange)[number];
