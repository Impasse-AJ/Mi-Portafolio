import type { ReactNode } from 'react';
import { BRIEFCITE, OMAZOKU, POKEMON, SYMSOCIAL } from '../data.ts';
import type { Project } from '../types.ts';
import Atlas from './juegos/Atlas.tsx';
import Lector from './juegos/Lector.tsx';
import RepartoTicket from './juegos/RepartoTicket.tsx';
import Veredicto from './juegos/Veredicto.tsx';

function Proyecto({ project, hint, children }: { project: Project; hint: string; children: ReactNode }) {
  return (
    <article className="project" id={project.id}>
      <div className="project-head">
        <h3 translate="no">{project.title}</h3>
        <p>{project.description}</p>
        <p className="soft">{project.status}</p>
        <div className="actions">
          {project.liveUrl && <a className="button" href={project.liveUrl} target="_blank" rel="noopener noreferrer">{project.liveLabel}</a>}
          {project.codeUrl && (
            <a className={project.liveUrl ? 'link' : 'button'} href={project.codeUrl} target="_blank" rel="noopener noreferrer"
              aria-label={`Ver el código de ${project.title}`}>Ver el código</a>
          )}
        </div>
      </div>
      <div className="stage" data-project={project.id}>{children}</div>
      <p className="project-hint">{hint}</p>
      <details className="more">
        <summary>Cómo está hecho</summary>
        <div className="more-body">
          <ul>{project.points.map(point => <li key={point}>{point}</li>)}</ul>
          <dl>{project.stack.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        </div>
      </details>
    </article>
  );
}

const Movil = ({ file, alt }: { file: string; alt: string }) => (
  <img src={`/proyectos/${file}.webp`} width={540} height={1200} loading="lazy" className="phone" alt={alt} />
);

export default function Proyectos() {
  return (
    <section id="proyectos" className="section">
      <div className="wrap">
        <div className="section-head">
          <h2>Proyectos</h2>
          <p>Omazoku y BriefCite AI los he definido, probado y desplegado dirigiendo agentes de programación, que escribieron la mayor parte del código.</p>
        </div>
        <div className="projects">
          <Proyecto project={OMAZOKU} hint="Toca las iniciales para decidir quién paga cada producto.">
            <Movil file="omazoku-escanear" alt="Omazoku fotografiando un ticket de la compra" />
            <RepartoTicket />
            <Movil file="omazoku-saldos" alt="Omazoku con lo que debe cada persona de la casa" />
          </Proyecto>
          <Proyecto project={BRIEFCITE} hint="El caso sale de una sentencia pública de 2024 y el resumen es lo que escribió la IA al estudiarlo. Los expedientes no se publican, así que los ocho documentos están reconstruidos a partir de ella, con nombres y detalles menores inventados.">
            <Lector />
            <Veredicto />
          </Proyecto>
          <Proyecto project={POKEMON} hint="El tiempo es el de ahora mismo y los Pokémon salen con la misma regla que en la aplicación. Pokémon es una marca de Nintendo, sin relación con este proyecto.">
            <Atlas />
          </Proyecto>
        </div>
        <p className="also"><strong translate="no">{SYMSOCIAL.title}</strong> {SYMSOCIAL.description}{' '}
          <a className="link" href={SYMSOCIAL.codeUrl} target="_blank" rel="noopener noreferrer" aria-label="Ver el código de SymSocial">Ver el código</a>
        </p>
      </div>
    </section>
  );
}
