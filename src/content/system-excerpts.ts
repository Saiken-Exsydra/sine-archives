import type { Locale, SystemId } from '../content';

export const systemSummaries: Record<SystemId, Record<Locale, string>> = {
  redactory: {
    en: 'The deliberate routing of local reality through the Dive: temporary, causally bounded, and limited to what the Archive already permits.',
    'pt-br': 'Com Redactory, você faz um mergulho mental, o Dive, para mudar algo ao seu redor por um tempo. A mudança precisa respeitar causa e efeito e já ser possível no Archive.',
  },
  divination: {
    en: 'Recursive fusion between a mortal vessel and divine coherence: not routing, but shared load under domain pressure.',
    'pt-br': 'Na Divination, um mortal, o receptáculo, se une a uma Presença divina. Os dois compartilham o esforço de manifestar os poderes dela.',
  },
  bloom: {
    en: 'Biological resonance expressed through symbiont, host biology, tissue, memory, blood, nerve, growth, and rare Rootline inheritance.',
    'pt-br': 'Bloom é uma herança viva. Uma Flower se integra ao corpo de alguém e permite usar parte do poder de um Elemental. O vínculo que a liga ao Jardim se chama Rootline.',
  },
};

export const anchorExcerpts: Record<Locale, { definition: string; depth: string }> = {
  en: {
    definition: 'Every Redactor has an Anchor, their most stable conceptual route into difficult work. An Anchor is not a power category, a spell list, a Mark, or a guarantee of combat ability.',
    depth: 'Anchor Depth is inherent to the Anchor: Shallow, Deep, or Abyssal.',
  },
  'pt-br': {
    definition: 'Todo Redactor tem uma Anchor, uma ideia familiar que serve de ponto de apoio durante o Dive. Ela ajuda nas tarefas difíceis, mas não define a força, o Mark ou a habilidade de lutar.',
    depth: 'A profundidade faz parte da própria Anchor. Ela pode ser Shallow (rasa), Deep (profunda) ou Abyssal (abissal).',
  },
};
