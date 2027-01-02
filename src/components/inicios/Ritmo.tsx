import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import { Pause, Play } from 'lucide-react';
import { reducedMotion } from '../../useLienzo.ts';

const ROWS = ['Nota aguda', 'Nota media alta', 'Nota media', 'Nota grave', 'Bajo', 'Plato', 'Caja', 'Bombo'];
const NOTES = [659.25, 587.33, 523.25, 440];
const BASS = [110, 87.31, 130.81, 98];
const PACE = 60 / 104 / 4;
// Cada ritmo son ocho filas de dieciséis pasos, en el mismo orden que ROWS.
const SONGS = [
  ['...x......x.....', '......x......x..', 'x.......x.....x.', '..x..x......x...', 'x..x..x.x..x..x.', '..x...x...x...x.', '....x.......x...', 'x...x...x...x...'],
  ['x.....x.....x...', '..x.....x.....x.', '....x.....x.....', 'x......x......x.', 'x.x...x.x.x...x.', 'x.x.x.x.x.x.x.x.', '....x..x....x...', 'x.....x.x.......'],
  ['....x.......x.x.', 'x.....x.........', '..x.....x.x.....', '.......x.....x..', 'x...x...x...x.x.', '..x...x...x..xx.', '....x.......x..x', 'x..x....x..x....'],
];
const read = (song: string[]) => song.map(row => [...row].map(step => step === 'x'));

function createSound() {
  const audio = new AudioContext();
  const out = new DynamicsCompressorNode(audio, { threshold: -14 });
  const volume = new GainNode(audio, { gain: 0.55 });
  out.connect(volume).connect(audio.destination);
  const echo = new DelayNode(audio, { delayTime: PACE * 3 });
  const tail = new GainNode(audio, { gain: 0.28 });
  echo.connect(tail).connect(out);
  tail.connect(echo);
  const noise = new AudioBuffer({ length: audio.sampleRate / 4, sampleRate: audio.sampleRate });
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  const tone = (type: OscillatorType, pitch: number, at: number, length: number, gain: number, drop = pitch, wet = false) => {
    const wave = new OscillatorNode(audio, { type, frequency: pitch });
    wave.frequency.exponentialRampToValueAtTime(drop, at + length * 0.6);
    const level = new GainNode(audio, { gain: 0 });
    level.gain.setValueAtTime(gain, at);
    level.gain.exponentialRampToValueAtTime(0.001, at + length);
    wave.connect(level).connect(out);
    if (wet) level.connect(echo);
    wave.start(at);
    wave.stop(at + length);
  };
  const hiss = (cut: number, at: number, length: number, gain: number) => {
    const source = new AudioBufferSourceNode(audio, { buffer: noise });
    const level = new GainNode(audio, { gain: 0 });
    level.gain.setValueAtTime(gain, at);
    level.gain.exponentialRampToValueAtTime(0.001, at + length);
    source.connect(new BiquadFilterNode(audio, { type: 'highpass', frequency: cut })).connect(level).connect(out);
    source.start(at);
    source.stop(at + length);
  };

  return {
    audio,
    play: (row: number, step: number, at: number) => {
      if (row < 4) { tone('sine', NOTES[row], at, 0.55, 0.34, NOTES[row], true); tone('triangle', NOTES[row] * 2, at, 0.14, 0.1); }
      else if (row === 4) tone('triangle', BASS[Math.floor(step / 4) % 4], at, 0.3, 0.6);
      else if (row === 5) hiss(7500, at, 0.05, 0.22);
      else if (row === 6) { hiss(1600, at, 0.16, 0.4); tone('triangle', 200, at, 0.1, 0.3, 120); }
      else tone('sine', 155, at, 0.3, 0.95, 44);
    },
  };
}

