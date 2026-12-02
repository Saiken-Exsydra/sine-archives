import type { DiveLessonId } from './curriculum';

const b = (en: string, pt: string) => ({ en, 'pt-br': pt });
type Text = ReturnType<typeof b>;
const state = (label: Text, explanation: Text) => ({ label, explanation });
export type StudyKind = 'opening' | 'nail' | 'descent' | 'geometry' | 'rhythm' | 'architecture' | 'intuition' |
  'anchor' | 'refraction' | 'impact' | 'metal' | 'strata' | 'anchor-depth' | 'reach' |
  'instance' | 'reshape' | 'overreach' | 'sinking' | 'drowning' | 'horizon';
export type ExpandedId = Exclude<DiveLessonId, 'routing' | 'depth-reach' | 'release'>;
type Lesson = {
  title: Text;
  intro: Text;
  takeaway: Text;
  figureNote?: Text;
  layout?: 'strip' | 'interlude';
} & (
  { study: StudyKind; prompt?: Text; states?: readonly ReturnType<typeof state>[] } |
  { gallery: readonly { study: StudyKind; label: Text; explanation: Text }[] }
);

export const guide = {
  title: b('The Anatomy of the Dive', 'A Anatomia do Dive'),
  contents: b('All lessons', 'Todas as lições'),
  navigation: b('Dive lessons', 'Lições do Dive'),
  back: b('Return to the surface', 'Voltar à superfície'),
  library: b('Continue in the Library', 'Consultar a Biblioteca'),
  instruments: b('Explore the Instruments', 'Explorar os Instrumentos'),
  chapters: {
    surface: b('At the surface', 'À superfície'), entry: b('Entering the Dive', 'Entrando no Dive'),
    anchor: b('The Anchor', 'A Anchor'), strata: b('Mapping a Dive', 'Como mapear um Dive'),
    expression: b('Expression', 'Expressão'),
    configuration: b('What can remain', 'O que pode permanecer'), limits: b('Limits of control', 'Limites do controle'),
    unknown: b('Returning to the surface', 'De volta à superfície'),
  },
};

export const reachRatings = [
  state(b('Bound', 'Bound'), b('Almost all work stays within the practitioner’s Anchor.', 'Quase todo o trabalho fica dentro do domínio da Anchor.')),
  state(b('Near', 'Near'), b('Closely related work is accessible. Simple, familiar objects may also be possible.', 'Atua em relações próximas. Objetos simples e familiares também podem ser possíveis.')),
  state(b('Working', 'Working'), b('A competent practitioner can often make temporary chairs, cups or tools outside their Anchor.', 'Um profissional pode, com frequência, criar cadeiras, copos ou ferramentas temporárias fora do domínio da Anchor.')),
  state(b('Wide', 'Wide'), b('The practitioner can work well outside their Anchor with meaningful control.', 'O Redactor consegue atuar bem além do domínio da Anchor com controle.')),
  state(b('Unmoored', 'Unmoored'), b('Very distant work becomes costly and difficult to sustain, even for someone who can attempt it.', 'Trabalhos muito distantes exigem muito esforço e são difíceis de sustentar, mesmo para quem consegue tentá-los.')),
];

const strata = [
  state(b('Shallow', 'Shallow'), b('Watch one specific change. A nail takes a bend.', 'Observe uma mudança específica. Um prego se dobra.')),
  state(b('Deep', 'Deep'), b('Consider the wider relationships governing how materials deform.', 'Considere as relações que regem a deformação dos materiais.')),
  state(b('Abyssal', 'Abyssal'), b('Ask what allows matter to have a form in the first place.', 'Investigue o que permite à matéria ter forma.')),
];

