import { useEffect, useRef, useState } from 'react';

const CUBE = 44;
const GROUND = 34;
const GRAVITY = 2900;
const JUMP = 900;
const ERRORS = [
  { code: '404', width: 62, height: 48 },
  { code: '403', width: 62, height: 66 },
  { code: '500', width: 62, height: 84 },
  { code: '502', width: 104, height: 48 },
  { code: '503', width: 104, height: 66 },
];

interface Block { x: number; code: string; width: number; height: number; passed: boolean }

/** Un cubo que salta los errores que puede dar un servidor. */
export default function Salto() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<'idle' | 'running' | 'over'>('idle');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => { try { return Number(localStorage.getItem('salto')) || 0; } catch { return 0; } });
  const [killer, setKiller] = useState('');
  const jump = useRef(() => {});
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const element = canvas.current!;
    const pen = element.getContext('2d')!;
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let y = 0;
    let speedY = 0;
    let angle = 0;
    let count = 0;
    let gap = 0;
    let blocks: Block[] = [];
    let alive = true;

    const color = (name: string) => getComputedStyle(element).getPropertyValue(name).trim();
    const box = (x: number, top: number, w: number, h: number, radius: number) => { pen.beginPath(); pen.roundRect(x, top, w, h, radius); pen.fill(); };
    const cubeX = () => Math.max(28, Math.min(width * 0.2, width / 2 - 320));

    const draw = () => {
      pen.clearRect(0, 0, width, height);
      const floor = height - GROUND;
      pen.fillStyle = color('--game-floor');
      pen.fillRect(0, floor, width, GROUND);
      pen.textAlign = 'center';
      pen.textBaseline = 'middle';
      pen.font = '750 20px "Bricolage Grotesque Variable", sans-serif';
      for (const block of blocks) {
        pen.fillStyle = color('--game-block');
        box(block.x, floor - block.height, block.width, block.height, 8);
        pen.fillStyle = color('--game-block-ink');
        pen.fillText(block.code, block.x + block.width / 2, floor - block.height / 2 + 1);
      }
      pen.save();
      pen.translate(cubeX() + CUBE / 2, floor - y - CUBE / 2);
      pen.rotate(angle);
      pen.fillStyle = color('--game-cube');
      box(-CUBE / 2, -CUBE / 2, CUBE, CUBE, 9);
      pen.fillStyle = color('--game-cube-ink');
      box(4, -10, 6, 12, 3);
      box(-9, -10, 6, 12, 3);
      pen.restore();
    };

    const addBlock = (x: number) => {
      const kinds = count < 4 ? ERRORS.slice(0, 2) : ERRORS;
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      blocks.push({ ...kind, x, passed: false });
    };

    const step = (now: number) => {
      const time = Math.min(0.032, (now - last) / 1000);
      last = now;
      const speed = Math.min(620, 340 + count * 11) * Math.min(1, 0.72 + width / 2600);
      speedY -= GRAVITY * time;
      y = Math.max(0, y + speedY * time);
      if (y === 0) { speedY = 0; angle = Math.round(angle / (Math.PI / 2)) * (Math.PI / 2); } else angle += time * 5.1;
      gap -= speed * time;
      if (gap <= 0) { addBlock(width + 20); gap = speed * (1.05 + Math.random() * 0.8); }
      const x = cubeX();
      for (const block of blocks) {
        block.x -= speed * time;
        if (!block.passed && block.x + block.width < x) { block.passed = true; count += 1; setScore(count); }
        // Seis píxeles de margen: rozar una esquina no cuenta como choque.
        if (block.x + 6 < x + CUBE && block.x + block.width - 6 > x && y < block.height - 6) return finish(block.code);
      }
      blocks = blocks.filter(block => block.x + block.width > -20);
      draw();
      frame = requestAnimationFrame(step);
    };

    const finish = (code: string) => {
      alive = false;
      draw();
      setKiller(code);
      setState('over');
      setBest(current => {
        const next = Math.max(current, count);
        try { localStorage.setItem('salto', String(next)); } catch { /* sin almacenamiento, el récord dura lo que la visita */ }
        return next;
      });
    };

    jump.current = () => { if (y === 0) speedY = JUMP; };

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      width = element.clientWidth;
      height = element.clientHeight;
      element.width = width * ratio;
      element.height = height * ratio;
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (state === 'idle') { blocks = []; count = 0; for (let x = cubeX() + 260, at = 0; x < width; x += 300, at += 1) blocks.push({ ...ERRORS[at % ERRORS.length], x, passed: false }); }
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    const repaint = new MutationObserver(draw);
    repaint.observe(document.documentElement, { attributes: true });
    document.fonts.ready.then(draw);

    if (state !== 'running') return () => { observer.disconnect(); repaint.disconnect(); };

    last = performance.now();
    gap = 500;
    frame = requestAnimationFrame(step);
    const key = (event: KeyboardEvent) => {
      if (!alive || (event.key !== ' ' && event.key !== 'ArrowUp')) return;
      event.preventDefault();
      if (!event.repeat) jump.current();
    };
    const leave = () => alive && document.hidden && setState('idle');
    const visible = new IntersectionObserver(([entry]) => alive && !entry.isIntersecting && setState('idle'));
    visible.observe(element);
    window.addEventListener('keydown', key);
    document.addEventListener('visibilitychange', leave);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      repaint.disconnect();
      visible.disconnect();
      window.removeEventListener('keydown', key);
      document.removeEventListener('visibilitychange', leave);
    };
  // Al terminar no se vuelve a montar la partida: se queda a la vista el choque.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state === 'over' ? 'running' : state]);

  // Con retraso, para que la última pulsación de salto no empiece otra partida.
  useEffect(() => {
    if (state !== 'over') return;
    const timer = setTimeout(() => button.current?.focus({ preventScroll: true }), 500);
    return () => clearTimeout(timer);
  }, [state]);

  const start = () => { setScore(0); setState('idle'); requestAnimationFrame(() => setState('running')); };

  return (
    <section className="jump" aria-label="Juego: salta los errores" data-state={state}>
      <div className="jump-head" role="status">
        {state === 'idle' && <p>Salta los errores del servidor con la barra espaciadora o tocando la pantalla.</p>}
        {state === 'running' && <p className="num"><strong>{score}</strong></p>}
        {state === 'over' && <p className="num">Te ha parado un error {killer}. Has saltado {score}; tu récord es {best}.</p>}
      </div>
      <canvas ref={canvas} onPointerDown={event => { if (state === 'running') { event.preventDefault(); jump.current(); } }} />
      {state !== 'running' && <button type="button" ref={button} className="button jump-button" onClick={start}>{state === 'idle' ? 'Jugar' : 'Otra vez'}</button>}
    </section>
  );
}
