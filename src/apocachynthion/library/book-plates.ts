import type { AssetId } from '../../images/publication';
import { syncRelations } from '../synchronization';

export type BookPlateId =
  | 'ranks'
  | 'marks'
  | 'depth'
  | 'reach'
  | 'synchronization'
  | 'branches';

export interface BookSymbolCard {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  asset: AssetId;
  secondaryAsset?: AssetId;
  secondaryLabel?: string;
  preserveColor?: boolean;
  accent?: 'pearl' | 'aqua' | 'ivory' | 'lilac' | 'crimson';
  summary: string;
}

export interface DepthComparisonRow {
  band: 'Shallow' | 'Deep' | 'Abyssal';
  code: string;
  accent: 'aqua' | 'lilac' | 'crimson';
  anchorAsset: AssetId;
  anchorTitle: string;
  anchorDetail: string;
  diveAsset: AssetId;
  diveTitle: string;
  diveDetail: string;
}

export interface BookPlateSpec {
  id: BookPlateId;
  numeral: string;
  index: string;
  shortTitle: string;
  title: string;
  note: string;
  cards?: readonly BookSymbolCard[];
  depthRows?: readonly DepthComparisonRow[];
}

const bookPlatesFor = (pt: boolean): readonly BookPlateSpec[] => [
  {
    id: 'ranks',
    numeral: 'I',
    index: '01',
    shortTitle: pt ? 'Graus' : 'Ranks',
    title: pt ? 'Graus de inscrição' : 'Ranks of Inscription',
    note: pt
      ? 'O grau indica a formação e a experiência. Até o aluno mais poderoso começa como Nib. A Mark, uma autorização à parte, determina o que ele pode fazer.'
      : 'Rank records training and experience. Even the most powerful student starts as a Nib. A separate Mark sets the limits of what they may do.',
    cards: [
      {
        id: 'nib',
        code: pt ? 'GRAU 01' : 'RANK 01',
        name: 'Nib',
        subtitle: pt ? 'Aprendiz' : 'Apprentice',
        asset: 'apocachynthion-rank-nib',
        accent: 'pearl',
        summary: pt
          ? 'Todo aluno começa aqui. Com supervisão, um Nib aprende a reconhecer sua Anchor, entrar no Dive e achar o caminho de volta. A formação costuma durar cinco anos lunares.'
          : 'Every student begins here. Under supervision, a Nib learns to recognize their Anchor, enter a Dive and find the way back. Training usually takes five Lunar Years.',
      },
      {
        id: 'quill',
        code: pt ? 'GRAU 02' : 'RANK 02',
        name: 'Quill',
        subtitle: pt ? 'Profissional certificado' : 'Certified practitioner',
        asset: 'apocachynthion-rank-quill',
        accent: 'aqua',
        summary: pt
          ? 'Quem passa no exame da Academia deixa de ser Nib e vira Quill. Com a Mark adequada, já pode trabalhar por conta própria. A maioria dos Redactors passa a carreira toda nesse grau.'
          : 'A Nib becomes a Quill by passing the Academy exam. With the appropriate Mark, a Quill can work independently. Most Redactors spend their careers at this rank.',
      },
      {
        id: 'stylus',
        code: pt ? 'GRAU 03' : 'RANK 03',
        name: 'Stylus',
        subtitle: pt ? 'Mestre de uma disciplina' : 'Master of a discipline',
        asset: 'apocachynthion-rank-stylus',
        accent: 'ivory',
        summary: pt
          ? 'O Conselho dos Volumes avalia o trabalho de um Quill e ouve colegas mais experientes. O título de Stylus reconhece anos de boas decisões. Quem também tem licença pra ensinar pode dirigir um curso da Academia.'
          : 'The Council of Volumes reviews a Quill’s work and hears from senior colleagues. It awards the rank for years of sound judgment. A Stylus with teaching credentials may lead an Academy program.',
      },
    ],
  },
  {
    id: 'marks',
    numeral: 'II',
    index: '02',
    shortTitle: 'Marks',
    title: pt ? 'Marks e selos de autorização' : 'Marks & Clearance Seals',
    note: pt
      ? 'A Mark diz o que um Redactor pode fazer hoje. Os limites dessa permissão se chamam Margins. O selo indica quem a concedeu. Sem uma Mark, o Redactor não pode atuar por conta própria.'
      : 'A Mark tells you what a Redactor may do today. Margins set limits on that permission. The Seal identifies who granted it. A Redactor with no Mark cannot practise independently.',
    cards: [
      {
        id: 'mark-1',
        code: 'MARK I',
        name: pt ? 'Mark 1 · Formação' : 'Mark 1 · Formation',
        subtitle: pt ? 'Prática supervisionada' : 'Supervised practice',
        asset: 'apocachynthion-mark-1',
        accent: 'pearl',
        summary: pt
          ? 'Com supervisão, o estudante pode usar a Common Quire, o conjunto básico de Folhas da Academia. Essa Mark também vale pra quem volta ao trabalho depois de uma lesão.'
          : 'A student can use the Common Quire under supervision. The Academy also uses this Mark when a practitioner returns to work after an injury.',
      },
      {
        id: 'mark-2',
        code: 'MARK II',
        name: pt ? 'Mark 2 · Atuação civil' : 'Mark 2 · Civic Practice',
        subtitle: pt ? 'Trabalho independente' : 'Independent work',
        asset: 'apocachynthion-mark-2',
        accent: 'aqua',
        summary: pt
          ? 'Dentro dos limites registrados, o Redactor pode aceitar contratos civis comuns e trabalhar em uma instituição civil.'
          : 'A Redactor can accept ordinary civilian contracts and work in a civic institution within the limits on file.',
      },
      {
        id: 'mark-3',
        code: 'MARK III',
        name: pt ? 'Mark 3 · Operações em campo' : 'Mark 3 · Operational Field',
        subtitle: pt ? 'Trabalho em campo' : 'Field service',
        asset: 'apocachynthion-mark-3',
        accent: 'aqua',
        summary: pt
          ? 'Autoriza o trabalho em condições instáveis, como o atendimento a emergências e o apoio militar.'
          : 'Covers work in unstable conditions, including emergency response and military support.',
      },
      {
        id: 'mark-4',
        code: 'MARK IV',
        name: pt ? 'Mark 4 · Profundidade e risco' : 'Mark 4 · Deep & Hazardous',
        subtitle: pt ? 'Trabalho de alto risco' : 'High-risk work',
        asset: 'apocachynthion-mark-4',
        accent: 'ivory',
        summary: pt
          ? 'Cobre Dives arriscados, trabalho em instalações perigosas e pesquisas de acesso restrito sob avaliação.'
          : 'Covers hazardous Dives, work on dangerous infrastructure and restricted research under review.',
      },
      {
        id: 'mark-5',
        code: 'MARK V',
        name: pt ? 'Mark 5 · Ação extraordinária' : 'Mark 5 · Extraordinary',
        subtitle: pt ? 'Poderes excepcionais' : 'Exceptional authority',
        asset: 'apocachynthion-mark-5',
        accent: 'ivory',
        summary: pt
          ? 'Reservada a crises que ameaçam sociedades inteiras. É a Mark regular mais alta e costuma exigir aprovação do Conselho.'
          : 'Reserved for crises that threaten whole societies. The Council usually has to approve this highest ordinary Mark.',
      },
      {
        id: 'mark-open',
        code: pt ? 'EMERGÊNCIA' : 'EMERGENCY',
        name: 'Open Mark',
        subtitle: pt ? 'Permissão temporária' : 'Temporary permission',
        asset: 'apocachynthion-mark-open',
        accent: 'lilac',
        summary: pt
          ? 'Uma autoridade pode ampliar a permissão do Redactor durante uma emergência específica. O grau e a Anchor continuam os mesmos.'
          : 'An authority can widen a Redactor’s permission for a particular emergency. Their Rank and Anchor stay the same.',
      },
    ],
  },
  {
    id: 'depth',
    numeral: 'III',
    index: '03',
    shortTitle: pt ? 'Profundidade' : 'Depth',
    title: pt ? 'Profundidade da Anchor e do Dive' : 'Anchor Depth vs. Dive Depth',
    note: pt
      ? 'A profundidade da Anchor diz de onde vem o dom do Redactor. A do Dive diz até onde ele desceu daquela vez. Quem tem uma Anchor rasa pode fazer um Dive profundo.'
      : 'Anchor Depth describes where a Redactor’s gift begins. Dive Depth describes how far they descend on a particular occasion. A Redactor with a Shallow Anchor can make a Deep Dive.',
    depthRows: [
      {
        band: 'Shallow',
        code: pt ? 'FAIXA 01' : 'BAND 01',
        accent: 'aqua',
        anchorAsset: 'apocachynthion-anchor-shallow',
        anchorTitle: pt ? 'Anchor rasa' : 'Shallow Anchor',
        anchorDetail: pt
          ? 'Um efeito específico, perto da superfície, como o desvio da luz ao passar pelo vidro.'
          : 'A specific effect close to the surface, such as the way light bends in glass.',
        diveAsset: 'apocachynthion-depth-shallow',
        diveTitle: pt ? 'Dive raso' : 'Shallow Dive',
        diveDetail: pt
          ? 'O Redactor fica perto da superfície. É aqui que John faz o primeiro exercício.'
          : 'The Redactor stays near the surface. John’s first exercise takes place here.',
      },
      {
        band: 'Deep',
        code: pt ? 'FAIXA 02' : 'BAND 02',
        accent: 'lilac',
        anchorAsset: 'apocachynthion-anchor-deep',
        anchorTitle: pt ? 'Anchor profunda' : 'Deep Anchor',
        anchorDetail: pt
          ? 'Uma família inteira de efeitos. A óptica, por exemplo, abrange tanto a reflexão quanto a refração.'
          : 'A whole family of effects. Optics, for instance, includes both reflection and refraction.',
        diveAsset: 'apocachynthion-depth-deep',
        diveTitle: pt ? 'Dive profundo' : 'Deep Dive',
        diveDetail: pt
          ? 'A pressão aumenta e voltar exige mais esforço. O Redactor pode acabar descendo além do que planejou.'
          : 'Pressure builds and returning takes more effort. A Redactor can slip below the depth they intended.',
      },
      {
        band: 'Abyssal',
        code: pt ? 'FAIXA 03' : 'BAND 03',
        accent: 'crimson',
        anchorAsset: 'apocachynthion-anchor-abyssal',
        anchorTitle: pt ? 'Anchor abissal' : 'Abyssal Anchor',
        anchorDetail: pt
          ? 'Um conceito fundamental, como a própria Luz. Mesmo quem está começando pode recorrer a ele sem descer até aqui.'
          : 'A fundamental concept such as Light itself. A beginner may draw on it without reaching this depth.',
        diveAsset: 'apocachynthion-depth-abyssal',
        diveTitle: pt ? 'Dive abissal' : 'Abyssal Dive',
        diveDetail: pt
          ? 'No fundo do Dive, até quem tem uma Anchor nessa faixa sente o peso do esforço.'
          : 'At the floor of the Dive, even a Redactor whose Anchor lies here feels the strain.',
      },
    ],
  },
  {
    id: 'reach',
    numeral: 'IV',
    index: '04',
    shortTitle: pt ? 'Alcance' : 'Reach',
    title: pt ? 'Símbolos de alcance' : 'Reach Notations',
    note: pt
      ? 'O alcance, ou Reach, mede até onde o Redactor consegue ir fora da sua Anchor. Ao fazer uma cadeira, John se vale do que sabe sobre metal, mesmo que móveis não sejam sua especialidade.'
      : 'Reach measures how far a Redactor can work outside their Anchor. When John makes a chair, he can draw on his feel for metal even though furniture lies outside his specialty.',
    cards: [
      {
        id: 'reach-bound',
        code: pt ? 'NÍVEL 01' : 'SPAN 01',
        name: pt ? 'Alcance restrito' : 'Bound Reach',
        subtitle: pt ? 'Dentro da Anchor' : 'Within the Anchor',
        asset: 'apocachynthion-reach-bound',
        accent: 'pearl',
        summary: pt
          ? 'O Redactor trabalha quase só na sua especialidade. Fora dela, até um objeto simples pode ser difícil de manter inteiro.'
          : 'The Redactor works almost entirely within their specialty. Even a simple unrelated object can be hard to hold together.',
      },
      {
        id: 'reach-near',
        code: pt ? 'NÍVEL 02' : 'SPAN 02',
        name: pt ? 'Alcance próximo' : 'Near Reach',
        subtitle: pt ? 'A um passo da Anchor' : 'One step away',
        asset: 'apocachynthion-reach-near',
        accent: 'pearl',
        summary: pt
          ? 'Já dá pra fazer tarefas conhecidas um pouco além da Anchor. Mesmo um objeto simples pode sair mal-acabado ou instável.'
          : 'Familiar tasks just outside the Anchor are possible. A simple object may come out rough or unstable.',
      },
      {
        id: 'reach-working',
        code: pt ? 'NÍVEL 03' : 'SPAN 03',
        name: pt ? 'Alcance prático' : 'Working Reach',
        subtitle: pt ? 'Objetos do dia a dia' : 'Everyday tools',
        asset: 'apocachynthion-reach-working',
        accent: 'aqua',
        summary: pt
          ? 'O Redactor consegue criar objetos úteis fora da sua especialidade, como uma caneta, um copo ou uma cadeira.'
          : 'The Redactor can make useful objects outside their specialty, such as a pen, a cup or a chair.',
      },
      {
        id: 'reach-wide',
        code: pt ? 'NÍVEL 04' : 'SPAN 04',
        name: pt ? 'Alcance amplo' : 'Wide Reach',
        subtitle: pt ? 'Espaço pra improvisar' : 'Room to improvise',
        asset: 'apocachynthion-reach-wide',
        accent: 'ivory',
        summary: pt
          ? 'O Redactor consegue improvisar bem longe da sua especialidade sem perder a conexão com a Anchor.'
          : 'The Redactor can improvise far outside their specialty while keeping a steady connection to their Anchor.',
      },
      {
        id: 'reach-unmoored',
        code: pt ? 'NÍVEL 05' : 'SPAN 05',
        name: pt ? 'Alcance sem amarras' : 'Unmoored Reach',
        subtitle: pt ? 'No limite' : 'At the limit',
        asset: 'apocachynthion-reach-unmoored',
        accent: 'crimson',
        summary: pt
          ? 'O Redactor pode ir tão longe que fica difícil manter o esforço. A instabilidade pode indicar Overreach, quando ele ultrapassa o próprio limite.'
          : 'A Redactor may reach so far that the effort becomes difficult to sustain. Instability here can signal Overreach.',
      },
    ],
  },
  {
    id: 'synchronization',
    numeral: 'V',
    index: '05',
    shortTitle: pt ? 'Sincronização' : 'Synchronization',
    title: pt ? 'Símbolos de sincronização' : 'Synchronization Notation',
    note: pt
      ? 'Esses símbolos mostram três maneiras de conectar Dives. Cada um indica o tipo de ligação. Saber se o Redactor voltou em segurança é outra questão.'
      : 'These symbols distinguish three ways Dives can be connected. Each records a relationship. Whether the Redactor returned safely is a separate question.',
    cards: syncRelations[pt ? 'pt-br' : 'en'].map(relation => ({
      ...relation,
      code: (pt ? 'RELAÇÃO ' : 'RELATION ') + relation.code,
    })),
  },
  {
    id: 'branches',
    numeral: 'VI',
    index: '06',
    shortTitle: pt ? 'Divisões' : 'Branches',
    title: pt ? 'Divisões da instituição' : 'Institutional Branches',
    note: pt
      ? 'A Margin protege os Redactors e fiscaliza a conduta deles. Três divisões repartem esse trabalho. Dentro dos Revisors, os Rubrics cuidam dos casos da Academia.'
      : 'The Margin protects Redactors and oversees their conduct. Three branches share this work. The Rubrics specialize in Academy cases within the Revisors.',
    cards: [
      {
        id: 'branch-margin',
        code: 'FIG. 01',
        name: pt ? 'Margin' : 'The Margin',
        subtitle: pt ? 'Proteção e fiscalização' : 'Protection and oversight',
        asset: 'apocachynthion-branch-margin',
        accent: 'pearl',
        summary: pt
          ? 'O Keeper of the Margin dirige a divisão. A equipe fiscaliza os limites da prática e protege os Redactors de pressões e ameaças.'
          : 'The Keeper of the Margin directs this work. The Margin enforces limits on practice and protects Redactors from coercion.',
      },
      {
        id: 'branch-concordance',
        code: 'FIG. 02',
        name: pt ? 'Concordance' : 'The Concordance',
        subtitle: pt ? 'Cadastro' : 'Registration',
        asset: 'apocachynthion-branch-concordance',
        accent: 'aqua',
        summary: pt
          ? 'Recebe avisos de novas habilidades, mantém os registros em dia e marca a primeira conversa com a Academia.'
          : 'Receives reports of new abilities, keeps records and arranges a first meeting with the Academy.',
      },
      {
        id: 'branch-penknives',
        code: 'FIG. 03',
        name: pt ? 'Penknives' : 'The Penknives',
        subtitle: pt ? 'Atendimento em campo' : 'Field response',
        asset: 'apocachynthion-branch-penknives',
        accent: 'pearl',
        summary: pt
          ? 'Podem ajudar um Redactor assustado durante a primeira manifestação ou controlar uma situação de risco.'
          : 'May help a frightened Redactor through a first manifestation or stabilize a dangerous situation.',
      },
      {
        id: 'branch-revisors',
        code: 'FIG. 04',
        name: pt ? 'Revisors' : 'The Revisors',
        subtitle: pt ? 'Investigação' : 'Investigation',
        asset: 'apocachynthion-branch-revisors',
        accent: 'ivory',
        summary: pt
          ? 'Reconstituem incidentes, reúnem provas e apresentam as conclusões à autoridade que vai decidir o caso.'
          : 'Reconstruct incidents, gather evidence and report findings to the authority responsible for a decision.',
      },
      {
        id: 'branch-rubrics',
        code: 'FIG. 05',
        name: pt ? 'Rubrics' : 'The Rubrics',
        subtitle: pt ? 'Disciplina na Academia' : 'Academy conduct',
        asset: 'apocachynthion-branch-rubrics-crimson',
        secondaryAsset: 'apocachynthion-branch-rubrics',
        secondaryLabel: pt ? 'Carimbo monocromático do arquivo' : 'Monochrome archival stamp',
        preserveColor: true,
        accent: 'crimson',
        summary: pt
          ? 'Os alunos os chamam de Canetas Vermelhas. Esses Revisors cuidam da disciplina dos estudantes e investigam o que acontece dentro da Academia.'
          : 'Students call them the Red Pens. These specialist Revisors handle student discipline and investigate incidents on Academy grounds.',
      },
    ],
  },
];

export const bookPlates = { en: bookPlatesFor(false), 'pt-br': bookPlatesFor(true) };
