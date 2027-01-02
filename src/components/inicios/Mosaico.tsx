import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from 'react';
import { reducedMotion, useLienzo } from '../../useLienzo.ts';

const FLIP = 0.42;
const WAKE = 0.85;

const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const madridTime = () => new Date().toLocaleTimeString('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', second: '2-digit' });

/** Pared de piezas que se giran: enseña textos, se pinta con el ratón y saluda por el nombre. */
export default function Mosaico() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [name, setName] = useState('');
  const [text, setText] = useState('Hola');
  const [clock, setClock] = useState(false);
  const shown = clock ? madridTime() : text;
  const wall = useRef({ width: 0, columns: 0, rows: 0, size: 14, left: 0, base: new Float32Array(0), now: new Float32Array(0), from: new Float32Array(0), to: new Float32Array(0), start: new Float32Array(0), wake: new Float32Array(0), origin: 0 });
  const painting = useRef<number | null>(null);
  const current = useRef(shown);

  /** Dibuja el texto en pequeño: cada píxel es una pieza. */
  const write = (value: string, spread: boolean) => {
    const state = wall.current;
    const { columns, rows } = state;
    if (!columns) return;
    const pen = new OffscreenCanvas(columns, rows).getContext('2d', { willReadFrequently: true })!;
    const words = value.split(' ');
    const options = [[value], ...(words.length > 1 ? [[words[0], words.slice(1).join(' ')]] : [])];
    const fitted = options.map(lines => {
      pen.font = '800 100px "Bricolage Grotesque Variable", sans-serif';
      const widest = Math.max(...lines.map(line => pen.measureText(line).width), 1);
      return { lines, size: Math.min(((columns * 0.88) / widest) * 100, (rows * 0.84) / (lines.length * 0.86)) };
    }).sort((a, b) => b.size - a.size)[0];
    pen.font = `800 ${fitted.size}px "Bricolage Grotesque Variable", sans-serif`;
    pen.textAlign = 'center';
    pen.textBaseline = 'alphabetic';
    fitted.lines.forEach((line, i) => pen.fillText(line, columns / 2, rows / 2 + fitted.size * (0.35 + (i - (fitted.lines.length - 1) / 2) * 0.86)));
    const pixels = pen.getImageData(0, 0, columns, rows).data;
    const time = performance.now() / 1000;
    for (let i = 0; i < state.base.length; i++) {
      state.base[i] = pixels[i * 4 + 3] / 255;
      // La orden recorre la pared de izquierda a derecha.
      state.wake[i] = spread && !reducedMotion() ? -(time + ((i % columns) / columns) * 0.55) : 0;
    }
  };

  useLienzo(box, () => {
    const state = wall.current;
    const pen = canvas.current!.getContext('2d')!;
    const styles = getComputedStyle(box.current!);
    const calm = reducedMotion();
    document.fonts.load('800 40px "Bricolage Grotesque Variable"').then(() => write(current.current, true));
    return {
      resize: (width, height) => {
        const size = Math.max(7.6, Math.min(15, width / 92));
        const columns = Math.ceil(width / size);
        const rows = Math.floor(height / size);
        const count = columns * rows;
        Object.assign(state, { width, columns, rows, size, left: (width - columns * size) / 2, base: new Float32Array(count), now: new Float32Array(count), from: new Float32Array(count), to: new Float32Array(count), start: new Float32Array(count).fill(-9), wake: new Float32Array(count) });
        write(current.current, false);
      },
      frame: time => {
        const { columns, size, left, base, now, from, to, start, wake } = state;
        const off = rgb(styles.getPropertyValue('--tile-off').trim());
        const on = rgb(styles.getPropertyValue('--tile-on').trim());
        pen.clearRect(0, 0, pen.canvas.width, pen.canvas.height);
        for (let i = 0; i < base.length; i++) {
          // `wake` negativo: pieza que espera su turno. Positivo: girada por el ratón hasta esa hora.
          const waiting = wake[i] < 0 && -wake[i] > time;
          const goal = waiting ? to[i] : wake[i] > time ? 1 - base[i] : base[i];
          if (Math.abs(goal - to[i]) > 0.04 && time - start[i] > FLIP * 0.5) {
            from[i] = now[i];
            to[i] = goal;
            start[i] = calm ? time - FLIP : time;
          }
          const progress = Math.min(1, (time - start[i]) / FLIP);
          const eased = progress < 1 ? 1 - (1 - progress) ** 2 : 1;
          now[i] = eased < 0.5 ? from[i] : to[i];
          const tall = Math.max(0.06, Math.abs(Math.cos(eased * Math.PI)));
          const mix = now[i];
          const shade = progress < 1 ? 0.86 + 0.14 * tall : 1;
          pen.fillStyle = `rgb(${off.map((c, k) => Math.round((c + (on[k] - c) * mix) * shade)).join()})`;
          const gap = size * 0.1;
          const x = left + (i % columns) * size + gap;
          const y = Math.floor(i / columns) * size + gap;
          const side = size - gap * 2;
          pen.beginPath();
          pen.roundRect(x, y + (side * (1 - tall)) / 2, side, side * tall, Math.min(size * 0.2, (side * tall) / 2));
          pen.fill();
        }
      },
    };
  });

  useEffect(() => {
    current.current = shown;
    write(shown, !clock);
  }, [shown, clock]);

  // El reloj vuelve a pintar cada segundo mientras está puesto.
  const [, tick] = useState(0);
  useEffect(() => {
    if (!clock) return;
    const timer = setInterval(() => tick(count => count + 1), 1000);
    return () => clearInterval(timer);
  }, [clock]);

  const touch = (event: PointerEvent) => {
    const state = wall.current;
    const { left, top } = canvas.current!.getBoundingClientRect();
    const column = Math.floor((event.clientX - left - state.left) / state.size);
    const row = Math.floor((event.clientY - top) / state.size);
    const reach = painting.current === null ? 2 : 1;
    const until = performance.now() / 1000 + WAKE;
    for (let y = row - reach; y <= row + reach; y++) {
      for (let x = column - reach; x <= column + reach; x++) {
        if (x < 0 || y < 0 || x >= state.columns || y >= state.rows || (x - column) ** 2 + (y - row) ** 2 > reach * reach + 0.5) continue;
        const i = y * state.columns + x;
        if (painting.current === null) state.wake[i] = until + Math.random() * 0.25;
        else { state.base[i] = painting.current; state.wake[i] = 0; }
      }
    }
  };

  const startPaint = (event: PointerEvent<HTMLCanvasElement>) => {
    const state = wall.current;
    const { left, top } = event.currentTarget.getBoundingClientRect();
    const i = Math.floor((event.clientY - top) / state.size) * state.columns + Math.floor((event.clientX - left - state.left) / state.size);
    painting.current = state.base[i] > 0.5 ? 0 : 1;
    event.currentTarget.setPointerCapture(event.pointerId);
    touch(event);
  };

  const greet = (event: FormEvent) => {
    event.preventDefault();
    setClock(false);
    setText(name.trim() ? `Hola, ${name.trim()}` : 'Hola');
    if (text === (name.trim() ? `Hola, ${name.trim()}` : 'Hola')) write(text, true);
  };

  return (
    <div className="wall-block">
      <form className="play-tools" onSubmit={greet}>
        <label className="sr-only" htmlFor="nombre">Tu nombre</label>
        <input id="nombre" value={name} onChange={event => setName(event.target.value)} placeholder="Escribe tu nombre" maxLength={14} autoComplete="off" />
        <button type="submit" data-main="">Salúdame</button>
        <button type="button" aria-pressed={clock} onClick={() => setClock(!clock)}>Hora de Madrid</button>
        <button type="button" onClick={() => { setClock(false); setText(''); write('', true); }}>Borrar y pintar</button>
      </form>
      <div className="wall" ref={box}>
        <canvas ref={canvas} role="img" aria-label={shown ? `Mosaico con el texto «${shown}»` : 'Mosaico en blanco para pintar'}
          onPointerMove={touch} onPointerDown={startPaint} onPointerUp={() => { painting.current = null; }} onPointerCancel={() => { painting.current = null; }} />
      </div>
    </div>
  );
}
