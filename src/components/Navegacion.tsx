import { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { PERSONAL_INFO } from '../data.ts';

const SECTIONS = [
  { id: 'proyectos', label: 'Proyectos' },
  { id: 'recorrido', label: 'Recorrido' },
  { id: 'tecnologias', label: 'Tecnologías' },
  { id: 'contacto', label: 'Contacto' },
];

interface Props {
  onOpenCV: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export default function Navegacion({ onOpenCV, theme, onToggleTheme }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(entry => {
        if (entry.isIntersecting) setActive(entry.target.id);
        else setActive(current => (current === entry.target.id ? '' : current));
      }),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    SECTIONS.forEach(({ id }) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);

  return (
    <header className="header desk">
      <div className="wrap header-row">
        <a href="#inicio" className="brand" onClick={() => setOpen(false)}>{PERSONAL_INFO.name}</a>
        <nav id="menu" className="nav" data-open={open || undefined} aria-label="Principal">
          {SECTIONS.map(({ id, label }) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined} onClick={() => setOpen(false)}>{label}</a>
          ))}
          <button type="button" className="nav-cv" onClick={() => { setOpen(false); onOpenCV(); }}>Ver CV</button>
        </nav>
        <div className="header-tools">
          <button type="button" className="icon-button" onClick={onToggleTheme} aria-label={theme === 'light' ? 'Activar modo oscuro' : 'Activar modo claro'}>
            {theme === 'light' ? <Moon size={20} aria-hidden="true" /> : <Sun size={20} aria-hidden="true" />}
          </button>
          <button type="button" className="icon-button menu-button" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setOpen(current => !current)}>
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
