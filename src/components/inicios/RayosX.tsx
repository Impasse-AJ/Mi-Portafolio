import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { readConnection } from '../../servidor.ts';

interface Mark { left: number; top: number; width: number; height: number; label: string }

const pageWeight = () => {
  const files = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')] as PerformanceResourceTiming[];
  const bytes = files.filter(file => file.name.startsWith(location.origin)).reduce((sum, file) => sum + (file.encodedBodySize || 0), 0);
  const [page] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  return `Hasta ahora has descargado ${Math.round(bytes / 1000)} KB. La página estuvo lista en ${(page.domContentLoadedEventEnd / 1000).toLocaleString('es', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} s.`;
};

/** Una lupa que enseña cómo está hecha la portada y esconde tres notas. */
export default function RayosX({ children }: { children: ReactNode }) {
  const room = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [connection, setConnection] = useState('Esta web sale de un servidor Linux que administro yo.');
  const [weight, setWeight] = useState('');
  const spot = useRef({ x: 0, y: 0 });
  const grip = useRef<{ dx: number; dy: number } | null>(null);
  const notes = [connection, 'Detrás hay Docker, Caddy y Cloudflare en mi propia VPS.', weight];

  const moveTo = (x: number, y: number) => {
    const element = room.current!;
    const { clientWidth: width, clientHeight: height } = element;
    spot.current = { x: Math.max(0, Math.min(width, x)), y: Math.max(0, Math.min(height, y)) };
    element.style.setProperty('--x', `${spot.current.x}px`);
    element.style.setProperty('--y', `${spot.current.y}px`);
    const box = element.getBoundingClientRect();
    const radius = element.querySelector<HTMLElement>('.xray-lens')!.offsetWidth / 2;
    element.querySelectorAll<HTMLElement>('.xray-layer .xray-note').forEach((note, i) => {
      const area = note.getBoundingClientRect();
      const distance = Math.hypot(area.left + area.width / 2 - box.left - spot.current.x, area.top + area.height / 2 - box.top - spot.current.y);
      if (distance < radius * 0.62) setFound(list => (list.includes(i) ? list : [...list, i]));
    });
  };

  // Mide los elementos reales para dibujar su plano encima.
  useEffect(() => {
    const element = room.current!;
    const measure = () => {
      const box = element.getBoundingClientRect();
      const mark = (selector: string, label: (style: CSSStyleDeclaration, area: DOMRect) => string): Mark => {
        const target = surface.current!.querySelector<HTMLElement>(selector)!;
        const range = document.createRange();
        range.selectNodeContents(target);
        const area = target.matches('a, button') ? target.getBoundingClientRect() : range.getBoundingClientRect();
        return { left: area.left - box.left, top: area.top - box.top, width: area.width, height: area.height, label: label(getComputedStyle(target), area) };
      };
      const text = surface.current!.getBoundingClientRect();
      const copy = element.querySelector<HTMLElement>('.xray-layer .hero-text')!;
      Object.assign(copy.style, { left: `${text.left - box.left}px`, top: `${text.top - box.top}px`, width: `${text.width}px` });
      setMarks([
        mark('h1', style => `h1, Bricolage Grotesque a ${Math.round(parseFloat(style.fontSize))} px`),
        mark('p', (style, area) => `p, ${Math.round(area.width)} px de ancho`),
        mark('a', (style, area) => `a, ${Math.round(area.width)} × ${Math.round(area.height)}`),
      ]);
      const { x, y } = spot.current;
      if (x || y) moveTo(x, y);
      else moveTo(box.width * (box.width < 700 ? 0.5 : 0.31), box.width < 700 ? box.height - 410 : box.height * 0.42);
    };
    const size = new ResizeObserver(measure);
    size.observe(element);
    document.fonts.ready.then(measure);
    setWeight(pageWeight());
    return () => size.disconnect();
  }, []);

  const asked = useRef(false);
  const ask = () => {
    if (asked.current) return;
    asked.current = true;
    setWeight(pageWeight());
    readConnection('abrahampauta.com').then(({ tls, http, city }) => setConnection(`Has llegado por ${city}, con ${tls} y ${http}.`), () => {});
  };

  const follow = (event: PointerEvent) => {
    if (event.pointerType === 'touch' && !grip.current) return;
    ask();
    const box = room.current!.getBoundingClientRect();
    moveTo(event.clientX - box.left + (grip.current?.dx ?? 0), event.clientY - box.top + (grip.current?.dy ?? 0));
  };

  const keys = (event: KeyboardEvent) => {
    const step = { ArrowUp: [0, -36], ArrowDown: [0, 36], ArrowLeft: [-36, 0], ArrowRight: [36, 0] }[event.key];
    if (!step) return;
    event.preventDefault();
    ask();
    moveTo(spot.current.x + step[0], spot.current.y + step[1]);
  };

  const done = found.length === notes.length;

  return (
    <div className="xray" ref={room} data-done={done ? '' : undefined} onPointerMove={follow}>
      <div className="wrap hero-text" ref={surface}>{children}</div>
      <p className="xray-count" role="status">{done ? 'Las tres. Ya has visto lo que hay debajo.' : found.length ? `Llevas ${found.length} de 3 notas.` : 'Hay tres notas escondidas debajo de esta página. Búscalas con la lupa.'}</p>
      {notes.map((note, i) => found.includes(i) && <p key={i} className="xray-note" data-note={i}>{note}</p>)}

      <div className="xray-layer" aria-hidden="true">
        <div className="wrap hero-text" inert>{children}</div>
        {marks.map(({ label, ...area }) => <div key={label} className="xray-mark" style={area}><span>{label}</span></div>)}
        {notes.map((note, i) => <p key={i} className="xray-note" data-note={i}>{note}</p>)}
      </div>
      <button type="button" className="xray-lens" aria-label="Lupa: muévela con las flechas" onKeyDown={keys}
        onPointerDown={event => {
          const box = room.current!.getBoundingClientRect();
          grip.current = { dx: spot.current.x - (event.clientX - box.left), dy: spot.current.y - (event.clientY - box.top) };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={() => { grip.current = null; }} onPointerCancel={() => { grip.current = null; }} />
    </div>
  );
}
