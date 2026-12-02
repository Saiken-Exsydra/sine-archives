import { DescentStudy } from './descent-study';
import { LessonScope } from './bench-studies';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useLocale } from '../../site';
import { Study } from './study-diagrams';
import { reachRatings } from './expanded-copy';
import { ReleaseLesson } from './core-lessons';
import { lessonCopy } from './lesson-copy';
import { HammerSpecimen } from './specimens';
import './lessons.css';
import './curriculum.css';
import './john.css';

const assets = import.meta.glob('./notation/*.svg', { eager: true, import: 'default', query: '?url' }) as Record<string,string>;
function Mark({name}: {name:string}) {
  return <img className="john-mark" alt="" src={assets['./notation/'+name+'.svg']} />;
}
function useWords() {
  const pt = useLocale() === 'pt-br';
  return (en:string, br:string) => pt ? br : en;
}
function Passage({id,title,children,chapter}: {id:string;title:string;children:ReactNode;chapter?:string}) {
  return <section className="john-passage" data-dive-lesson={id} data-dive-chapter={chapter}>
    <h3 tabIndex={-1}>{title}</h3>{children}
  </section>;
}
function useScrollBeat(){
  const ref=useRef<HTMLDivElement>(null), [step,setStep]=useState(0);
  useLayoutEffect(()=>{const el=ref.current!,room=el.closest('.academy-room')!;
    const update=()=>{const line=room.getBoundingClientRect().top+room.clientHeight*.67;
      const blocks=Array.from(el.querySelectorAll('.john-beat'));setStep(Math.max(0,blocks.filter(b=>b.getBoundingClientRect().top<=line).length-1));};
    update();room.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);
    return ()=>{room.removeEventListener('scroll',update);window.removeEventListener('resize',update);};},[]);
  return {ref,step};
}
function RouteWalk() {
  const t=useWords(), {ref,step}=useScrollBeat();
  const beats=[
    [t('Intention','Intenção'),t('The task is to make a hammer. John pictures a head heavy enough to drive a nail and a handle he can grip.','A tarefa é criar um martelo. John imagina uma cabeça pesada o bastante para cravar um prego e um cabo que caiba na mão.')],
    [t('Recognition','Reconhecimento'),t('John turns his attention inward. Metal feels familiar. In the Dive he recognizes relationships that could give the head and handle their shape.','John volta a atenção para dentro. O metal lhe é familiar. No Dive, ele reconhece relações que podem dar forma à cabeça e ao cabo.')],
    [t('Establishing a route','Traçando uma rota'),t('He connects what he knows about metal to the particular form he wants. That connection through the Dive is a route.','Ele liga o que conhece do metal à forma que deseja. Essa ligação que estabelece pelo Dive é uma rota.')],
    [t('Stabilization','Estabilização'),t('At first the connection slips. John concentrates until he can hold the whole shape together. With practice this can feel as natural as using a familiar muscle.','De início, a ligação escapa. John se concentra até conseguir sustentar a forma inteira. Com prática, isso pode se tornar tão natural quanto mover um músculo conhecido.')],
    [t('Expression','Expressão'),t('A solid hammer rests in his hand. It has weight, a head and a handle. John has successfully redacted.','Um martelo sólido repousa em sua mão. Tem peso, cabeça e cabo. John conseguiu realizar seu primeiro exercício de Redactory.')]
  ];
  return <div ref={ref} className="john-walk"><figure className="john-instrument">
    <figcaption>{t('In the classroom','Na sala de aula')}</figcaption>
    <HammerSpecimen struck={false} released={false} dependent before={step<4} showRoute={false}/>
    <figcaption>{t('In the Dive','No Dive')} · {beats[step][0]}</figcaption>
    <svg viewBox="0 0 320 85" aria-hidden="true"><circle cx="27" cy="42" r="5" fill="currentColor"/>
    {step>0 && <path d="M254 37q7-15 19-16h8l4 4h10v9h-14v25h-7V33q-9-5-20 4z" fill="none" stroke="currentColor"/>}
    {step>1 && <path d="M35 42c80-39 130 32 220-8" fill="none" stroke="currentColor" strokeDasharray={step===2?'4 6':undefined}/>}</svg>
    </figure><div>{beats.map(([heading,body])=><div className="john-beat" key={heading}><h4>{heading}</h4><p>{body}</p></div>)}</div></div>;
}
export function JohnDive() {
 const t=useWords();
 return <article className="john-dive">
 <Passage id="redactory" title={t('John’s first exercise','O primeiro exercício de John')}>
 <p>{t('John is new to the Academy. His task is to make a hammer. He can bring one into his hand by working with the relationships that give metal its shape. That practice is called Redactory. Someone who uses it is a Redactor.','John acaba de entrar na Academia. Sua tarefa é criar um martelo. Ele pode fazer o martelo aparecer em sua mão ao trabalhar com as relações que dão forma ao metal. Essa prática se chama Redactory. Quem a pratica é um Redactor.')}</p>
 <div className="john-id"><Mark name="master"/><div><small>Apocachynthion</small><strong>John</strong>{t('Newly inscribed student','Aluno recém-inscrito')}</div></div>
 <LessonScope/>
 <details className="john-contents"><summary>{t('Inside this lesson','Nesta lição')}</summary><nav>{[
 ['routing',t('How John makes the hammer','Como John cria o martelo')],['anchor-line',t('John’s Anchor','A Anchor de John')],['anchor-depth',t('Two different depths','Duas profundidades')],['reach',t('Working beyond familiar ground','Trabalhar com o que é menos familiar')],['release',t('What survives release?', 'O que persiste após a liberação?')],['overreach',t('Limits and return','Limites e retorno')]
 ].map(([id,title])=><a key={id} href={'#/systems/redactory?section=dive&lesson='+id} data-academy-section={id}>{title}</a>)}</nav></details></Passage>
 <Passage id="entering" chapter="entry" title={t('Make a hammer','Criar um martelo')}>
 <HammerSpecimen struck={false} released={false} dependent showRoute={false}/>
 <p>{t('John stands at the workbench. To carry out the assignment he enters the Dive, turning his awareness toward the relationships beneath what he sees. His body stays in the classroom. The water around this lesson is a way to picture that inward descent.','John está diante da bancada. Para cumprir a tarefa, entra no Dive e volta sua atenção para as relações que sustentam o que vê. Seu corpo permanece na sala. A água ao redor desta lição ajuda a imaginar essa descida interior.')}</p></Passage>
 <Passage id="perception" title={t('Finding a way in','Encontrando um caminho')}><p>{t('One student might see geometry. Another might feel pressure, recognize a function, or simply know which relationships fit together. What matters to John is recognizing a way to make this particular hammer.','Um aluno pode ver formas geométricas. Outro pode sentir pressão, reconhecer uma função ou simplesmente saber quais relações se encaixam. Para John, o que importa é reconhecer um caminho para fazer esse martelo.')}</p></Passage>
 <Passage id="routing" title={t('From intention to reality','Da intenção à realidade')}><RouteWalk/></Passage>
 <Later/>
 </article>;
}


