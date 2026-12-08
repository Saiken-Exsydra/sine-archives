import { useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Field, Sculpture, type Study } from './geometry';
import { Atlas } from '../../src/infinite-index/atlas';
import { StudyAtlas } from './study-atlas';
import { MotionProvider } from '../../src/motion/system';
import { LanguageSelector, useLocale } from '../../src/site';
import logo from '../../src/art/SiNE-Principal-Logo.svg';
import '../../src/styles.css';
import '../../src/grand-index/pearl-interaction.css';
import './study.css';

function App() {
  const requested = new URLSearchParams(location.search).get('study');
  const study: Study = requested === 'leaves' || requested === 'tide' ? requested : 'fold';
  const locale = useLocale(), pt = locale === 'pt-br';
  const base = '/?lang=' + locale;
  useLayoutEffect(() => { document.documentElement.lang = locale; }, [locale]);
  if (requested === 'nacre') return <Atlas/>;
  if (requested === 'engraving' || requested === 'section') return <StudyAtlas edition={requested}/>;
  return <div className={'plate ' + study}>
    <Field study={study}/>
    <header className="masthead"><a href={base + '#/'} className="wordmark" aria-label="SiNE Archives">
      <img src={logo} alt=""/></a><LanguageSelector/></header>
    <main className="composition">
      <div className="inscription"><a href={base + '#archive-index'}>{pt ? 'Grande índice' : 'Grand Index'}</a><i>/</i>{pt ? 'Sistemas' : 'Systems'}</div>
      <h1>{pt ? 'O Índice' : 'The Infinite'} <em>{pt ? 'Infinito' : 'Index'}</em></h1>
      <Sculpture study={study}/>
      <nav aria-label={pt ? 'Sistemas' : 'Systems'}>{['Redactory','Divination','Bloom'].map((name,i) =>
        <a key={name} href={base+'#/systems/'+name.toLowerCase()} className={'entry e'+i+' pearl-interaction'}>
          <span className="verb">{(pt ? ['Rotear','Fundir','Enraizar'] : ['Route','Fuse','Root'])[i]}</span>
          <span className="name pearl-text">{name}</span><span className="arrow" aria-hidden="true">↗</span>
        </a>)}</nav>
    </main>
  </div>;
}
createRoot(document.getElementById('root')!).render(<MotionProvider><App/></MotionProvider>);
