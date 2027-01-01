import { useEffect, useState } from 'react';
import Navegacion from './components/Navegacion.tsx';
import Inicio from './components/Inicio.tsx';
import Proyectos from './components/Proyectos.tsx';
import Experiencia from './components/Experiencia.tsx';
import Tecnologias from './components/Tecnologias.tsx';
import Contacto from './components/Contacto.tsx';
import Propuestas, { leerOpciones } from './Propuestas.tsx';
import ModalCurriculum from './components/ModalCurriculum.tsx';

type Theme = 'light' | 'dark';

export default function App() {
  const [isCVOpen, setIsCVOpen] = useState(false);
  const [options, setOptions] = useState(leerOpciones);
  // index.html ya ha decidido el tema antes de pintar; aquí solo se lee.
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.classList.contains('dark') ? 'dark' : 'light'));

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--desk'));
  }, [theme, options]);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', next); } catch { /* sin almacenamiento, el tema dura lo que la visita */ }
    setTheme(next);
  };
  const openCV = () => setIsCVOpen(true);

  return (
    <>
      <a className="skip" href="#proyectos">Saltar a los proyectos</a>
      <Navegacion onOpenCV={openCV} theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <Inicio onOpenCV={openCV} option={options.inicio} />
        <Proyectos />
        <Experiencia />
        <Tecnologias />
      </main>
      <Contacto onOpenCV={openCV} />
      <ModalCurriculum isOpen={isCVOpen} onClose={() => setIsCVOpen(false)} />
      <Propuestas value={options} onChange={setOptions} />
    </>
  );
}
