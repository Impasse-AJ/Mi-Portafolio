import type { ReactNode } from 'react';
import { BRIEFCITE, OMAZOKU, POKEMON, SYMSOCIAL } from '../data.ts';
import type { Project } from '../types.ts';
import Citas from './juegos/Citas.tsx';
import RepartoTicket from './juegos/RepartoTicket.tsx';
import Termometro from './juegos/Termometro.tsx';

function Proyecto({ project, children, extra }: { project: Project; children: ReactNode; extra?: ReactNode }) {
  return (
    <article className="project" id={project.id}>
      <div className="project-stage" data-project={project.id}>{children}</div>
      <div className="project-text">
        <h3 translate="no">{project.title}</h3>
        <p className="project-description">{project.description}</p>
        <p className="soft">{project.status}</p>
        <div className="actions">
          {project.liveUrl && <a className="button" href={project.liveUrl} target="_blank" rel="noopener noreferrer">{project.liveLabel}</a>}
          {project.codeUrl && (
            <a className={project.liveUrl ? 'link' : 'button'} href={project.codeUrl} target="_blank" rel="noopener noreferrer"
              aria-label={`Ver el código de ${project.title}`}>Ver el código</a>
          )}
        </div>
        <details className="more">
          <summary>Cómo está hecho</summary>
          <div className="more-body">
            <ul>{project.points.map(point => <li key={point}>{point}</li>)}</ul>
            <dl>{project.stack.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
            {extra}
          </div>
        </details>
      </div>
    </article>
  );
}

export default function Proyectos() {
  return (
    <section id="proyectos" className="section">
      <div className="wrap">
        <div className="section-head">
          <h2>Proyectos que puedes tocar</h2>
          <p>Omazoku y BriefCite AI los he definido, probado y desplegado dirigiendo agentes de programación, que escribieron la mayor parte del código.</p>
        </div>
        <div className="projects">
          <Proyecto project={OMAZOKU}>
            <img src="/proyectos/omazoku-saldos.webp" width={540} height={1200} loading="lazy" className="phone" alt="Pantalla de Omazoku con lo que debe cada persona de la casa" />
            <RepartoTicket />
          </Proyecto>
          <Proyecto project={BRIEFCITE} extra={
            <img src="/proyectos/briefcite-resumen.webp" width={1920} height={1200} loading="lazy" className="capture" alt="Resumen de un expediente en BriefCite AI, con una cita abierta y su fragmento al lado" />
          }>
            <Citas />
          </Proyecto>
          <Proyecto project={POKEMON}>
            <img src="/proyectos/pokemon-mapa.webp" width={1396} height={575} loading="lazy" className="map" alt="Mapa del mundo interactivo de Pokémon World Map" />
            <Termometro />
          </Proyecto>
        </div>
        <p className="also"><strong translate="no">{SYMSOCIAL.title}</strong> {SYMSOCIAL.description}{' '}
          <a className="link" href={SYMSOCIAL.codeUrl} target="_blank" rel="noopener noreferrer" aria-label="Ver el código de SymSocial">Ver el código</a>
        </p>
      </div>
    </section>
  );
}