/** Caja de ritmos: cada casilla es un sonido y el titular baila con ella. */
export default function Ritmo({ title }: { title: RefObject<HTMLHeadingElement | null> }) {
  const [steps, setSteps] = useState(() => (matchMedia('(max-width: 700px)').matches ? 8 : 16));
  const [song, setSong] = useState(0);
  const [cells, setCells] = useState(() => read(SONGS[0]));
  const [playing, setPlaying] = useState(false);
  const [focus, setFocus] = useState([0, 0]);
  const sound = useRef<ReturnType<typeof createSound> | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const live = useRef(cells);
  const brush = useRef<boolean | null>(null);
  live.current = cells;

  useEffect(() => {
    const narrow = matchMedia('(max-width: 700px)');
    const change = () => setSteps(narrow.matches ? 8 : 16);
    narrow.addEventListener('change', change);
    return () => narrow.removeEventListener('change', change);
  }, []);

  useEffect(() => () => { sound.current?.audio.close(); }, []);

  useEffect(() => {
    if (!playing) return;
    const { audio, play } = sound.current!;
    const letters = [...title.current!.querySelectorAll<HTMLElement>('[data-letter]')];
    const calm = reducedMotion();
    let step = 0;
    let next = audio.currentTime + 0.06;
    let queue: { step: number; at: number }[] = [];
    let frame = 0;

    // El sonido se programa con antelación; el dibujo espera a que suene de verdad.
    const schedule = () => {
      while (next < audio.currentTime + 0.14) {
        live.current.forEach((row, i) => { if (row[step]) play(i, step, next); });
        queue.push({ step, at: next });
        step = (step + 1) % steps;
        next += PACE;
      }
    };
    const show = () => {
      const due = queue.filter(item => item.at <= audio.currentTime);
      queue = queue.filter(item => item.at > audio.currentTime);
      const last = due.at(-1);
      if (last && grid.current) {
        grid.current.querySelectorAll('[data-now]').forEach(cell => cell.removeAttribute('data-now'));
        grid.current.querySelectorAll(`[data-step="${last.step}"]`).forEach(cell => cell.setAttribute('data-now', ''));
        if (!calm) {
          const beat = live.current.map(row => row[last.step]);
          const jump = (letter: HTMLElement | undefined, height: number) => letter?.animate([{ transform: 'none' }, { transform: `translateY(${-height}em)`, easing: 'ease-in' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
          for (let row = 0; row < 4; row++) if (beat[row]) jump(letters[Math.round((last.step / (steps - 1)) * (letters.length - 1))], 0.34 - row * 0.06);
          if (beat[7]) title.current!.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.018)' }, { transform: 'scale(1)' }], { duration: 220, easing: 'ease-out' });
        }
      }
      frame = requestAnimationFrame(show);
    };
    schedule();
    show();
    const timer = setInterval(schedule, 30);
    const hide = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener('visibilitychange', hide);
    return () => {
      clearInterval(timer);
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', hide);
      grid.current?.querySelectorAll('[data-now]').forEach(cell => cell.removeAttribute('data-now'));
    };
  }, [playing, steps, title]);

  const wakeSound = () => {
    sound.current ??= createSound();
    sound.current.audio.resume();
    return sound.current;
  };

  const set = (row: number, step: number, value: boolean) => {
    if (live.current[row][step] === value) return;
    setCells(all => all.map((line, i) => (i === row ? line.map((cell, k) => (k === step ? value : cell)) : line)));
    const { audio, play } = wakeSound();
    if (value && !playing) play(row, step, audio.currentTime + 0.01);
  };

  const cellAt = (event: PointerEvent) => {
    const cell = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-step]');
    return cell && grid.current!.contains(cell) ? [Number(cell.dataset.row), Number(cell.dataset.step)] : null;
  };

  const arrows = (event: KeyboardEvent) => {
    const move = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
    if (!move) return;
    event.preventDefault();
    const row = Math.max(0, Math.min(7, focus[0] + move[0]));
    const step = Math.max(0, Math.min(steps - 1, focus[1] + move[1]));
    setFocus([row, step]);
    grid.current!.querySelector<HTMLElement>(`[data-row="${row}"][data-step="${step}"]`)!.focus();
  };

  const change = () => {
    const next = (song + 1) % SONGS.length;
    setSong(next);
    setCells(read(SONGS[next]));
  };

  return (
    <div className="beat-block">
      <div className="play-tools">
        <button type="button" data-main="" onClick={() => { wakeSound(); setPlaying(!playing); }}>
          {playing ? <Pause size={18} fill="currentColor" aria-hidden="true" /> : <Play size={18} fill="currentColor" aria-hidden="true" />}{playing ? 'Parar' : 'Que suene'}
        </button>
        <button type="button" onClick={change}>Otro ritmo</button>
        <button type="button" onClick={() => setCells(all => all.map(row => row.map(() => false)))}>Vaciar</button>
      </div>
      <div className="beat" ref={grid} role="group" aria-label="Caja de ritmos" style={{ gridTemplateColumns: `repeat(${steps}, minmax(0, 1fr))` }} onKeyDown={arrows}
        onPointerDown={event => {
          const cell = event.pointerType !== 'touch' && !event.button && cellAt(event);
          if (!cell) return;
          brush.current = !live.current[cell[0]][cell[1]];
          set(cell[0], cell[1], brush.current);
        }}
        onPointerMove={event => {
          if (brush.current === null) return;
          if (!event.buttons) { brush.current = null; return; }
          const cell = cellAt(event);
          if (cell) set(cell[0], cell[1], brush.current);
        }}
        onPointerUp={() => { brush.current = null; }}>
        {cells.map((row, i) => row.slice(0, steps).map((on, step) => (
          <button key={`${i}-${step}`} type="button" data-row={i} data-step={step} data-half={Math.floor(step / 4) % 2 ? '' : undefined} aria-pressed={on} aria-label={`${ROWS[i]}, paso ${step + 1}`}
            tabIndex={focus[0] === i && focus[1] === step ? 0 : -1} onFocus={() => setFocus([i, step])}
            // Con ratón ya se ha marcado al pulsar; aquí llegan el dedo y el teclado.
            onClick={event => { if (!event.detail || (event.nativeEvent as globalThis.PointerEvent).pointerType === 'touch') set(i, step, !live.current[i][step]); }} />
        )))}
      </div>
      <p className="play-hint">Marca casillas para hacer tu ritmo: arriba las notas, abajo la batería.</p>
    </div>
  );
}
