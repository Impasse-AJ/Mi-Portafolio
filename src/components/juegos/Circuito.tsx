import { useCallback, useEffect, useRef, useState } from 'react';
import { Laptop } from 'lucide-react';
import { SiCaddy, SiCloudflare } from 'react-icons/si';
import { DESTINATIONS } from '../../data.ts';
import type { Destination } from '../../types.ts';

type DestinationId = Destination['id'];
type Result = { ok: true; ms: number } | { ok: false };
type Ball = { key: number; to: Destination; quiet: boolean; result: Promise<Result> };

const TIMEOUT_MS = 8000;
const MAX_BALLS = 6;

// Tramos del tubo en el sistema de coordenadas del dibujo (600 x 440).
const TO_CLOUDFLARE = 'M84 64 L388 92 Q455 99 455 150';
const TO_CADDY = 'M455 150 Q455 206 394 210 L366 212 Q300 217 300 288';
const TO_PROJECT: Record<DestinationId, string> = {
  omazoku: 'M300 288 C300 366 100 330 100 440',
  portfolio: 'M300 288 L300 440',
  pokemon: 'M300 288 C300 366 500 330 500 440',
};

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const inSentence = ({ id, title }: Destination) => (id === 'portfolio' ? 'esta web' : title);
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const fall = (t: number) => t * t;

/** Pide una imagen pública del proyecto con una dirección única, para que no la responda ninguna caché. */
function visit(url: string): Promise<Result> {
  return new Promise(resolve => {
    const image = new Image();
    const start = performance.now();
    const finish = (result: Result) => {
      clearTimeout(timer);
      image.onload = image.onerror = null;
      resolve(result);
    };
    const timer = setTimeout(() => finish({ ok: false }), TIMEOUT_MS);
    image.onload = () => finish({ ok: true, ms: Math.max(1, Math.round(performance.now() - start)) });
    image.onerror = () => finish({ ok: false });
    image.referrerPolicy = 'no-referrer';
    image.src = `${url}?visita=${Date.now()}`;
  });
}

