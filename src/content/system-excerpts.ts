import type { Locale, SystemId } from '../content';

export const systemSummaries: Record<SystemId, Record<Locale, string>> = {
  redactory: {
    en: 'A Redactor uses the Dive to bring about a possible change. Some effects need constant attention. Others endure after the Redactor lets go.',
    'pt-br': 'Pelo Dive, um Redactor realiza uma mudança possível. Alguns efeitos exigem atenção contínua. Outros se mantêm depois que o Redactor solta a rota.',
  },
  divination: {
    en: 'Through the Pathway, a vessel enters Communion with a Presence. Their bond lets the vessel manifest a power of that Presence’s domain.',
    'pt-br': 'Pelo Pathway, um receptáculo entra em Comunhão com uma Presença. Esse vínculo permite que ele manifeste um poder do domínio dela.',
  },
  bloom: {
    en: 'A Flower carries part of an Elemental’s inheritance from one bearer to the next. When that inheritance finds expression in a bearer, we call it Bloom.',
    'pt-br': 'Uma Flower transmite parte da herança de um Elemental de um portador a outro. Quando essa herança se manifesta no portador, damos a ela o nome de Bloom.',
  },
};

export const anchorExcerpts: Record<Locale, { definition: string; depth: string }> = {
  en: {
    definition: 'Every Redactor has to find a way into the Dive. For most, an Anchor provides the steadiest route into difficult work. In rare cases, a Redactor can follow a scar-route without a stable Anchor.',
    depth: 'Anchor Depth is inherent to the Anchor: Shallow, Deep, or Abyssal.',
  },
  'pt-br': {
    definition: 'Todo Redactor tem de encontrar um caminho para o Dive. Para a maioria, a Anchor oferece a rota mais segura nas tarefas difíceis. Em casos raros, um Redactor consegue seguir a rota de uma cicatriz sem ter uma Anchor estável.',
    depth: 'A profundidade faz parte da própria Anchor. Ela pode ser Shallow (rasa), Deep (profunda) ou Abyssal (abissal).',
  },
};
