import { useEffect, useRef, type PointerEvent } from 'react';

const STEP = 8;
const GRAVITY = 1500;
/** Lo más que puede levantarse una ola sobre el nivel del agua. */
const CREST = 130;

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
  /** Recién soltado bajo el agua: sube sin freno y salta. */
  rising: boolean;
}

// Son imágenes porque Firefox redibuja un SVG entero cada vez que gira.
// El SVG del que salen está en el historial: src/components/inicios/Barcos.tsx, f4210b9.
const FLOATERS = [
  { href: '#omazoku', label: 'Ir a Omazoku', home: 0.17, image: 'ticket', width: 640, height: 370 },
  { href: '#briefcite', label: 'Ir a BriefCite AI', home: 0.5, image: 'expediente', width: 640, height: 370 },
  { href: '#pokemon', label: 'Ir a Pokémon World Map', home: 0.83, image: 'mapa', width: 640, height: 370 },
  { href: '#contacto', label: 'Ir a Contacto', home: 0.335, image: 'botella', width: 360, height: 160 },
];

/** Ola que se repite cada `period` píxeles; el CSS la desplaza justo un periodo para que no se note el corte. */
const wave = (period: number, rise: number) => `M0 ${rise}q${period / 4} ${-rise * 2} ${period / 2} 0${`t${period / 2} 0`.repeat(Math.ceil(8800 / period))}V900H0Z`;

const Drift = ({ name, period, rise }: { name: string; period: number; rise: number }) => (
  <svg className="tide-drift" data-layer={name} width="4400" height="900" aria-hidden="true"><path d={wave(period, rise)} /></svg>
);