function MovingBall({ ball, onArrive }: { ball: Ball; onArrive: (ball: Ball, result: Result) => void }) {
  const group = useRef<SVGGElement>(null);

  useEffect(() => {
    let cancelled = false;
    let frame = 0;

    const travel = (d: string, duration: number, ease: (t: number) => number) =>
      new Promise<void>(resolve => {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', d);
        const length = path.getTotalLength();
        const start = performance.now();
        const step = (now: number) => {
          if (cancelled) return;
          const t = Math.min(1, Math.max(0, (now - start) / duration));
          const { x, y } = path.getPointAtLength(length * ease(t));
          group.current?.setAttribute('transform', `translate(${x} ${y})`);
          if (t < 1) frame = requestAnimationFrame(step);
          else resolve();
        };
        frame = requestAnimationFrame(step);
      });

    (async () => {
      if (!reducedMotion()) {
        await travel(TO_CLOUDFLARE, 700, easeInOut);
        await wait(110);
        await travel(TO_CADDY, 560, easeInOut);
      }
      // La bola espera dentro de Caddy hasta que el proyecto responde de verdad.
      const result = await ball.result;
      if (cancelled) return;
      if (result.ok && !reducedMotion()) await travel(TO_PROJECT[ball.to.id], 480, fall);
      if (!cancelled) onArrive(ball, result);
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [ball, onArrive]);

  return (
    <g ref={group} transform="translate(84 64)">
      <circle r="14" className="circuit-ball" />
      <circle cx="-4" cy="-5" r="4" className="circuit-shine" />
    </g>
  );
}

export default function Circuito() {
  const [balls, setBalls] = useState<Ball[]>([]);
  const [last, setLast] = useState<Partial<Record<DestinationId, Result>>>({});
  const [visits, setVisits] = useState<Partial<Record<DestinationId, number>>>({});
  const [message, setMessage] = useState('Elige un proyecto y mándale una visita de verdad.');
  const nextKey = useRef(0);
  const inFlight = useRef(0);

  const launch = useCallback((to: Destination, quiet = false) => {
    if (inFlight.current >= MAX_BALLS) return;
    inFlight.current += 1;
    setBalls(current => [...current, { key: nextKey.current++, to, quiet, result: visit(to.probe) }]);
    if (!quiet) setMessage(`Visita en camino a ${inSentence(to)}…`);
  }, []);

  // Una primera bola sola, para que se entienda el juego sin leer nada.
  useEffect(() => {
    if (reducedMotion()) return;
    const timer = setTimeout(() => launch(DESTINATIONS.find(({ id }) => id === 'portfolio')!, true), 900);
    return () => clearTimeout(timer);
  }, [launch]);

  const arrive = useCallback((ball: Ball, result: Result) => {
    inFlight.current -= 1;
    setBalls(current => current.filter(item => item.key !== ball.key));
    setLast(current => ({ ...current, [ball.to.id]: result }));
    if (result.ok) setVisits(current => ({ ...current, [ball.to.id]: (current[ball.to.id] ?? 0) + 1 }));
    if (!ball.quiet) setMessage(result.ok
      ? `${ball.to.title} ha respondido en ${result.ms} ms.`
      : `${ball.to.title} no ha respondido. Prueba otra vez en un momento.`);
  }, []);

  const headingTo = new Set(balls.map(ball => ball.to.id));

  return (
    <div className="circuit" role="group" aria-label="Circuito de visitas a mis proyectos">
      <svg viewBox="0 0 600 440" className="circuit-svg" aria-hidden="true">
        <path d="M0 440 V262 Q0 234 28 234 H572 Q600 234 600 262 V440 Z" className="circuit-server" />
        <text x="26" y="270" className="circuit-label">Mi servidor</text>
        {[TO_CLOUDFLARE, TO_CADDY].map(d => <path key={d} d={d} className="tube-edge" />)}
        {DESTINATIONS.map(({ id }) => <path key={id} d={TO_PROJECT[id]} className="tube-edge" />)}
        {[TO_CLOUDFLARE, TO_CADDY].map(d => <path key={d} d={d} className="tube" />)}
        {DESTINATIONS.map(({ id }) => <path key={id} d={TO_PROJECT[id]} className="tube" data-active={headingTo.has(id) || undefined} />)}
        {balls.map(ball => <MovingBall key={ball.key} ball={ball} onArrive={arrive} />)}
        <g transform="translate(84 64)">
          <circle r="38" className="stop" />
          <Laptop x={-17} y={-17} width={34} height={34} className="stop-icon" />
          <text x="0" y="64" textAnchor="middle" className="circuit-label">Tu navegador</text>
        </g>
        <g transform="translate(455 150)">
          <circle r="38" className="stop" />
          <SiCloudflare x={-22} y={-22} size={44} className="stop-icon" />
          <text x="50" y="6" className="circuit-label">Cloudflare</text>
        </g>
        <g transform="translate(300 288)">
          <circle r="38" className="stop" data-busy={balls.length > 0 || undefined} />
          <SiCaddy x={-22} y={-22} size={44} className="stop-icon" />
          <text x="54" y="6" className="circuit-label">Caddy</text>
        </g>
      </svg>
      <div className="circuit-cups">
        {DESTINATIONS.map(destination => {
          const result = last[destination.id];
          const count = visits[destination.id] ?? 0;
          return (
            <button key={destination.id} type="button" className="cup" data-to={destination.id} onClick={() => launch(destination)}
              aria-label={`Enviar una visita a ${destination.title}`}>
              <span className="cup-name">{destination.title}</span>
              <span className="cup-time">
                {headingTo.has(destination.id) ? 'En camino…' : result ? (result.ok ? `${result.ms} ms` : 'Sin respuesta') : 'Enviar visita'}
              </span>
              <span className="cup-balls" aria-hidden="true">
                {Array.from({ length: Math.min(count, 7) }, (_, index) => <i key={index} />)}
              </span>
            </button>
          );
        })}
      </div>
      <p className="circuit-message" role="status">{message}</p>
    </div>
  );
}