function Later(){
 const t=useWords(), locale=useLocale();
 const bands=['Shallow','Deep','Abyssal'];
 return <>
 <Passage id="anchor-line" title={t('John’s Anchor is Metal','A Anchor de John é Metal')}>
 <p>{t('An Anchor is the concept a Redactor works with most naturally. For John, that concept is Metal. That’s why he makes his hammer out of metal.','A Anchor é o conceito com que um Redactor trabalha com mais naturalidade. Para John, esse conceito é o Metal. Por isso ele faz seu martelo de metal.')}</p>
 <div className="john-id"><Mark name="anchor-deep"/><div>John<strong>Metal</strong>Anchor</div></div></Passage>
 <Passage id="anchors" title={t('Other types of Anchor','Outros tipos de Anchor')}><div className="john-studies">
 {(['thermal','refraction','impact','metal'] as const).map((k,i)=><figure key={k}>{k==='thermal'?<svg viewBox="0 0 280 112" aria-hidden="true"><path d="M25 47h230v22H25z" stroke="currentColor" fill="none"/><path d="M140 58H45l8-4m-8 4 8 4m87-4h94l-8-4m8 4-8 4" stroke="currentColor" fill="none"/></svg>:<Study kind={k}/>}<figcaption>{[t('Thermal Diffusion · Heat spreads outward from a warm spot.','Difusão Térmica · O calor se espalha a partir de um ponto aquecido.'),t('Refraction · A beam bends as it enters another material.','Refração · A luz muda de direção ao entrar em outro material.'),t('Impact Distribution · A blow spreads through a structure.','Distribuição de Impacto · Uma batida se distribui pela estrutura.'),t('Cold Shaping · Metal takes a bend without heating.','Conformação a frio · O metal se dobra sem aquecimento.')][i]}</figcaption></figure>)}</div></Passage>
 <Passage id="depth" chapter="strata" title={t('What makes an Anchor deep?', 'O que é a profundidade de uma Anchor?')}>
   <div className="john-tea">
     <svg viewBox="0 0 140 110" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
       <path d="M19 53h79l-5 32q-3 13-19 13H46q-18 0-22-15zM98 58h11q18 0 12 13-4 10-26 10M12 101h97"/>
       <path d="m64 53 28-40q2-4 6-2t1 7L76 53M40 43q8-8 2-14t2-14M54 42q7-7 3-12" />
     </svg>
     <p>{t('Leave a metal spoon in hot tea and soon the handle feels warm. That one moment can help you read an Anchor mark. Its depth tells you what comes naturally to a Redactor: a particular change, the rules behind changes like it, or a basic idea those rules depend on.', 'Deixe uma colher de metal no chá quente. Daqui a pouco, até o cabo fica morno. Essa cena ajuda a entender a profundidade de uma Anchor. Ela indica o que o Redactor compreende por instinto: uma mudança específica, as regras por trás de mudanças desse tipo ou uma ideia básica da qual essas regras dependem.')}</p>
   </div>
   <p>{t('Look just below each anchor. The little drop of ink sits lower from left to right.', 'Observe a parte de baixo de cada âncora. Da esquerda para a direita, a gotinha de tinta aparece cada vez mais embaixo.')}</p>
   <div className="john-anchor-plate">
     {bands.map(band => <figure key={band}><Mark name={'anchor-'+band.toLowerCase()}/><figcaption>{band}</figcaption></figure>)}
   </div>
   <div className="john-anchor-examples">
     {[
       ['Shallow', t('Why does the handle warm up?', 'Por que o cabo esquenta?'), t('Heat spreads along the spoon, from the hot end toward the cooler handle. A Thermal Diffusion Anchor gives a Redactor a feel for that particular change.', 'O calor se espalha pela colher, da ponta quente até o cabo mais frio. Quem tem Difusão Térmica como Anchor entende por instinto essa mudança específica.')],
       ['Deep', t('Where does the warmth go?', 'Para onde vai o calor?'), t('The tea cools as the spoon and cup warm up. Thermodynamics connects those changes and explains how energy moves between all three.', 'O chá esfria enquanto a colher e a xícara esquentam. A Termodinâmica liga essas mudanças e explica como a energia passa de um para o outro.')],
       ['Abyssal', t('What makes one thing hotter than another?', 'O que torna uma coisa mais quente que outra?'), t('To even ask which is hotter, the tea or the spoon, you need the idea of temperature. Temperature is the Anchor here: a concept the whole explanation rests on.', 'Para comparar o chá com a colher e dizer qual está mais quente, você já precisa da ideia de temperatura. Aqui, a Anchor é a própria Temperatura, um conceito que sustenta toda a explicação.')]
     ].map(([band, question, answer]) => <div key={band}><small>{band}</small><h4>{question}</h4><p>{answer}</p></div>)}
   </div>
   <p>{t('Now read John’s mark again. His drop sits in the middle. Metal is his Deep Anchor. The mark belongs to Metal wherever John happens to be working in the Dive.', 'Agora volte ao símbolo de John. A gota está no meio. Metal é sua Anchor Deep. Essa marca pertence ao Metal, qualquer que seja a profundidade em que John esteja trabalhando no Dive.')}</p>
 </Passage>
 <Passage id="anchor-depth" title={t('Where was John during the exercise?','Onde estava John durante o exercício?')}><p>{t('Dive Depth tells us how far John descended on this occasion. To make the hammer he only needed to work near the surface, in Shallow. Metal’s own depth is fixed at Deep. The line between them is his Anchor Line. John can still draw on his feel for metal from up here.','Dive Depth é a profundidade que John alcançou naquela sessão. Para criar o martelo, bastou ficar perto da superfície, na faixa Shallow. A profundidade do Metal é fixa, na faixa Deep. A linha que liga John ao Metal é a Anchor Line. Mesmo perto da superfície, ele pode se guiar pelo que sabe do metal por instinto.')}</p>
 <div className="john-section-drawing">{bands.map((b,i)=><div className="john-layer" key={b}><span><Mark name={'depth-notation-'+b.toLowerCase()}/>{b} Dive</span><span className="john-station">{i===0?<><b>●</b> John</>:i===1?<><Mark name="anchor-deep"/> Metal</>:null}</span></div>)}</div><p>{t('Follow the vertical line from John to Metal. Ending the hammer route leaves this connection intact.','Siga a linha vertical de John até o Metal. Encerrar a rota do martelo preserva essa ligação.')}</p></Passage>
 <Passage id="reach" title={t('The same hammer in someone else’s hands','O mesmo martelo nas mãos de outra pessoa')}><p>{t('Imagine two students making the same metal hammer in Shallow. John knows metal by instinct. The other student’s Anchor is Thermal Diffusion. They have a feel for how heat spreads, so shaping metal may take them further from familiar ground.', 'Imagine dois alunos criando o mesmo martelo de metal na faixa Shallow. John conhece o metal por instinto. O outro aluno tem Difusão Térmica como Anchor. Ele entende como o calor se espalha. Dar forma ao metal pode exigir que ele se afaste mais do que conhece.')}</p>
 <p>{t('Reach describes how far someone can work beyond the guidance of their Anchor. The five marks below show degrees of that ability. Making one hammer tells us too little to assign either student a rating.', 'Reach indica até onde alguém consegue trabalhar além do que sua Anchor ajuda a entender. As cinco marcas abaixo representam graus dessa capacidade. Fazer um martelo é pouco para determinar o grau de cada aluno.')}</p>
 <div className="john-symbols">{reachRatings.map(r=><figure key={r.label.en}><Mark name={'reach-notation-'+r.label.en.toLowerCase()}/><figcaption><b>{r.label[locale]}</b><br/>{r.explanation[locale]}</figcaption></figure>)}</div></Passage>
 <Passage id="depth-reach" title={t('What if the hammer were wooden?', 'E se o martelo fosse de madeira?')}><Combined/></Passage>
 <ReleaseLesson text={lessonCopy[locale].release}/>
 <Passage id="direct-nail" title={t('Where John stands', 'Em que etapa John está?')}>
   <p>{t('John has made one hammer. He is still learning to do it reliably. His rank, Nib, marks that stage of training. The Academy’s three ranks trace how a practitioner gains independence.', 'John já fez um martelo. Ainda está aprendendo a repetir o feito com segurança. Nib é o grau que identifica essa etapa da formação. Os três graus da Academia mostram como o praticante ganha autonomia.')}</p>
   <div className="john-ranks">
     {[
       ['Nib',t('John’s rank · In training','Grau de John · Em formação')],
       ['Quill',t('Independent practice','Prática autônoma')],
       ['Stylus',t('Mastery through practice','Domínio pela prática')],
     ].map(([rank,description]) => <figure key={rank}>
       <Mark name={'rank-'+rank.toLowerCase()}/>
       <figcaption><strong>{rank}</strong><span>{description}</span></figcaption>
     </figure>)}
   </div>
   <p className="john-rank-next">{t('With training, John may descend to Metal’s own depth. The Academy calls this Anchor Attainment. With more practice, he may learn to take a temporary point of support with him when he goes deeper still. This is called Anchor Displacement. Metal itself stays at its original depth.', 'Com treino, John poderá descer até a profundidade do próprio Metal. A Academia chama isso de Anchor Attainment. Mais adiante, ele pode aprender a levar consigo um ponto de apoio temporário ao descer ainda mais. Essa habilidade se chama Anchor Displacement. O Metal permanece na profundidade de origem.')}</p>
 </Passage>
 <Passage id="overreach" chapter="limits" title={t('When should he stop?','Quando é hora de parar?')}><p>{t('John can hold one hammer. What if he had to hold a whole rack of them for an hour? He would still be working with metal, but the load could exceed what he can control. That is Overreach. During a descent, a student also needs to be able to stay at the intended depth and find their way back up.', 'John consegue sustentar um martelo. E se tivesse de sustentar uma prateleira inteira deles durante uma hora? Ainda estaria trabalhando com metal, mas o esforço poderia ultrapassar seu controle. Isso é Overreach. Durante a descida, o aluno também precisa conseguir ficar na profundidade desejada e encontrar o caminho de volta à superfície.')}</p></Passage>
 <Passage id="sinking" title="Sinking"><DescentStudy/></Passage>
 <Passage id="drowning" title="Drowning"><DescentStudy drowning/></Passage>
 <Passage id="unknown" title={t('What the lesson leaves open','O que a lição deixa em aberto')}><p>{t('John now knows one way to make a hammer. The Academy studies which relationships produce the same result each time. It uses the Index Theorem to measure those relationships and teach students how to work with them. What the Dive ultimately is remains an open question.','John agora conhece uma maneira de criar um martelo. A Academia estuda quais relações produzem o mesmo resultado a cada tentativa. Ela usa o Index Theorem para medir essas relações e ensinar os alunos a trabalhar com elas. A natureza última do Dive continua em aberto.')}</p><a href="#/systems/redactory/library">{t('The Library','A Biblioteca')}</a><a href="#/systems/redactory/instruments">{t('Explore the Instruments','Explorar os Instrumentos')}</a></Passage></>;
}
function Combined(){
 const t=useWords();
 const [wood,setWood]=useState(false), [deeper,setDeeper]=useState(false);
 const material=wood?t('Wood','Madeira'):'Metal';
 const johnY=deeper?115:45;
 const hammerX=wood?84:51;
 return <><p>{t('John knows how a metal hammer takes shape. Imagine the same tool made of wood. The shape is familiar, but Metal offers less guidance about wood. Try changing just the material and watch the space between John and the hammer.', 'John entende como um martelo de metal ganha forma. Imagine a mesma ferramenta feita de madeira. A forma é familiar, mas sua Anchor de Metal o orienta menos quando ele trabalha com madeira. Troque só o material e observe o espaço entre John e o martelo.')}</p>
 <div className="hammer-atlas">
   <div className="atlas-choices">
     <fieldset><legend>{t('Material of the hammer','Material do martelo')}</legend>
       {[false,true].map(value=><label key={String(value)}><input type="radio" name="hammer-material" checked={wood===value} onChange={()=>setWood(value)}/>{value?t('Wood','Madeira'):'Metal'}</label>)}
     </fieldset>
     <fieldset><legend>{t('What to study','O que investigar')}</legend>
       {[false,true].map(value=><label key={String(value)}><input type="radio" name="hammer-inquiry" checked={deeper===value} onChange={()=>setDeeper(value)}/>{value?t('How it withstands a blow','Como resiste à batida'):t('The tool’s shape','A forma da ferramenta')}</label>)}
     </fieldset>
   </div>
   <figure className="atlas-figure"><div className="atlas-chart">
     <div className="atlas-bands">{['Shallow','Deep','Abyssal'].map(band=><div key={band}><Mark name={'depth-notation-'+band.toLowerCase()}/><span>{band}</span></div>)}</div>
     <div className="atlas-water">
       <svg className="atlas-lines" viewBox="0 0 100 270" preserveAspectRatio="none" aria-hidden="true">
         <path d={'M17 '+johnY+'V137'} stroke="currentColor" vectorEffect="non-scaling-stroke"/>
         <path d={'M17 '+johnY+'H'+hammerX} stroke="currentColor" strokeDasharray="3 5" vectorEffect="non-scaling-stroke"/>
       </svg>
       <div className="atlas-john" style={{top:johnY}}><span>John</span></div>
       <div className="atlas-native"><Mark name="anchor-deep"/><span>Metal</span></div>
       <div className="atlas-tool" style={{top:johnY,left:hammerX+'%'}}>
         <svg viewBox="0 0 42 47" aria-hidden="true"><path d="M3 17Q8 5 18 5h6l3 3h5l2-2h6v10h-6l-2-2h-7l-1 3-1 25h-7l1-26q-6-4-14 1Z" fill={wood?'#caa887':'#c5cece'} stroke="currentColor"/></svg><span>{material}</span>
       </div>
     </div>
   </div><figcaption className="atlas-key"><span><i/>{t('Anchor Line · John to his Metal Anchor','Anchor Line · de John à sua Anchor de Metal')}</span><span><i/>{t('Reach · John to the task','Reach · de John à tarefa')}</span></figcaption></figure>
   <div className="atlas-reading"><h4>{t('Follow the two lines','Acompanhe as duas linhas')}</h4>
     <p>{t('The solid line joins John to Metal. He made the hammer in Shallow. Select “How it withstands a blow” to explore a different question in Deep. His Anchor stays in place.', 'A linha contínua liga John ao Metal. Ele fez o martelo em Shallow. Selecione “Como resiste à batida” para explorar outra questão na faixa Deep. Sua Anchor permanece no mesmo lugar.')}</p>
     <p>{t('The dotted line shows how far the task takes him from familiar work. A wooden hammer stretches that line at either depth.', 'A linha pontilhada mostra o quanto a tarefa se afasta do que John conhece. Um martelo de madeira alonga essa linha em qualquer uma das duas profundidades.')}</p>
   </div>
   <span className="atlas-announcement" aria-live="polite">{deeper?'Deep':'Shallow'} · {material} · {wood?t('Farther from Metal','Mais distante do Metal'):t('Close to Metal','Perto do Metal')}</span>
 </div></>;
}