// §§ I, III–VI, IX and XVI of The Redactory Codex govern these instructional examples.
export const expandedCopy: Record<ExpandedId, Lesson> = {
  redactory: {
    title: b('What can Redactory do?', 'O que a Redactory pode fazer?'),
    intro: b('You want to hang a picture. You have a nail and a wooden wall, but the toolbox is empty. A Redactor can make a real hammer appear and use it. That is one thing Redactory can do. Our Redactor has a natural feel for metal. That familiar concept is their Anchor.', 'Você quer pendurar um quadro. Tem um prego e uma parede de madeira, mas a caixa de ferramentas está vazia. Um Redactor pode fazer surgir um martelo de verdade e usá-lo. Essa é uma das possibilidades da Redactory. Neste exemplo, o Redactor entende o metal por instinto. Esse conceito familiar é sua Anchor.'),
    takeaway: b('Both hammers did real work. What happens to each hammer afterward depends on what was holding it together. How did the Redactor make either one possible? That begins with the Dive.', 'Os dois martelos serviram para cravar o prego. O destino de cada martelo depende do que sustentava sua forma. Como o Redactor conseguiu fazer isso? Tudo começa pelo Dive.'),
    study: 'opening',
  },
  'direct-nail': {
    title: b('What if you skip the hammer?', 'E se você dispensar o martelo?'),
    intro: b('Back at the wall, the goal was always to seat the nail. With metal as their Anchor, this Redactor can act on the nail itself and press it into the wood.', 'De volta à parede, o objetivo sempre foi cravar o prego. Com o metal como Anchor, este Redactor pode agir sobre o próprio prego e pressioná-lo contra a madeira.'),
    figureNote: b('Watch the nail head and the edge of the wood. The arrow shows the direction of the push.', 'Observe a cabeça do prego e a borda da madeira. A seta indica a direção do empurrão.'),
    study: 'nail', prompt: b('Follow the nail', 'Acompanhe o prego'),
    states: [
      state(b('Before', 'Antes'), b('The tip rests in the wood. Most of the nail is still exposed.', 'A ponta está na madeira. A maior parte do prego ainda está exposta.')),
      state(b('Push', 'Empurrar'), b('The Redactor pushes the metal forward, overcoming the resistance of the wood.', 'O Redactor empurra o metal e vence a resistência da madeira.')),
      state(b('Let go', 'Soltar'), b('The push ends. The wood grips the nail where it landed.', 'O empurrão termina. A madeira mantém o prego onde ele ficou.')),
    ],
    takeaway: b('Three ways to finish one job. A temporary hammer, a hammer made from scrap, or a push on the nail itself. In each case the wood can hold the nail after the work ends.', 'Três maneiras de concluir a mesma tarefa. Um martelo temporário, um martelo feito de sucata ou um empurrão no próprio prego. Nos três casos, a madeira consegue manter o prego no lugar.'),
  },
  entering: {
    figureNote: b('The dot marks where attention rests. Above is the metal you can touch. Below are the relationships the Redactor can observe.', 'O ponto marca o foco da atenção. Acima está o metal que se pode tocar. Abaixo estão as relações que o Redactor pode observar.'),
    title: b('Beneath the world you see', 'Sob o mundo que você vê'),
    intro: b('Stand beside the Redactor again. There is the wall, the nail, and a piece of scrap. To make a hammer, the Redactor enters the Dive: a state in which they can perceive and work with the relationships behind what they see.', 'Imagine que você está ao lado do Redactor. Ali estão a parede, o prego e um pedaço de metal. Para fazer um martelo, ele entra no Dive, um estado em que consegue perceber e trabalhar com as relações por trás do que vê.'),
    takeaway: b('Ordinary Redactory requires this inward shift. A Redactor can also enter the Dive simply to observe. Their body stays beside the wall. What might that inward experience feel like?', 'Essa mudança de atenção faz parte de todo ato comum de Redactory. Um Redactor também pode entrar no Dive só para observar. Seu corpo continua ao lado da parede. Como será essa experiência por dentro?'),
    study: 'descent', prompt: b('Change the point of attention', 'Mude o ponto de atenção'),
    states: [
      state(b('The visible surface', 'A superfície visível'), b('The nail is set against the wood. You can touch both.', 'O prego está encostado na madeira. Você pode tocar nos dois.')),
      state(b('Enter the Dive', 'Entrar no Dive'), b('Attention shifts to the connections beneath that visible behavior. The nail and the Redactor remain beside the wall.', 'A atenção passa às relações que sustentam esse comportamento. O prego e o Redactor continuam junto à parede.')),
    ],
  },
  perception: {
    title: b('What does a Redactor perceive?', 'O que um Redactor percebe?'),
    intro: b('What does the Dive feel like from inside? Imagine two Redactors watching someone drive a nail. They can agree on exactly what happened and still describe quite different experiences.', 'Como é estar no Dive? Imagine dois Redactors observando alguém cravar um prego. Eles podem concordar sobre o que aconteceu e ainda assim descrever experiências bem diferentes.'),
    takeaway: b('These are examples of perception. The ocean around this exhibition is another way to picture descent and orientation.', 'Estas são formas possíveis de percepção. O oceano desta exposição é outra maneira de imaginar a descida e a orientação.'),
    gallery: [
      { study: 'geometry', label: b('Geometry', 'Geometria'), explanation: b('One might see a curve that shows how far the nail moves as time passes.', 'Um deles pode ver uma curva que mostra quanto o prego avança ao longo do tempo.') },
      { study: 'rhythm', label: b('Rhythm', 'Ritmo'), explanation: b('Another might hear the impact as a pulse.', 'Outro pode ouvir o impacto como uma pulsação.') },
      { study: 'architecture', label: b('Architecture', 'Arquitetura'), explanation: b('The motion might feel like passing through doorways ever faster.', 'O movimento pode dar a sensação de atravessar portas cada vez mais depressa.') },
      { study: 'intuition', label: b('Intuition', 'Intuição'), explanation: b('Someone else might simply sense how far the nail will go.', 'Outra pessoa pode simplesmente sentir até onde o prego vai entrar.') },
    ],
  },
  'anchor-line': {
    figureNote: b('The dot represents the Redactor. The line connecting them to their Anchor is called the Anchor Line.', 'O ponto representa o Redactor. A linha que o liga à sua Anchor recebe o nome de Anchor Line.'),
    title: b('What is an Anchor?', 'O que é uma Anchor?'),
    intro: b('An Anchor is the concept a Redactor works with most naturally. For the person at our wall, that concept is metal. A bent nail and a scrap of steel offer familiar ways into the Dive.', 'A Anchor é o conceito com que um Redactor trabalha com mais naturalidade. Para a pessoa diante da parede, esse conceito é o metal. Um prego torto e um retalho de aço oferecem caminhos familiares para entrar no Dive.'),
    takeaway: b('The Redactor can use that familiar concept to find their bearings in the Dive. Another practitioner may have a different starting point.', 'O Redactor pode recorrer a esse conceito familiar para se orientar no Dive. Outro praticante pode ter um ponto de partida diferente.'),
    study: 'anchor', prompt: b('Look at each part', 'Observe cada parte'),
    states: [
      state(b('The Anchor', 'A Anchor'), b('The diamond marks metal, the concept this Redactor knows by instinct.', 'O losango representa o metal, o conceito que esse Redactor conhece por instinto.')),
      state(b('The Anchor Line', 'A Anchor Line'), b('The line joins the practitioner to that familiar concept. This lasting connection is called the Anchor Line.', 'A linha liga o Redactor ao conceito que lhe é familiar. Essa ligação permanente recebe o nome de Anchor Line.')),
    ],
  },
  anchors: {
    title: b('Anchors in practice', 'Anchors na prática'),
    intro: b('Think about three everyday events. Each involves a different relationship. For a Redactor who understands one of these relationships by instinct, it can be an Anchor.', 'Pense em três acontecimentos do dia a dia. Em cada um há uma relação diferente em ação. Para um Redactor que compreende uma dessas relações por instinto, ela pode ser uma Anchor.'),
    takeaway: b('Our Redactor may shape metal by instinct. The Anchor helps organize some of the work beneath conscious calculation. The physical causes still have to be accounted for.', 'Nosso Redactor pode moldar o metal por instinto. A Anchor ajuda a organizar parte do trabalho sem cálculo consciente. As causas físicas ainda precisam ser resolvidas.'),
    gallery: [
      { study: 'metal', label: b('Metal', 'Metal'), explanation: b('How a piece of steel takes a bend.', 'Como uma peça de aço se curva.') },
      { study: 'refraction', label: b('Refraction', 'Refração'), explanation: b('How light bends when it crosses into another medium.', 'Como a luz muda de direção ao passar para outro meio.') },
      { study: 'impact', label: b('Impact Distribution', 'Distribuição de Impacto'), explanation: b('How a strike spreads force through a structure.', 'Como uma batida distribui força pela estrutura.') },
    ],
  },
  depth: {
    figureNote: b('Read down the three bands. Each answers a broader question about the same bent nail.', 'Leia as três faixas de cima para baixo. Cada uma responde a uma pergunta mais ampla sobre o mesmo prego dobrado.'),
    title: b('How deep can you go?', 'Até onde se pode descer?'),
    intro: b('Look at a nail bending. First you can study that one change of shape. Then you can ask what makes materials deform, or what it means for matter to have a shape at all. This is what going deeper means.', 'Observe um prego se dobrando. Primeiro você pode examinar essa mudança de forma. Depois pode investigar como os materiais se deformam ou o que significa a matéria ter forma. É nesse sentido que se fala em descer mais fundo.'),
    takeaway: b('These are conceptual bands. Working at a deeper level usually takes more effort. The bands describe what lies beneath an expression and carry no rank or scale of strength.', 'Estas são faixas conceituais. Atuar em uma faixa mais profunda costuma exigir mais esforço. As faixas descrevem o que sustenta uma manifestação e não indicam patente nem força.'),
    study: 'strata', prompt: b('Explore a stratum', 'Explore um estrato'), states: strata,
  },
  'anchor-depth': {
    figureNote: b('The diamond marks where the concept belongs. The dot marks where the practitioner is working today.', 'O losango marca a faixa do conceito. O ponto marca a faixa em que o Redactor atua hoje.'),
    title: b('The Anchor stays. The Diver moves.', 'A Anchor fica. O Redactor desce.'),
    intro: b('A concept has a fixed native Depth. Dive Depth is how deep a practitioner goes on this visit. In this diagram the diamond stays in the Shallow band so you can follow the dot through a session.', 'Cada conceito tem uma profundidade nativa fixa. Dive Depth é até onde o Redactor desce nesta sessão. Neste diagrama, o losango permanece na faixa Shallow para você acompanhar o ponto ao longo da descida.'),
    takeaway: b('Training can let a practitioner carry anchorage deeper while their native Anchor stays in place. A practitioner with an Abyssal Anchor can also work in shallower bands without reaching its native level.', 'Com treino, um Redactor pode levar consigo um ponto de sustentação para faixas mais profundas, enquanto a Anchor nativa permanece onde está. Quem tem uma Anchor Abyssal também pode atuar nas faixas rasas sem chegar ao nível nativo da própria Anchor.'),
    study: 'anchor-depth', prompt: b('Set the session’s Dive Depth', 'Escolha o Dive Depth da sessão'),
    states: [
      state(b('Shallow', 'Shallow'), b('The session stays in the native band. The diamond marks the same Anchor in every state.', 'A sessão fica na faixa nativa. O losango marca a mesma Anchor em todos os estados.')),
      state(b('Deep', 'Deep'), b('The point descends. The dashed guide represents temporary anchorage carried into the deeper band.', 'O ponto desce. O guia tracejado representa a sustentação temporária levada até a faixa mais profunda.')),
      state(b('Abyssal', 'Abyssal'), b('The session reaches a foundational band. The native Anchor remains Shallow.', 'A sessão alcança uma faixa fundamental. A Anchor nativa continua Shallow.')),
    ],
  },
  reach: {
    figureNote: b('Start at the diamond, where metal is familiar. The dot shows how much unfamiliar work a practitioner can handle at this same Depth. Making a chair is one possible task.', 'Comece no losango, onde lidar com metal é familiar. O ponto indica até onde o Redactor consegue atuar fora de sua especialidade nessa mesma profundidade. Criar uma cadeira é um exemplo de tarefa.'),
    title: b('Can a metal specialist make a wooden chair?', 'Quem entende de metal pode criar uma cadeira de madeira?'),
    intro: b('Yes, if they can work far enough beyond their natural specialization. Reach describes that conceptual distance and the ability to work across it. The chair can be a shallow task and still be unfamiliar.', 'Sim, se conseguir atuar longe o bastante da sua especialidade natural. Reach descreve essa distância conceitual e a capacidade de trabalhar através dela. Uma cadeira pode exigir um Dive Shallow e ainda ser uma tarefa pouco familiar.'),
    takeaway: b('These ratings describe developed ability. A particular chair has no universal threshold. Familiarity, practice and prepared guidance can help with unfamiliar work.', 'Essas classificações descrevem a capacidade desenvolvida pela prática. Uma cadeira não tem um limite universal. Familiaridade, treino e orientação preparada podem facilitar uma tarefa pouco familiar.'),
    study: 'reach', prompt: b('Compare Reach ratings', 'Compare as classificações de Reach'), states: reachRatings,
  },
  overreach: {
    figureNote: b('In the chair example, the bent leg reveals a mistake in the shape. In the block example, the material itself resists the change.', 'Na cadeira, a perna torta revela um erro na forma. No bloco, é o próprio material que resiste à mudança.'),
    title: b('When the work exceeds your control', 'Quando o trabalho excede seu controle'),
    intro: b('A distant task can ask too much of a Redactor. So can a familiar task of excessive scale or resistance. The Academy calls it Overreach when the demands exceed what the practitioner can safely manage.', 'Uma tarefa distante pode exigir demais de um Redactor. O mesmo vale para tarefas familiares de grande escala ou resistência. A Academia chama de Overreach a situação em que a exigência supera o que o Redactor consegue controlar com segurança.'),
    takeaway: b('Depth, scale, complexity, duration, resistance and fatigue can all push a route past present capacity. It may form the wrong result, collapse or harm the practitioner.', 'Depth, escala, complexidade, duração, resistência e cansaço podem levar uma rota além da capacidade atual. Ela pode produzir um resultado imperfeito, colapsar ou afetar o próprio Redactor.'),
    study: 'overreach', prompt: b('Compare two sources of strain', 'Compare duas fontes de esforço'),
    states: [
      state(b('Unfamiliar work', 'Trabalho pouco familiar'), b('An off-Anchor chair takes shape unevenly. The route is asking for more than its practitioner can resolve.', 'Uma cadeira fora do domínio da Anchor ganha uma forma irregular. A rota exige mais do que o Redactor consegue resolver.')),
      state(b('Too much, close to home', 'Excesso em território familiar'), b('Even close to the Anchor, a large, resistant target can destabilize a route.', 'Mesmo perto da Anchor, um alvo grande e resistente pode desestabilizar uma rota.')),
    ],
  },
  sinking: {
    figureNote: b('The dashed circle marks the intended position. The solid dot is the practitioner. At first they coincide.', 'O círculo tracejado marca a posição pretendida. O ponto cheio representa o Redactor. No início, eles coincidem.'),
    title: b('Sinking', 'Sinking'),
    intro: b('A Redactor means to hold position. Then they descend beyond the Depth they intended or can manage. This is Sinking, and it can happen even during an exploratory Dive.', 'Um Redactor pretende manter sua posição. Então desce além da profundidade que pretendia alcançar ou consegue controlar. Isso é Sinking e pode acontecer até em uma descida de exploração.'),
    takeaway: b('A Redactor who retains or recovers the ability to ascend can still return. Sinking describes how the descent happened.', 'Um Redactor que mantém ou recupera a capacidade de subir ainda pode voltar. Sinking descreve como a descida aconteceu.'),
    layout: 'strip', study: 'sinking', prompt: b('Compare the intended and actual path', 'Compare o percurso pretendido com o real'),
    states: [
      state(b('Hold position', 'Manter a posição'), b('The point is at the intended band.', 'O ponto está na faixa planejada.')),
      state(b('Unintended descent', 'Descida involuntária'), b('The point slips into a deeper band. The dashed circle marks the intended position.', 'O ponto cai para uma faixa mais profunda. O círculo tracejado marca a posição pretendida.')),
      state(b('Recover ascent', 'Recuperar a subida'), b('In this example the practitioner regains control and returns toward the intended band.', 'Neste exemplo, o Redactor recupera o controle e volta em direção à faixa planejada.')),
    ],
  },
  drowning: {
    figureNote: b('Follow the upward arrow to read the return path. The horizontal line is the Anchor Line and stays visible in both examples.', 'A seta para cima indica o caminho de volta. A linha horizontal é a Anchor Line e continua visível nos dois exemplos.'),
    title: b('Drowning', 'Drowning'),
    intro: b('Drowning begins when a Redactor can no longer ascend on their own. It can happen in a Shallow, Deep or Abyssal Dive. The defining loss is independent return.', 'Drowning começa quando um Redactor perde a capacidade de subir por conta própria. Isso pode ocorrer em um Dive Shallow, Deep ou Abyssal. O que define a condição é a perda da capacidade de voltar sozinho.'),
    takeaway: b('Unlike Sinking, Drowning concerns the ability to return. The Anchor Line can still exist even when the practitioner cannot use it to ascend independently.', 'Sinking descreve uma descida involuntária. Drowning diz respeito à capacidade de voltar. A Anchor Line pode continuar existindo mesmo quando o Redactor já não consegue subir sozinho.'),
    layout: 'strip', study: 'drowning', prompt: b('Compare return paths', 'Compare os caminhos de volta'),
    states: [
      state(b('Independent ascent', 'Subida independente'), b('This practitioner can still follow a path back.', 'Este Redactor ainda consegue seguir um caminho de volta.')),
      state(b('Ascent unavailable', 'Subida indisponível'), b('The return arrow is blocked while the Anchor Line remains visible. In this example, the loss of ascent occurs in the Shallow band.', 'A seta de retorno está bloqueada, enquanto a Anchor Line continua visível. Neste exemplo, a perda da capacidade de subir ocorre na faixa Shallow.')),
    ],
  },
  unknown: {
    figureNote: b('The solid curves represent patterns observers have described. The dotted lines suggest how far an interpretation can go before the evidence runs out.', 'As curvas contínuas representam padrões descritos por observadores. As linhas pontilhadas sugerem o limite do que as evidências permitem interpretar.'),
    title: b('Beyond what is known', 'Além do que se conhece'),
    intro: b('The Index Theorem gives the Academy a way to explain and measure patterns that repeat in the Dive. What the Dive ultimately is remains open.', 'O Index Theorem dá à Academia uma forma de explicar e medir padrões que se repetem no Dive. A natureza última do Dive continua em aberto.'),
    takeaway: b('Deeper Dives can bring unfamiliar structures, sensations or apparent presences into awareness. An experience alone may leave its cause uncertain.', 'Dives mais profundos podem revelar estruturas, sensações ou aparentes presenças desconhecidas. A experiência, por si só, pode deixar sua causa em aberto.'),
    layout: 'interlude', study: 'horizon',
  },
};
