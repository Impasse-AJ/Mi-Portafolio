import { PERSONAL_INFO } from '../data.ts';
import Circuito from './juegos/Circuito.tsx';

export default function Inicio({ onOpenCV }: { onOpenCV: () => void }) {
  return (
    <section id="inicio" className="desk">
      <div className="wrap hero">
        <div className="hero-text">
          <h1>Hola, soy {PERSONAL_INFO.name}</h1>
          <p>Desarrollador full stack en Madrid. Hago aplicaciones completas y las pongo a funcionar en mi propio servidor. Busco un puesto junior.</p>
          <div className="actions">
            <a className="button" href="#proyectos">Ver proyectos</a>
            <button type="button" className="link" onClick={onOpenCV}>Ver CV</button>
          </div>
        </div>
        <Circuito />
      </div>
    </section>
  );
}
