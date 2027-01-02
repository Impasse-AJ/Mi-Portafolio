import { Fragment, useRef } from 'react';
import { PERSONAL_INFO } from '../data.ts';
import Marea from './inicios/Marea.tsx';
import Mosaico from './inicios/Mosaico.tsx';
import RayosX from './inicios/RayosX.tsx';
import Ritmo from './inicios/Ritmo.tsx';

const TITLE = `Hola, soy ${PERSONAL_INFO.name}`;

export default function Inicio({ onOpenCV, option }: { onOpenCV: () => void; option: string }) {
  const title = useRef<HTMLHeadingElement>(null);
  const text = (
    <>
      {option === 'ritmo' ? (
        <h1 ref={title} aria-label={TITLE}>
          {TITLE.split(' ').map((word, i) => <Fragment key={i}>{i > 0 && ' '}<span className="word" aria-hidden="true">{[...word].map((letter, k) => <span key={k} data-letter="">{letter}</span>)}</span></Fragment>)}
        </h1>
      ) : <h1>{TITLE}</h1>}
      <p>Desarrollador full stack en Madrid. Hago aplicaciones completas y las pongo a funcionar en mi propio servidor. Busco un puesto junior.</p>
      <div className="actions">
        <a className="button" href="#proyectos">Ver proyectos</a>
        <button type="button" className="link" onClick={onOpenCV}>Ver CV</button>
      </div>
    </>
  );
  return (
    <section id="inicio" className="desk hero" data-option={option}>
      {option === 'rayos' ? <RayosX>{text}</RayosX> : (
        <>
          <div className="wrap hero-text">{text}</div>
          {option === 'mosaico' ? <Mosaico /> : option === 'ritmo' ? <Ritmo title={title} /> : <Marea />}
        </>
      )}
    </section>
  );
}
