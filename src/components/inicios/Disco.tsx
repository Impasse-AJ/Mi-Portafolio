import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import '@fontsource-variable/jetbrains-mono/wght.css';

const ALPHABET = [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'];
const SIZE = ALPHABET.length;
const STEP = 360 / SIZE;
const MESSAGES = [
  { text: 'MIRA MIS PROYECTOS', key: 5, href: '#proyectos', label: 'Ir a los proyectos' },
  { text: 'BUSCO UN PUESTO JUNIOR', key: 20, href: '#recorrido', label: 'Ver mi recorrido' },
  { text: 'ESCRIBEME CUANDO QUIERAS', key: 11, href: '#contacto', label: 'Ir a contacto' },
];

const mod = (value: number) => ((value % SIZE) + SIZE) % SIZE;
/** Cifrado César: cada letra avanza las mismas posiciones en el abecedario. */
const shift = (text: string, by: number) =>
  [...text].map(letter => (letter === ' ' ? letter : ALPHABET[mod(ALPHABET.indexOf(letter) + by)])).join('');

const Anillo = ({ radius, className }: { radius: number; className: string }) => (
  <g className={className}>
    {ALPHABET.map((letter, index) => <text key={letter} y={-radius} transform={`rotate(${index * STEP})`}>{letter}</text>)}
  </g>
);

/** Disco de cifrado: se gira el anillo interior hasta que el mensaje se entiende. */
export default function Disco() {
  const [index, setIndex] = useState(0);
  const [turn, setTurn] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [solved, setSolved] = useState(false);
  const dial = useRef<HTMLDivElement>(null);
  const drag = useRef({ last: 0, angle: 0 });
  const { text, key, href, label } = MESSAGES[index];
  const shown = shift(text, key - turn);

  useEffect(() => {
    if (solved || dragging || mod(turn) !== key) return;
    const timer = setTimeout(() => setSolved(true), 350);
    return () => clearTimeout(timer);
  }, [turn, dragging, key, solved]);

  const pointerAngle = (event: PointerEvent) => {
    const box = dial.current!.getBoundingClientRect();
    const radius = box.width / 2;
    return (Math.atan2(event.clientY - box.top - radius, event.clientX - box.left - radius) * 180) / Math.PI;
  };
  const begin = (event: PointerEvent<HTMLDivElement>) => {
    if (solved) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { last: pointerAngle(event), angle: turn * STEP };
    setDragging(true);
  };
  const move = (event: PointerEvent) => {
    if (!dragging) return;
    const now = pointerAngle(event);
    const delta = ((now - drag.current.last + 540) % 360) - 180;
    drag.current = { last: now, angle: drag.current.angle + delta };
    dial.current!.style.setProperty('--angle', `${drag.current.angle}deg`);
    setTurn(Math.round(drag.current.angle / STEP));
  };
  const end = () => {
    if (!dragging) return;
    dial.current!.style.setProperty('--angle', `${turn * STEP}deg`);
    setDragging(false);
  };
  const go = (by: number) => {
    if (solved) return;
    dial.current!.style.setProperty('--angle', `${(turn + by) * STEP}deg`);
    setTurn(turn + by);
  };
  const next = () => {
    setSolved(false);
    setIndex((index + 1) % MESSAGES.length);
  };

  return (
    <section className="cipher" aria-label="Juego: descifra el mensaje" data-solved={solved || undefined}>
      <p className="cipher-text" aria-hidden="true">
        {shown}
      </p>
      <div className="cipher-hint" role="status">
        {solved
          ? <><span>Descifrado. Era un cifrado César con clave {key}.</span> <a className="link" href={href}>{label}</a> <button type="button" className="link" onClick={next}>Otro mensaje</button></>
          : 'Este mensaje está cifrado. Gira el disco hasta que se entienda.'}
      </div>
      <div className="cipher-window">
        <div className="cipher-dial" ref={dial} data-dragging={dragging || undefined} style={{ '--angle': '0deg' } as CSSProperties}
          role="slider" tabIndex={0} aria-label="Disco de cifrado" aria-valuemin={0} aria-valuemax={SIZE - 1} aria-valuenow={mod(turn)} aria-valuetext={shown.toLowerCase()}
          onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
          onKeyDown={event => {
            const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
            if (by) { event.preventDefault(); go(by); }
          }}>
          <svg viewBox="-400 -400 800 800" aria-hidden="true">
            <circle r="398" className="cipher-outer" />
            <Anillo radius={345} className="cipher-letters" />
            <g className="cipher-inner">
              <circle r="312" />
              {ALPHABET.map((letter, at) => <line key={letter} y1="-312" y2="-298" transform={`rotate(${(at + 0.5) * STEP})`} />)}
              <Anillo radius={256} className="cipher-letters" />
            </g>
            <circle r="216" className="cipher-hub" />
          </svg>
        </div>
        <div className="cipher-tools">
          <button type="button" aria-label="Girar a la izquierda" onClick={() => go(-1)}><ChevronLeft aria-hidden="true" /></button>
          <span className="num">{solved ? 'Resuelto' : `Clave ${mod(turn)}`}</span>
          <button type="button" aria-label="Girar a la derecha" onClick={() => go(1)}><ChevronRight aria-hidden="true" /></button>
        </div>
      </div>
    </section>
  );
}
