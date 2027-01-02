import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { PERSONAL_INFO } from '../data.ts';

export default function Contacto({ onOpenCV }: { onOpenCV: () => void }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (state === 'idle') return;
    const timer = setTimeout(() => setState('idle'), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.email);
      setState('copied');
    } catch {
      setState('failed');
    }
  };

  return (
    <footer id="contacto" className="contact desk foot">
      <div className="wrap">
        <h2>¿Trabajamos juntos?</h2>
        <p>Escríbeme y te respondo por correo o LinkedIn.</p>
        <div className="mail">
          <a href={`mailto:${PERSONAL_INFO.email}`}>{PERSONAL_INFO.email}</a>
          <button type="button" onClick={copy}>
            {state === 'copied' ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
            {state === 'copied' ? 'Copiado' : state === 'failed' ? 'No se pudo copiar' : 'Copiar'}
          </button>
          <span className="sr-only" role="status">{state === 'copied' ? 'Correo copiado' : state === 'failed' ? 'No se pudo copiar el correo' : ''}</span>
        </div>
        <nav aria-label="Otros enlaces">
          <a className="link" href={PERSONAL_INFO.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a className="link" href={PERSONAL_INFO.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <button type="button" className="link" onClick={onOpenCV}>Ver CV</button>
        </nav>
        <small>© {new Date().getFullYear()} {PERSONAL_INFO.name}, Madrid</small>
      </div>
    </footer>
  );
}
