import {useLocale} from '../../site';
import deepAnchor from './notation/anchor-deep.svg?url';

type Moment = 'planned' | 'slipped' | 'recovering' | 'unable';

function DescentDrawing({moment}: {moment: Moment}) {
  const pt = useLocale() === 'pt-br';
  const y = moment === 'slipped' ? 122 : 75;
  const position = {
    planned: pt ? 'Onde quer ficar' : 'Where they plan to stay',
    slipped: pt ? 'Onde foi parar' : 'Where they end up',
    recovering: pt ? 'De volta ao ponto inicial' : 'Back where they started',
    unable: pt ? 'Ainda aqui' : 'Still here',
  };
  return <svg className="descent-drawing" viewBox="0 0 290 235" aria-hidden="true">
    <path d="M12 40Q48 35 83 39T156 39T226 38T278 39" fill="none" stroke="#b8c8ca"/>
    <text x="14" y="28">{pt ? 'Superfície' : 'Surface'}</text>
    <path d={`M89 ${y}V168`} stroke="#d3d9d6" strokeWidth="2"/>
    <image href={deepAnchor} x="55" y="164" width="68" height="68"/>
    <text x="126" y="204">{pt ? 'Anchor de Metal' : 'Metal Anchor'}</text>
    {moment === 'unable' && <text x="102" y="139">Anchor Line</text>}
    {moment === 'slipped' && <g>
      <circle cx="89" cy="75" r="6" stroke="currentColor" fill="none" strokeDasharray="2 3"/>
      <path d="M78 77Q51 93 75 115m-8-2 8 2-1-8" className="descent-motion"/>
    </g>}
    {moment === 'recovering' && <path d="M79 125Q50 102 77 81m-9 1 9-1-2 8" className="descent-motion"/>}
    {moment === 'unable' && <path d="M80 72q-8-9-6-18m-4 6 4-6 3 6" className="descent-motion" strokeDasharray="3 3"/>}
    <circle cx="89" cy={y} r="6" fill="#f5f5f5"/>
    <text x="103" y={y+5}>{position[moment]}</text>
  </svg>;
}

export function DescentStudy({drowning=false}: {drowning?:boolean}) {
  const pt = useLocale() === 'pt-br';
  const t = (en:string,br:string) => pt ? br : en;
  if (drowning) return <>
    <p>{t('Imagine another student who stays near the surface throughout the exercise. When the exercise ends, they try to rise and leave the Dive. They can’t do it on their own. That loss of the ability to come back up is called Drowning.', 'Imagine outro aluno que passa o exercício inteiro perto da superfície. Quando o exercício termina, tenta subir e sair do Dive. Não consegue fazer isso sozinho. Essa perda da capacidade de voltar por conta própria se chama Drowning.')}</p>
    <figure className="descent-case"><DescentDrawing moment="unable"/><figcaption>
      <h4>{t('The student tries to rise. The dot stays put.', 'O aluno tenta subir. O ponto continua no mesmo lugar.')}</h4>
      <p>{t('The dotted arrow shows the movement they are trying to make. Look below the dot: the solid line still joins the student to Metal, their Anchor. That connection helps them find their bearings, but it can’t pull them to the surface.', 'A seta pontilhada mostra o movimento que ele tenta fazer. Abaixo do ponto, a linha contínua ainda liga o aluno ao Metal, sua Anchor. Essa ligação o ajuda a se orientar, mas não o puxa de volta à superfície.')}</p>
    </figcaption></figure>
  </>;
  const scenes = [
    [t('Choose a stopping point','Escolher onde ficar'),t('The student settles near the surface. The dot marks their attention in the Dive.','O aluno se detém perto da superfície. O ponto marca onde está sua atenção no Dive.')],
    [t('Slip past it','Descer sem querer'),t('They mean to stay there, but drift deeper. The empty circle marks the spot they meant to hold.','Ele quer ficar ali, mas desce sem querer. O círculo vazio marca onde pretendia ficar.')],
    [t('Find the way back','Encontrar o caminho de volta'),t('In this example the student catches the slip, regains control and rises back to the intended level.','Neste exemplo, o aluno percebe que desceu, recupera o controle e sobe até onde queria ficar.')],
  ];
  return <><p>{t('Imagine a student who wants to stay near the surface but begins to drift deeper. This is Sinking. Follow the white dot through the three drawings. The Metal Anchor stays in the same place below them.', 'Imagine um aluno que quer ficar perto da superfície, mas começa a descer sem querer. Essa descida é Sinking. Acompanhe o ponto branco nos três desenhos. A Anchor de Metal permanece no mesmo lugar, abaixo dele.')}</p>
    <div className="descent-sequence">{(['planned','slipped','recovering'] as const).map((moment,i)=><figure key={moment}>
      <DescentDrawing moment={moment}/><figcaption><h4>{scenes[i][0]}</h4><p>{scenes[i][1]}</p></figcaption>
    </figure>)}</div></>;
}