/** Barcos de papel hechos con un ticket, un expediente y un mapa, flotando en agua transparente que responde. */
export default function Marea() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sea = useRef({ width: 0, height: 0, level: 0, waves: new Float32Array(0), speeds: new Float32Array(0), drops: [] as { x: number; y: number; vx: number; vy: number; r: number }[], boats: [] as Floater[] });
  const held = useRef<{ boat: Floater; id: number; dx: number; dy: number; x: number; y: number; moved: number } | null>(null);
  const dragged = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  const calm = useRef(false);

  const surface = (x: number) => {
    const { waves, level } = sea.current;
    const place = Math.max(0, Math.min(waves.length - 1.001, x / STEP));
    const i = Math.floor(place);
    return level + waves[i] + ((waves[i + 1] ?? waves[i]) - waves[i]) * (place - i);
  };

  /** Lo más abajo que puede estar un barco sin salirse del mar. */
  const deepest = (boat: Floater) => Math.max(sea.current.level, sea.current.height - boat.height * 0.5 - 10);

  /** Empuja el agua alrededor de un punto. */
  const push = (x: number, amount: number, radius: number) => {
    const { speeds } = sea.current;
    const centre = x / STEP;
    const reach = radius / STEP;
    for (let i = Math.max(0, Math.floor(centre - reach)); i < Math.min(speeds.length, centre + reach); i++) speeds[i] += amount * (0.5 + 0.5 * Math.cos(((i - centre) / reach) * Math.PI));
  };

  const splash = (x: number, force: number) => {
    push(x, force, 70);
    if (calm.current) return;
    const y = surface(x);
    for (let i = 0; i < Math.min(22, force / 20); i++) sea.current.drops.push({ x: x + (Math.random() - 0.5) * 60, y, vx: (Math.random() - 0.5) * 340, vy: -Math.random() * Math.min(430, force * 0.95) - 70, r: 2 + Math.random() * 5 });
  };

  useEffect(() => {
    const state = sea.current;
    const element = box.current!;
    const pen = canvas.current!.getContext('2d')!;
    const colors = { water: '', crest: '', drop: '' };
    calm.current = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const moveWater = (time: number, seconds: number) => {
      const { waves, speeds } = state;
      // Un oleaje suave que recorre el agua para que los barcos se mezan siempre.
      const swell = calm.current ? 0 : state.height * 0.04;
      for (let pass = 0; pass < 2; pass++) {
        const dt = seconds / 2;
        for (let i = 0; i < waves.length; i++) {
          const left = waves[i - 1] ?? waves[i];
          const right = waves[i + 1] ?? waves[i];
          speeds[i] += ((left + right - 2 * waves[i]) * 1900 - (waves[i] - swell * Math.sin(i * STEP * 0.009 - time * 1.25)) * 16 - speeds[i] * 1.3) * dt;
        }
        for (let i = 0; i < waves.length; i++) waves[i] = Math.max(-CREST + 8, Math.min(CREST, waves[i] + speeds[i] * dt));
      }
    };

    // El barco cogido va pegado al puntero; solo se guarda su velocidad para cuando se suelte.
    const carryBoat = (boat: Floater, grip: { x: number; y: number }, seconds: number) => {
      const follow = Math.min(1, seconds * 18);
      const reach = (value: number) => Math.max(-1800, Math.min(1800, value / seconds));
      boat.speedX += (reach(grip.x - boat.x) - boat.speedX) * follow;
      boat.speedY += (reach(grip.y - boat.y) - boat.speedY) * follow;
      boat.x = grip.x;
      boat.y = grip.y;
      boat.spin += (boat.speedX * 0.03 - boat.angle * 120 - boat.spin * 14) * seconds;
      boat.angle = Math.max(-0.5, Math.min(0.5, boat.angle + boat.spin * seconds));
      boat.wet = boat.y + boat.height * 0.5 > surface(boat.x);
      if (boat.wet) push(boat.x, boat.speedY * 1.6 * seconds, boat.width * 0.6);
    };

    const moveBoat = (boat: Floater, seconds: number) => {
      boat.speedY += GRAVITY * seconds;
      boat.speedX += (boat.home * state.width - boat.x) * 0.35 * seconds;
      let under = 0;
      for (const side of [-0.34, 0, 0.34]) {
        const arm = side * boat.width;
        const x = boat.x + arm * Math.cos(boat.angle);
        const bottom = boat.y + arm * Math.sin(boat.angle) + boat.height * 0.5;
        const depth = Math.max(0, Math.min(1, (bottom - surface(x)) / (boat.height * 0.4)));
        under += depth / 3;
        const lift = (depth * 2.5 * GRAVITY) / 3;
        boat.speedY -= lift * seconds;
        boat.spin -= ((side * lift * 9) / boat.width) * seconds;
      }
      if (under > 0) {
        const wet = Math.min(1, under * 2);
        boat.speedX -= boat.speedX * 1.5 * wet * seconds;
        // Al subir se frena más que al bajar: si no, el agua los escupe y no paran de rebotar.
        boat.speedY -= boat.speedY * (boat.rising ? 1.5 : boat.speedY < 0 ? 16 : 10) * wet * seconds;
        boat.spin -= (boat.spin * 9 + boat.angle * 9) * wet * seconds;
        push(boat.x, boat.speedY * 1.2 * seconds * wet, boat.width * 0.6);
        push(boat.x + Math.sign(boat.speedX) * boat.width * 0.4, -Math.abs(boat.speedX) * 1.1 * seconds * wet, boat.width * 0.35);
      } else boat.spin -= boat.angle * 5 * seconds;
      if (under > 0 !== boat.wet && Math.abs(boat.speedY) > 240) splash(boat.x, Math.min(380, Math.abs(boat.speedY) * 0.45));
      boat.wet = under > 0;
      if (!boat.wet || boat.speedY > 60) boat.rising = false;
      boat.x += boat.speedX * seconds;
      boat.y += boat.speedY * seconds;
      boat.angle = Math.max(-1.1, Math.min(1.1, boat.angle + boat.spin * seconds));
      const edge = boat.width * 0.42;
      if (boat.x < edge || boat.x > state.width - edge) {
        boat.x = Math.max(edge, Math.min(state.width - edge, boat.x));
        boat.speedX *= -0.5;
      }
      if (boat.y > deepest(boat)) {
        boat.y = deepest(boat);
        boat.speedY = Math.min(0, boat.speedY);
      }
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

    // El lienzo es el agua transparente que pasa por delante; las capas del fondo son SVG que mueve el CSS.
    const draw = (seconds: number) => {
      const { width, waves, boats } = state;
      for (const boat of boats) boat.element.style.transform = `translate3d(${boat.x - boat.width / 2}px, ${boat.y - boat.height / 2}px, 0) rotate(${boat.angle}rad)`;
      pen.clearRect(0, 0, width, CREST + state.height);
      pen.beginPath();
      pen.moveTo(0, CREST + state.height);
      pen.lineTo(0, CREST + waves[0]);
      for (let i = 1; i < waves.length - 1; i += 2) pen.quadraticCurveTo(i * STEP, CREST + waves[i], (i + 1) * STEP, CREST + waves[i + 1]);
      pen.lineTo(width, CREST + state.height);
      pen.fillStyle = colors.water;
      pen.fill();
      pen.beginPath();
      pen.moveTo(0, CREST + waves[0]);
      for (let i = 1; i < waves.length - 1; i += 2) pen.quadraticCurveTo(i * STEP, CREST + waves[i], (i + 1) * STEP, CREST + waves[i + 1]);
      pen.strokeStyle = colors.crest;
      pen.lineWidth = 3;
      pen.stroke();
      if (!state.drops.length) return;
      pen.fillStyle = colors.drop;
      pen.beginPath();
      state.drops = state.drops.filter(drop => {
        drop.vy += GRAVITY * 0.8 * seconds;
        drop.x += drop.vx * seconds;
        drop.y += drop.vy * seconds;
        const y = drop.y - state.level + CREST;
        pen.moveTo(drop.x + drop.r, y);
        pen.arc(drop.x, y, drop.r, 0, 7);
        return drop.vy < 0 || drop.y < surface(drop.x);
      });
      pen.fill();
    };

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = element;
      if (!width) return;
      const first = !state.width;
      const level = Math.round(height * 0.6);
      const columns = Math.ceil(width / STEP / 2) * 2 + 3;
      if (columns !== state.waves.length) Object.assign(state, { waves: new Float32Array(columns), speeds: new Float32Array(columns) });
      Object.assign(state, { width, height, level });
      const ratio = Math.min(1.6, devicePixelRatio);
      const band = CREST + height - level;
      canvas.current!.width = Math.round(width * ratio);
      canvas.current!.height = Math.round(band * ratio);
      canvas.current!.style.cssText = `top:${level - CREST}px;height:${band}px`;
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      const narrow = width < 700;
      state.boats = [...element.querySelectorAll<HTMLElement>('.boat')].filter(boat => boat.offsetWidth).map((boat, i) => {
        const previous = state.boats.find(item => item.element === boat);
        const home = Number(boat.dataset.home);
        return {
          element: boat, width: boat.offsetWidth, height: boat.offsetHeight, home,
          x: previous && !first ? Math.min(previous.x, width) : home * width,
          // Al entrar caen al agua uno detrás de otro; sin movimiento, ya están en su sitio.
          y: previous && !first ? previous.y : calm.current ? level : -boat.offsetHeight * (0.6 + i * (narrow ? 0.9 : 1.3)),
          angle: 0, speedX: 0, speedY: 0, spin: calm.current ? 0 : (i % 2 ? 1 : -1) * 0.6, wet: false, rising: false,
        };
      });
      paint();
    };

    const paint = () => {
      if (!state.width) return;
      const styles = getComputedStyle(element);
      colors.water = styles.getPropertyValue('--water-film').trim();
      colors.crest = styles.getPropertyValue('--water-crest').trim();
      colors.drop = styles.getPropertyValue('--water-drop').trim();
      draw(0);
    };

    let request = 0;
    let last = 0;
    let pace = 1 / 60;
    const loop = (now: number) => {
      request = requestAnimationFrame(loop);
      const elapsed = now - last;
      // En pantallas de más de 180 Hz basta uno de cada dos fotogramas: así el ritmo es constante.
      if (elapsed < 5.5) return;
      last = now;
      // El navegador redondea la hora a milisegundos; suavizarla evita que los barcos tiemblen.
      pace += (Math.min(0.033, elapsed / 1000) - pace) * 0.2;
      moveWater(now / 1000, pace);
      for (const boat of state.boats) {
        if (held.current?.boat.element === boat.element) carryBoat(boat, held.current, pace);
        else { moveBoat(boat, pace / 2); moveBoat(boat, pace / 2); }
      }
      separate(pace);
      draw(pace);
    };

    const size = new ResizeObserver(resize);
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(request);
      element.toggleAttribute('data-still', !entry.isIntersecting);
      if (!entry.isIntersecting) return;
      last = performance.now();
      request = requestAnimationFrame(loop);
    });
    const theme = new MutationObserver(paint);
    size.observe(element);
    visible.observe(element);
    theme.observe(document.documentElement, { attributeFilter: ['class'] });
    return () => {
      cancelAnimationFrame(request);
      size.disconnect();
      visible.disconnect();
      theme.disconnect();
    };
    // La escena se crea una sola vez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      const { level, width } = sea.current;
      const edge = grip.boat.width * 0.42;
      grip.x = Math.max(edge, Math.min(width - edge, point.x + grip.dx));
      grip.y = point.y + grip.dy;
      // Bajo el agua cuesta cada vez más hundirlo y nunca pasa del fondo.
      const room = deepest(grip.boat) - level;
      if (grip.y > level) grip.y = level + room * (1 - Math.exp((level - grip.y) / Math.max(1, room)));
      return;
    }
    // Pasar el ratón por la superficie hace ondas.
    const near = Math.abs(point.y - surface(point.x));
    if (near < 90) push(point.x, Math.max(-60, Math.min(60, (point.y - before.y) * 3.5 + Math.abs(point.x - before.x) * 0.9)) * (1 - near / 90), 46);
  };

  const release = (event: PointerEvent<HTMLElement>) => {
    if (held.current?.id !== event.pointerId) return;
    const { boat } = held.current;
    delete boat.element.dataset.held;
    boat.rising = dragged.current && boat.y > sea.current.level + boat.height * 0.15;
    held.current = null;
  };

  return (
    <div className="tide-block">
      <p className="tide-hint">Lanza un barco al aire, o húndelo y suéltalo. Si solo lo tocas, te lleva al proyecto.</p>
      <div className="tide" ref={box} onPointerMove={move} onPointerDown={event => { if (!(event.target as Element).closest('.boat')) splash(place(event).x, 480); }}>
        <Drift name="back" period={520} rise={11} />
        <Drift name="mid" period={640} rise={10} />
        <Drift name="deep" period={800} rise={8} />
        {FLOATERS.map(({ href, label, home, image, width, height }) => (
          <a key={href} className="boat" href={href} aria-label={label} data-home={home} data-kind={image} draggable={false}
            onPointerDown={grab} onPointerUp={release} onPointerCancel={release} onClick={event => { if (dragged.current) event.preventDefault(); dragged.current = false; }}>
            <img src={`/barcos/${image}.webp`} width={width} height={height} alt="" draggable={false} />
          </a>
        ))}
        <canvas ref={canvas} aria-hidden="true" />
      </div>
    </div>
  );
}
