import { useState } from 'react';
import { PROJECT_NAMES, TECHS } from '../data.ts';
import { TECH_ICONS } from '../techIcons.ts';
import type { ProjectId } from '../types.ts';

type Selection = { kind: 'tech'; name: string } | { kind: 'project'; id: ProjectId };

/** Conexiones entre tecnologías y proyectos: se elige una y se iluminan las otras. */
export default function Tecnologias() {
  const [selected, setSelected] = useState<Selection>({ kind: 'tech', name: 'Java' });

  const projectOn = (id: ProjectId) =>
    selected.kind === 'project' ? selected.id === id : TECHS.some(tech => tech.name === selected.name && tech.projects.includes(id));
  const techOn = (name: string, projects: ProjectId[]) =>
    selected.kind === 'tech' ? selected.name === name : projects.includes(selected.id);

  return (
    <section id="tecnologias" className="section">
      <div className="wrap">
        <div className="section-head">
          <h2>Con qué trabajo</h2>
          <p>Toca una tecnología para ver dónde la he usado, o un proyecto para ver de qué está hecho.</p>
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
          <ul className="links-techs" aria-label="Tecnologías">
            {TECHS.map(({ name, projects }) => {
              const Icon = TECH_ICONS[name];
              return (
                <li key={name}>
                  <button type="button" aria-pressed={selected.kind === 'tech' && selected.name === name} data-on={techOn(name, projects) || undefined}
                    onClick={() => setSelected({ kind: 'tech', name })}>
                    {Icon && <Icon size={17} aria-hidden="true" />}{name}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <p className="soft tools">También uso Git, GitHub, Android Studio, Microsoft 365, cPanel, OneDrive y Teams.</p>
      </div>
    </section>
  );
}
