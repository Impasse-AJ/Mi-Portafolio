import { useRef, type PointerEvent, type ReactNode } from 'react';
import { reducedMotion, useLienzo } from '../../useLienzo.ts';
import { Botella, Expediente, Mapa, Ticket } from './Barcos.tsx';

const STEP = 8;
const GRAVITY = 1500;

interface Floater {
  element: HTMLElement;
  width: number;
  height: number;
  home: number;
  x: number;
  y: number;
  angle: number;
  speedX: number;
  speedY: number;
  spin: number;
  wet: boolean;
}

const FLOATERS: { href: string; label: string; home: number; narrow?: boolean; art: ReactNode }[] = [
  { href: '#omazoku', label: 'Ir a Omazoku', home: 0.17, art: <Ticket /> },
  { href: '#briefcite', label: 'Ir a BriefCite AI', home: 0.5, art: <Expediente /> },
  { href: '#pokemon', label: 'Ir a Pokémon World Map', home: 0.83, art: <Mapa /> },
  { href: '#contacto', label: 'Ir a Contacto', home: 0.335, narrow: false, art: <Botella /> },
];

/** Barcos de papel hechos con un ticket, un expediente y un mapa, flotando en agua que responde. */
export default function Marea() {
  const box = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const sea = useRef({ width: 0, height: 0, level: 0, waves: new Float32Array(0), speeds: new Float32Array(0), drops: [] as { x: number; y: number; vx: number; vy: number; r: number }[], boats: [] as Floater[] });
  const held = useRef<{ boat: Floater; id: number; dx: number; dy: number; x: number; y: number; moved: number } | null>(null);
  const dragged = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });

  const surface = (x: number) => {
    const { waves, level } = sea.current;
    const place = Math.max(0, Math.min(waves.length - 1.001, x / STEP));
    const i = Math.floor(place);
    return level + waves[i] + ((waves[i + 1] ?? waves[i]) - waves[i]) * (place - i);
  };

  /** Empuja el agua alrededor de un punto. */
  const push = (x: number, amount: number, radius: number) => {
    const { speeds } = sea.current;
    const centre = x / STEP;
    const reach = radius / STEP;
    for (let i = Math.max(0, Math.floor(centre - reach)); i < Math.min(speeds.length, centre + reach); i++) speeds[i] += amount * (0.5 + 0.5 * Math.cos(((i - centre) / reach) * Math.PI));
  };

  const splash = (x: number, force: number) => {
    push(x, force, 70);
    if (reducedMotion()) return;
    const y = surface(x);
    for (let i = 0; i < Math.min(26, force / 18); i++) sea.current.drops.push({ x: x + (Math.random() - 0.5) * 60, y, vx: (Math.random() - 0.5) * 340, vy: -Math.random() * force * 0.95 - 90, r: 2 + Math.random() * 5 });
  };

  useLienzo(box, () => {
    const state = sea.current;
    const calm = reducedMotion();
    const behind = back.current!.getContext('2d')!;
    const ahead = front.current!.getContext('2d')!;
    const styles = getComputedStyle(box.current!);
    const color = (name: string) => styles.getPropertyValue(name).trim();

    const moveWater = (time: number, seconds: number) => {
      const { waves, speeds } = state;
      for (let pass = 0; pass < 2; pass++) {
        const dt = seconds / 2;
        for (let i = 0; i < waves.length; i++) {
          const left = waves[i - 1] ?? waves[i];
          const right = waves[i + 1] ?? waves[i];
          speeds[i] += ((left + right - 2 * waves[i]) * 1900 - waves[i] * 16 - speeds[i] * 0.95) * dt;
        }
        for (let i = 0; i < waves.length; i++) waves[i] = Math.max(-150, Math.min(150, waves[i] + speeds[i] * dt));
      }
      // Un oleaje suave que entra por los lados para que nunca esté quieta del todo.
      if (!calm && waves.length) {
        speeds[0] += Math.sin(time * 1.3) * 95 * seconds;
        speeds[waves.length - 1] += Math.sin(time * 0.9 + 1) * 95 * seconds;
      }
    };

    const moveBoat = (boat: Floater, seconds: number) => {
      const grip = held.current?.boat === boat ? held.current : null;
      if (grip) {
        boat.speedX += ((grip.x - boat.x) * 260 - boat.speedX * 24) * seconds;
        boat.speedY += ((grip.y - boat.y) * 260 - boat.speedY * 24) * seconds;
        boat.spin += (boat.speedX * 0.004 - boat.angle * 60 - boat.spin * 8) * seconds;
      } else {
        boat.speedY += GRAVITY * seconds;
        boat.speedX += (boat.home * state.width - boat.x) * 0.35 * seconds;
      }
      let under = 0;
      for (const side of [-0.34, 0, 0.34]) {
        const arm = side * boat.width;
        const x = boat.x + arm * Math.cos(boat.angle);
        const bottom = boat.y + arm * Math.sin(boat.angle) + boat.height * 0.5;
        const depth = Math.max(0, Math.min(1, (bottom - surface(x)) / (boat.height * 0.62)));
        under += depth / 3;
        if (grip) continue;
        const lift = (depth * 2.5 * GRAVITY) / 3;
        boat.speedY -= lift * seconds;
        boat.spin -= ((side * lift * 9) / boat.width) * seconds;
      }
      if (under > 0) {
        const wet = Math.min(1, under * 2);
        boat.speedX -= boat.speedX * 1.5 * wet * seconds;
        boat.speedY -= boat.speedY * 4.2 * wet * seconds;
        boat.spin -= (boat.spin * 4.5 + boat.angle * 9) * wet * seconds;
        push(boat.x, boat.speedY * 2.6 * seconds * wet, boat.width * 0.6);
        push(boat.x + Math.sign(boat.speedX) * boat.width * 0.4, -Math.abs(boat.speedX) * 1.1 * seconds * wet, boat.width * 0.35);
      } else boat.spin -= boat.angle * 5 * seconds;
      if (under > 0 && !boat.wet && boat.speedY > 240) splash(boat.x, Math.min(620, boat.speedY * 0.75));
      boat.wet = under > 0;
      boat.x += boat.speedX * seconds;
      boat.y += boat.speedY * seconds;
      boat.angle = Math.max(-1.1, Math.min(1.1, boat.angle + boat.spin * seconds));
      const edge = boat.width * 0.42;
      if (boat.x < edge || boat.x > state.width - edge) {
        boat.x = Math.max(edge, Math.min(state.width - edge, boat.x));
        boat.speedX *= -0.5;
      }
      if (boat.y > state.height + 20) boat.y = state.height + 20;
    };

    const separate = (seconds: number) => {
      const { boats } = state;
      for (let a = 0; a < boats.length; a++) {
        for (let b = a + 1; b < boats.length; b++) {
          const gap = boats[b].x - boats[a].x;
          const near = (boats[a].width + boats[b].width) * 0.5 - Math.abs(gap);
          if (near <= 0 || Math.abs(boats[a].y - boats[b].y) > boats[a].height) continue;
          const force = (Math.sign(gap) || 1) * near * 42 * seconds;
          boats[a].speedX -= force;
          boats[b].speedX += force;
        }
      }
    };

    // Cada capa es la misma ola desplazada, como un mar recortado en papel.
    const drawWater = (pen: CanvasRenderingContext2D, fill: string, lift: number, shift: number, scale: number) => {
      const { width, height, waves, level } = state;
      pen.beginPath();
      pen.moveTo(0, height);
      for (let i = 0; i < waves.length; i++) pen.lineTo(i * STEP, level + lift + waves[Math.min(waves.length - 1, Math.max(0, i + shift))] * scale + (shift ? Math.sin(i * 0.085 + shift) * 7 : 0));
      pen.lineTo(width, height);
      pen.closePath();
      pen.fillStyle = fill;
      pen.fill();
    };

    return {
      resize: (width, height) => {
        const first = !state.width;
        const columns = Math.ceil(width / STEP) + 2;
        Object.assign(state, { width, height, level: height * 0.6, waves: new Float32Array(columns), speeds: new Float32Array(columns) });
        const narrow = width < 700;
        state.boats = [...box.current!.querySelectorAll<HTMLElement>('.boat')].filter(element => element.offsetWidth).map((element, i) => {
          const previous = state.boats.find(boat => boat.element === element);
          const home = Number(element.dataset.home);
          return {
            element, width: element.offsetWidth, height: element.offsetHeight, home,
            x: previous && !first ? Math.min(previous.x, width) : home * width,
            // Al entrar caen al agua uno detrás de otro; sin movimiento, ya están en su sitio.
            y: previous && !first ? previous.y : calm ? state.level : -element.offsetHeight * (0.6 + i * (narrow ? 0.9 : 1.3)),
            angle: 0, speedX: 0, speedY: 0, spin: calm ? 0 : (i % 2 ? 1 : -1) * 0.6, wet: false,
          };
        });
      },
      frame: (time, seconds) => {
        if (seconds) {
          moveWater(time, seconds);
          state.boats.forEach(boat => { moveBoat(boat, seconds / 2); moveBoat(boat, seconds / 2); });
          separate(seconds);
        }
        for (const boat of state.boats) boat.element.style.transform = `translate(${boat.x - boat.width / 2}px, ${boat.y - boat.height / 2}px) rotate(${boat.angle}rad)`;
        behind.clearRect(0, 0, state.width, state.height);
        ahead.clearRect(0, 0, state.width, state.height);
        drawWater(behind, color('--water-back'), -20, 9, 0.75);
        drawWater(ahead, color('--water-top'), 0, 0, 1);
        drawWater(ahead, color('--water-mid'), state.height * 0.13, 14, 0.6);
        drawWater(ahead, color('--water-deep'), state.height * 0.27, -22, 0.35);
        ahead.fillStyle = color('--water-drop');
        state.drops = state.drops.filter(drop => {
          drop.vy += GRAVITY * 0.8 * seconds;
          drop.x += drop.vx * seconds;
          drop.y += drop.vy * seconds;
          ahead.beginPath();
          ahead.arc(drop.x, drop.y, drop.r, 0, 7);
          ahead.fill();
          return drop.vy < 0 || drop.y < surface(drop.x);
        });
      },
    };
  });

  const place = (event: PointerEvent) => {
    const { left, top } = box.current!.getBoundingClientRect();
    return { x: event.clientX - left, y: event.clientY - top };
  };

  const grab = (event: PointerEvent<HTMLElement>) => {
    if (event.button) return;
    const boat = sea.current.boats.find(item => item.element === event.currentTarget);
    if (!boat) return;
    const point = place(event);
    dragged.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
    held.current = { boat, id: event.pointerId, dx: boat.x - point.x, dy: boat.y - point.y, x: boat.x, y: boat.y, moved: 0 };
    event.currentTarget.dataset.held = '';
  };

  const move = (event: PointerEvent) => {
    const point = place(event);
    const before = lastPointer.current;
    lastPointer.current = point;
    const grip = held.current;
    if (grip && grip.id === event.pointerId) {
      grip.moved += Math.hypot(event.movementX, event.movementY);
      if (grip.moved > 8) dragged.current = true;
      grip.x = point.x + grip.dx;
      grip.y = point.y + grip.dy;
      return;
    }
    // Pasar el ratón por la superficie hace ondas.
    const near = Math.abs(point.y - surface(point.x));
    if (near < 90) push(point.x, Math.max(-60, Math.min(60, (point.y - before.y) * 3.5 + Math.abs(point.x - before.x) * 0.9)) * (1 - near / 90), 46);
  };

  const release = (event: PointerEvent<HTMLElement>) => {
    if (held.current?.id !== event.pointerId) return;
    delete held.current.boat.element.dataset.held;
    held.current = null;
  };

  return (
    <div className="tide-block">
      <p className="play-hint">Coge un barco y lánzalo al agua. Si solo lo tocas, te lleva al proyecto.</p>
      <div className="tide" ref={box} onPointerMove={move} onPointerDown={event => { if (!(event.target as Element).closest('.boat')) splash(place(event).x, 480); }}>
        <canvas ref={back} aria-hidden="true" />
        {FLOATERS.map(({ href, label, home, narrow, art }) => (
          <a key={href} className="boat" href={href} aria-label={label} data-home={home} data-wide={narrow === false ? '' : undefined} draggable={false}
            onPointerDown={grab} onPointerUp={release} onPointerCancel={release} onClick={event => { if (dragged.current) event.preventDefault(); dragged.current = false; }}>
            {art}
          </a>
        ))}
        <canvas ref={front} className="tide-front" aria-hidden="true" />
      </div>
    </div>
  );
}
