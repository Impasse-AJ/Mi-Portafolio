import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { EXA_PLATFORMS, EXA_TASKS } from '../data.ts';

/** Prácticas y formación, con la bola que baja por la línea al hacer scroll. */
export default function Experiencia() {
  const track = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: track, offset: ['start 60%', 'end 60%'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.5 });
  const progress = reduced ? scrollYProgress : smooth;
  const top = useTransform(progress, value => `${Math.min(1, Math.max(0, value)) * 100}%`);

  return (
    <section id="recorrido" className="section tinted">
      <div className="wrap">
        <div className="section-head"><h2>Recorrido</h2></div>
        <div className="path" ref={track}>
          <div className="path-line" aria-hidden="true">
            <motion.div className="path-done" style={{ scaleY: progress }} />
            <motion.div className="path-ball" style={{ top }} />
          </div>
          <article>
            <p className="path-date">Marzo – junio de 2026</p>
            <div>
              <h3>Prácticas en ExA Formación</h3>
              <p>Desarrollé desde cero tres plataformas de datos públicos, de la extracción al despliegue. Son internas, por eso no hay enlace.</p>
              <dl className="platforms">
                {EXA_PLATFORMS.map(({ title, text }) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}
              </dl>
              <details className="more">
                <summary>Qué hice en las prácticas</summary>
                <div className="more-body"><ul>{EXA_TASKS.map(task => <li key={task}>{task}</li>)}</ul></div>
              </details>
            </div>
          </article>
          <article>
            <p className="path-date">2024 – 2026</p>
            <div><h3>Desarrollo de Aplicaciones Web (DAW)</h3><p>Grado superior en el IES Clara del Rey, Madrid.</p></div>
          </article>
          <article>
            <p className="path-date">2021</p>
            <div><h3>Bachillerato de Ciencias</h3><p>Colegio Natividad de Nuestra Señora, Madrid.</p></div>
          </article>
        </div>
      </div>
    </section>
  );
}
