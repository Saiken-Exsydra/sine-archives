import type { ArchiveTopic } from './archiveRoutes';

type Entry = {
  title: string;
  tag: string;
  question: string;
  lead: string;
  paragraphs: string[];
  related: ArchiveTopic[];
};

export const cosmology: Record<ArchiveTopic, Entry> = {
  archive: {
    title: 'The Archive',
    tag: 'Possibility',
    question: 'What exists beyond the world we know?',
    lead: 'The Archive is every possible arrangement of information, including the relations between those arrangements.',
    paragraphs: [
      'Picture the sentence you are reading. Change a single word. Both versions belong to the Archive, even if nobody ever writes the second one down.',
      'Now imagine an arrangement so consistent that it can sustain itself. Matter can gather, stars can form, and a reader might one day pick up a book. At that scale, we call the arrangement a universe.',
      'A library gives us a way to picture all of this. The shelves have no physical address. Nor is there a first morning when the Archive opened. Even the order of events belongs to the worlds we find within it.',
    ],
    related: ['pages', 'time'],
  },
  book: {
    title: 'The Book of Humanity',
    tag: 'A family of universes',
    question: 'What binds whole universes together?',
    lead: 'When many universes share enough of the same underlying rules, they can hold together as a Book.',
    paragraphs: [
      'Read a few lines in two different books and you may recognize the same grammar, even when the stories have nothing in common. Universes can have that much in common, too.',
      'The Book of Humanity takes its name from a remarkable partnership. Its worlds could already sustain matter and life when Time came to share in the ordering of their events.',
      'Across many Pages, that partnership changed the conditions in which life could evolve. Carbon-based life flourished. One of the species that emerged was our own.',
    ],
    related: ['time', 'pages'],
  },
  pages: {
    title: 'Pages & Chapters',
    tag: 'Scale',
    question: 'How much of reality fits on a Page?',
    lead: 'One Page holds an entire universe. A Chapter groups Pages whose rules are close enough for passage between them.',
    paragraphs: [
      'Start small. In the language of the library, a single conscious being is a Sentence. A civilization can be a Paragraph, a place where the lives of many people become closely connected.',
      'Step back until you can see every world, star and distant galaxy that shares their universe. You are still looking at one Page.',
      'To turn a Page, a traveller would have to make sense under the laws of another universe. Within a Chapter, the two sets of laws have enough in common for that crossing to be possible.',
    ],
    related: ['precursors', 'book'],
  },
  primordials: {
    title: 'Primordials',
    tag: 'Awareness',
    question: 'Can a universe know itself?',
    lead: 'Across a single Page, conscious lives can become so deeply connected that a new awareness emerges at the scale of the universe.',
    paragraphs: [
      'A Page Primordial knows its universe from within. It knows every history and every future that could unfold there. Even a thought that you have never spoken lies within its reach.',
      'Now imagine something touching the Page from outside. The Primordial may feel the disturbance as clearly as you feel a knock on a door. Knowing the sound still leaves a question. Who knocked?',
      'Primordials can also arise at the scale of a Chapter or a Book. At every scale, the same limit holds. Perfect knowledge of the inside ends at the boundary.',
    ],
    related: ['pages', 'precursors'],
  },
  precursors: {
    title: 'The Precursors',
    tag: 'Civilization',
    question: 'How far can a human life reach?',
    lead: 'The Precursors are an ancient human civilization whose members learned to sustain their identities beyond the lives of their bodies.',
    paragraphs: [
      'For most of us, a lifetime is measured in decades. The Precursors measure the history they have lived through in millions of years. Each is what the records call a fully stabilized Archtype.',
      'Their understanding of physical law extends across worlds. Some have crossed between the universes of their Chapter, carrying knowledge that a lifetime on a single Page could never supply.',
      'That distinction matters. A Precursor can learn about another universe by going there. A Page Primordial already knows every detail of its own universe, yet the next Page can remain a mystery.',
    ],
    related: ['primordials', 'pages'],
  },
  time: {
    title: 'Time',
    tag: 'Consequence',
    question: 'Can a world change without Time?',
    lead: 'A star can burn, grow old and die in a universe that Time has never visited.',
    paragraphs: [
      'The word does two jobs. With a small t, time describes the order and duration of events. A universe can have its own way of measuring a day, its own causes and consequences.',
      'With a capital T, Time is a conscious presence. Across much of the Book of Humanity, Time guides the order in which events become part of a lived history.',
      'Think of a choice you have yet to make. Time can see the paths that are open to you, even where several of them meet again. Which path you will take is still an open question.',
    ],
    related: ['book', 'archive'],
  },
};
