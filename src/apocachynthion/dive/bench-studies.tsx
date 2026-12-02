import { useLocale } from '../../site';

export function LessonScope() {
  const pt = useLocale() === 'pt-br';
  return <aside className="lesson-scope" aria-labelledby="lesson-scope-heading">
    <div>
      <h4 id="lesson-scope-heading">{pt ? 'Por que começar com um martelo?' : 'Why start with a hammer?'}</h4>
      <p>{pt
        ? 'O martelo de John é só um exemplo do que a Redactory permite. Diante de um rio, um Redactor poderia imaginar uma ponte, mudar o curso da água ou até encurtar a distância entre as margens.'
        : 'John’s hammer is one example of what Redactory allows. Faced with a river, a Redactor might imagine building a bridge, turning the water aside, or even shortening the distance between the banks.'}</p>
      <p>{pt
        ? 'Imaginar a travessia é a parte fácil. Para realizá-la, o Redactor precisa encontrar um caminho que a realidade permita e conseguir sustentá-lo. Entram aí o que ele conhece, a escala da mudança e o tempo que ela precisa durar. O exercício de John começa com algo que cabe em uma das mãos.'
        : 'Imagining the crossing is the easy part. To make it happen, the Redactor has to find a way reality allows and be able to sustain it. What they understand, how much they change, and for how long all matter. John’s exercise starts with something he can hold in one hand.'}</p>
    </div>
    <figure>
      <svg viewBox="0 0 340 168" aria-hidden="true" fill="none" stroke="currentColor" strokeLinejoin="round">
        <g opacity=".42"><path d="m0 83 22-6 23 4 14 13-7 10 11 16-8 15M340 85l-29-10-22 10-9 13 6 11-13 28M1 92l29-6 14 6m-38 6 20-4m313 3-31-9-15 10m40 4-19-5"/>
        <path d="M61 127q25-6 51 0t51 0m11 6q24-6 50 0t49 0M82 141q25-6 51 0t51 0m24 3 30-1"/></g>
        <path d="M28 80h285v7H28z" fill="#35454b"/>
        <path d="m39 80 35-37h188l40 37m-263 0 36-33h185l35 33M74 43v37l33-37 30 37 31-37 31 37 32-37 31 37V43M107 43v37m30-37v37m31-37v37m31-37v37m32-37v37" />
        <path d="M40 87v8h14v-8m233 0v8h15v-8" fill="#637476"/>
        <path opacity=".55" d="M55 109h229m-229-4v8m229-8v8" strokeDasharray="3 3"/>
      </svg>
      <figcaption>{pt ? 'Para fazer a ponte, é preciso vencer o vão. Para atravessá-la, a estrutura também precisa suportar peso.' : 'A bridge has to span the gap. To carry someone across, it also has to bear their weight.'}</figcaption>
    </figure>
  </aside>;
}
