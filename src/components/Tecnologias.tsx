import { useState } from 'react';
import { PROJECT_NAMES, TECH_AREAS } from '../data.ts';
import { TECH_ICONS } from '../techIcons.ts';
import type { ProjectId } from '../types.ts';

const TECHS = TECH_AREAS.flatMap(({ techs }) => techs);

type Selection = { kind: 'tech'; name: string } | { kind: 'project'; id: ProjectId };

/** Conexiones entre tecnologías y proyectos: se elige una y se iluminan las otras. */
export default function Tecnologias() {
  const [selected, setSelected] = useState<Selection>({ kind: 'project', id: 'omazoku' });

  const projectOn = (id: ProjectId) =>
    selected.kind === 'project' ? selected.id === id : TECHS.some(tech => tech.name === selected.name && tech.projects.includes(id));
  const techOn = (name: string, projects: ProjectId[]) =>
    selected.kind === 'tech' ? selected.name === name : projects.includes(selected.id);

  return (
    <section id="tecnologias" className="section">
      <div className="wrap">
        <div className="section-head">
          <h2>Con qué trabajo</h2>
          <p>Toca un proyecto para ver de qué está hecho, o una tecnología para ver dónde la he usado.</p>
        </div>
        <div className="links">
          <ul className="links-projects" aria-label="Proyectos">
            {PROJECT_NAMES.map(({ id, name }) => (
              <li key={id}>
                <button type="button" aria-pressed={selected.kind === 'project' && selected.id === id} data-on={projectOn(id) || undefined}
                  onClick={() => setSelected({ kind: 'project', id })}>{name}</button>
              </li>
            ))}
          </ul>
          <div className="links-techs">
            {TECH_AREAS.map(({ title, techs }) => (
              <div key={title}>
                <h3>{title}</h3>
                <ul>
                  {techs.map(({ name, projects }) => {
                    const Icon = TECH_ICONS[name];
                    return (
                      <li key={name}>
                        <button type="button" aria-pressed={selected.kind === 'tech' && selected.name === name} data-on={techOn(name, projects) || undefined}
                          onClick={() => setSelected({ kind: 'tech', name })}>
                          <span aria-hidden="true"><Icon size={19} /></span>{name}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <p className="soft tools">También uso Git, GitHub, Android Studio, Microsoft 365, cPanel, OneDrive y Teams.</p>
      </div>
    </section>
  );
}
