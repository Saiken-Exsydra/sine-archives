import type { Locale, SystemId } from '../content';

export const systemSummaries: Record<SystemId, Record<Locale, string>> = {
  redactory: {
    en: 'The deliberate routing of local reality through the Dive: temporary, causally bounded, and limited to what the Archive already permits.',
    'pt-br': 'O roteamento deliberado da realidade local através do Dive: temporário, limitado pela causalidade e pelo que o Archive já permite.',
  },
  divination: {
    en: 'Recursive fusion between a mortal vessel and divine coherence: not routing, but shared load under domain pressure.',
    'pt-br': 'Fusão recursiva entre um vessel mortal e coerência divina: não roteamento, mas carga compartilhada sob pressão de domínio.',
  },
  bloom: {
    en: 'Biological resonance expressed through symbiont, host biology, tissue, memory, blood, nerve, growth, and rare Rootline inheritance.',
    'pt-br': 'Ressonância biológica expressa por simbionte, biologia do hospedeiro, tecido, memória, sangue, nervo, crescimento e rara herança de Rootline.',
  },
};

export const anchorExcerpts: Record<Locale, { definition: string; depth: string }> = {
  en: {
    definition: 'Every Redactor has an Anchor, their most stable conceptual route into difficult work. An Anchor is not a power category, a spell list, a Mark, or a guarantee of combat ability.',
    depth: 'Anchor Depth is inherent to the Anchor: Shallow, Deep, or Abyssal.',
  },
  'pt-br': {
    definition: 'Todo Redactor tem uma Anchor, sua rota conceitual mais estável para o trabalho difícil. Uma Anchor não é categoria de poder, lista de feitiços, Mark ou garantia de habilidade de combate.',
    depth: 'Anchor Depth é inerente à Anchor: Shallow, Deep ou Abyssal.',
  },
};
