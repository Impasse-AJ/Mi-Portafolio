import { PERSONAL_INFO } from '../data.ts';
import Consola from './inicios/Consola.tsx';
import Disco from './inicios/Disco.tsx';
import Salto from './inicios/Salto.tsx';

export default function Inicio({ onOpenCV, option }: { onOpenCV: () => void; option: string }) {
  return (
    <section id="inicio" className="desk hero">
      <div className="wrap hero-text">
        <h1>Hola, soy {PERSONAL_INFO.name}</h1>
        <p>Desarrollador full stack en Madrid. Hago aplicaciones completas y las pongo a funcionar en mi propio servidor. Busco un puesto junior.</p>
        <div className="actions">
          <a className="button" href="#proyectos">Ver proyectos</a>
          <button type="button" className="link" onClick={onOpenCV}>Ver CV</button>
        </div>
      </div>
      {option === 'consola' ? <Consola onOpenCV={onOpenCV} /> : option === 'salto' ? <Salto /> : <Disco />}
    </section>
  );
}
