import type { ArchiveTopic } from './archiveRoutes';

type Entry = {
  title: string;
  tag: string;
  question: string;
  lead: string;
  paragraphs: string[];
  related: ArchiveTopic[];
};

const english: Record<ArchiveTopic, Entry> = {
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

const portuguese: Record<ArchiveTopic, Entry> = {
  archive: {
    title: 'O Archive',
    tag: 'Possibilidade',
    question: 'O que existe além do mundo que a gente conhece?',
    lead: 'O Archive reúne todas as formas possíveis de organizar a informação e todas as relações entre elas.',
    paragraphs: [
      'Pense na frase que você está lendo. Troque uma palavra. As duas versões fazem parte do Archive, mesmo que ninguém chegue a escrever a segunda.',
      'Agora imagine um conjunto de informações tão coerente que consegue se sustentar sozinho. A matéria se junta, estrelas se formam e, quem sabe, um dia alguém abre um livro. Nessa escala, o nome que damos a esse conjunto é universo.',
      'Uma biblioteca ajuda a imaginar tudo isso. Mas as estantes não têm endereço, e nunca houve uma manhã em que o Archive abriu as portas pela primeira vez. Até a ordem dos acontecimentos faz parte dos mundos que encontramos lá dentro.',
    ],
    related: english.archive.related,
  },
  book: {
    title: 'O Livro da Humanidade',
    tag: 'Uma família de universos',
    question: 'O que une universos inteiros?',
    lead: 'Quando vários universos têm regras básicas suficientes em comum, eles podem se manter unidos como um Livro.',
    paragraphs: [
      'Leia algumas linhas de dois livros diferentes. Dá para reconhecer a mesma gramática mesmo que as histórias sejam completamente diferentes. Universos também podem ter isso em comum.',
      'O Livro da Humanidade ganhou esse nome graças a uma parceria e tanto. Seus mundos já tinham matéria e vida quando o Tempo passou a ajudar a organizar a sequência dos acontecimentos.',
      'Em muitas Páginas, essa parceria mudou as condições em que a vida podia evoluir. A vida à base de carbono prosperou. Uma das espécies que surgiram foi a nossa.',
    ],
    related: english.book.related,
  },
  pages: {
    title: 'Páginas e Capítulos',
    tag: 'Escala',
    question: 'Quanta realidade cabe numa Página?',
    lead: 'Uma Página contém um universo inteiro. Um Capítulo reúne Páginas com regras parecidas o bastante para que seja possível passar de uma para outra.',
    paragraphs: [
      'Vamos começar pelo menor exemplo. Na linguagem da biblioteca, um único ser consciente é uma Frase. Uma civilização pode ser um Parágrafo, onde a vida de muita gente se entrelaça.',
      'Agora se afaste até enxergar todos os mundos, estrelas e galáxias distantes daquele universo. Você ainda está olhando para uma única Página.',
      'Para virar a Página, quem viaja precisa conseguir existir sob as leis de outro universo. Dentro de um Capítulo, os dois conjuntos de leis têm o suficiente em comum para permitir a travessia.',
    ],
    related: english.pages.related,
  },
  primordials: {
    title: 'Primordiais',
    tag: 'Consciência',
    question: 'Um universo pode ter consciência de si?',
    lead: 'As vidas conscientes de uma Página podem se ligar tão profundamente que surge uma nova consciência do tamanho do universo.',
    paragraphs: [
      'Um Primordial de Página conhece seu universo por dentro. Conhece todas as histórias e todos os futuros possíveis ali. Até um pensamento que você nunca contou a ninguém está ao alcance dele.',
      'Agora imagine que alguma coisa toca a Página pelo lado de fora. O Primordial pode sentir isso com a mesma clareza com que você ouve uma batida na porta. Mesmo reconhecendo o som, fica uma dúvida. Quem bateu?',
      'Também existem Primordiais na escala de um Capítulo ou de um Livro. O limite é o mesmo em qualquer escala. Esse conhecimento perfeito só vale do lado de dentro.',
    ],
    related: english.primordials.related,
  },
  precursors: {
    title: 'Os Precursores',
    tag: 'Civilização',
    question: 'Até onde pode chegar uma vida humana?',
    lead: 'Os Precursores são uma civilização humana antiga. Eles aprenderam a preservar a própria identidade mesmo depois que o corpo morre.',
    paragraphs: [
      'A maioria de nós mede a vida em décadas. Os Precursores medem a história que viveram em milhões de anos. Cada um deles é o que os registros chamam de Archtype plenamente estabilizado.',
      'O que sabem das leis da física vai além de um só mundo. Alguns viajaram entre universos do mesmo Capítulo e trouxeram conhecimentos que uma vida inteira numa única Página nunca daria.',
      'Essa diferença importa. Um Precursor pode conhecer outro universo indo até lá. Já um Primordial de Página sabe cada detalhe do próprio universo, mas a Página seguinte pode continuar um mistério.',
    ],
    related: english.precursors.related,
  },
  time: {
    title: 'Tempo',
    tag: 'Consequência',
    question: 'Um mundo pode mudar sem o Tempo?',
    lead: 'Uma estrela pode brilhar, envelhecer e morrer num universo que o Tempo nunca visitou.',
    paragraphs: [
      'A palavra tem dois sentidos. Com t minúsculo, tempo é a ordem e a duração dos acontecimentos. Cada universo pode ter seu jeito de medir um dia, suas próprias causas e consequências.',
      'Com T maiúsculo, o Tempo é uma presença consciente. Em boa parte do Livro da Humanidade, ele orienta a ordem em que os acontecimentos passam a fazer parte da história vivida.',
      'Pense numa escolha que você ainda precisa fazer. O Tempo vê os caminhos que estão abertos para você, até os pontos em que alguns voltam a se cruzar. Qual deles você vai seguir ainda é uma questão em aberto.',
    ],
    related: english.time.related,
  },
};

export const cosmology = { en: english, 'pt-br': portuguese };
