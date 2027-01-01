import { useEffect, useRef, useState } from 'react';

const RIVALS = [
  { host: 'pokemon-world.es', ping: 'https://pokemon-world.es/api/health' },
  { host: 'omazoku.es', ping: 'https://omazoku.es/favicon.svg' },
  { host: 'abrahampauta.com', ping: 'https://abrahampauta.com/' },
];
const TRACK_MS = 800; // lo que tarda una bola en recorrer toda la pista
const GIVE_UP_MS = 2500;
const TICKS = [0, 200, 400, 600, 800];
const CITIES: Record<string, string> = {
  MAD: 'Madrid', BCN: 'Barcelona', LIS: 'Lisboa', CDG: 'París', MRS: 'Marsella', LHR: 'Londres', FRA: 'Fráncfort', AMS: 'Ámsterdam', MXP: 'Milán',
};

type Phase = 'idle' | 'armed' | 'running' | 'done' | 'early' | 'offline';

/** Petición real al servidor: la dirección única evita las copias guardadas. Sin leer el contenido, solo importa cuándo llega. */
const hit = (url: string, limit = GIVE_UP_MS) =>
  fetch(`${url}?visita=${Date.now()}${Math.random().toString(36).slice(2, 7)}`, { mode: 'no-cors', cache: 'no-store', signal: AbortSignal.timeout(limit) });

/** Datos de la conexión que da Cloudflare en cada dominio. */
async function readConnection(host: string) {
  const text = await (await fetch(`https://${host}/cdn-cgi/trace`, { cache: 'no-store', signal: AbortSignal.timeout(GIVE_UP_MS) })).text();
  const values = Object.fromEntries(text.trim().split('\n').map(line => line.split(/=(.*)/s).slice(0, 2)));
  if (!values.tls?.startsWith('TLS')) return '';
  const city = CITIES[values.colo] ?? values.colo;
  return `HTTPS con ${values.tls.replace('TLSv', 'TLS ')} y ${values.http.toUpperCase()}, entrando por Cloudflare en ${city}`;
}

const position = (ms: number) => Math.min(1, ms / TRACK_MS);

function Lane({ name, who, ms, running, still }: { name: string; who: 'you' | 'server'; ms: number | null; running: boolean; still: boolean }) {
  const ball = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ball.current!;
    const place = (value: number) => element.style.setProperty('--at', String(position(value)));
    if (ms !== null) return place(ms);
    if (!running || still) return place(0);
    const start = performance.now();
    let frame = requestAnimationFrame(function roll(now) {
      place(Math.max(0, now - start));
      frame = requestAnimationFrame(roll);
    });
    return () => cancelAnimationFrame(frame);
  }, [ms, running, still]);

  return (
    <div className="lane" data-who={who}>
      <span className="lane-name">{name}</span>
      <span className="lane-track"><span className="lane-ball" ref={ball} /></span>
      <span className="lane-time num">{ms === null ? '' : `${Math.round(ms)} ms`}</span>
    </div>
  );
}

/** Dos bolas salen a la vez: una la para quien juega y la otra, el servidor cuando responde. */
export default function Duelo() {
  const [rival, setRival] = useState(RIVALS[0]);
  const [phase, setPhase] = useState<Phase>('idle');
  const [you, setYou] = useState<number | null>(null);
  const [server, setServer] = useState<number | null>(null);
  const [score, setScore] = useState({ you: 0, server: 0 });
  const [connection, setConnection] = useState<Record<string, string>>({});
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const round = useRef(0);
  const startedAt = useRef(0);
  const stoppedAt = useRef(-Infinity);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => { round.current = -1; clearTimeout(timer.current); }, []);

  const reset = (next: Phase) => {
    round.current += 1;
    clearTimeout(timer.current);
    setYou(null);
    setServer(null);
    setPhase(next);
    return round.current;
  };

  const start = async () => {
    const id = reset('armed');
    if (!connection[rival.host]) {
      readConnection(rival.host).then(text => setConnection(all => ({ ...all, [rival.host]: text })), () => {});
    }
    // La primera petición abre la conexión; así la que se mide es solo la ida y vuelta.
    try { await hit(rival.ping, 6000); } catch { if (round.current === id) setPhase('offline'); return; }
    if (round.current !== id) return;
    timer.current = setTimeout(async () => {
      startedAt.current = performance.now();
      setPhase('running');
      timer.current = setTimeout(() => round.current === id && setYou(current => current ?? GIVE_UP_MS), GIVE_UP_MS);
      try {
        await hit(rival.ping);
        if (round.current === id) setServer(performance.now() - startedAt.current);
      } catch {
        if (round.current === id) reset('offline');
      }
    }, 900 + Math.random() * 1700);
  };

  const stop = () => {
    const now = performance.now();
    stoppedAt.current = now;
    if (phase === 'armed') reset('early');
    else if (phase === 'running') setYou(current => current ?? now - startedAt.current);
  };

  useEffect(() => {
    if (phase !== 'running' || you === null || server === null) return;
    clearTimeout(timer.current);
    setPhase('done');
    setScore(current => (you < server ? { ...current, you: current.you + 1 } : { ...current, server: current.server + 1 }));
  }, [phase, you, server]);

  const playing = phase === 'armed' || phase === 'running';
  const gap = you !== null && server !== null ? Math.round(Math.abs(you - server)) : 0;
  const message = {
    idle: 'La otra se para sola cuando mi servidor responde a una petición real.',
    armed: 'Preparado. Salen en cualquier momento…',
    running: '¡Ya!',
    early: 'Te has adelantado: aún no habían salido.',
    offline: `${rival.host} no ha respondido. Prueba con otro servidor.`,
    done: you !== null && server !== null && (you >= GIVE_UP_MS ? 'Se te ha escapado la bola.'
      : you < server ? `Has ganado por ${gap} ms. Poca gente lo consigue.` : `Mi servidor te ha ganado por ${gap} ms.`),
  }[phase];

  return (
    <section className="duel" aria-labelledby="duel-title" data-phase={phase}>
      <h2 id="duel-title">Para tu bola antes que mi servidor</h2>
      <div className="duel-rivals" role="group" aria-label="Servidor contra el que juegas">
        {RIVALS.map(option => (
          <button key={option.host} type="button" aria-pressed={option === rival} disabled={playing}
            onClick={() => { setRival(option); reset('idle'); }}>{option.host}</button>
        ))}
      </div>
      <div className="duel-lanes" aria-hidden="true">
        <Lane name="Tú" who="you" ms={you !== null && you >= GIVE_UP_MS ? TRACK_MS : you} running={phase === 'running'} still={still} />
        <Lane name="Servidor" who="server" ms={server} running={phase === 'running'} still={still} />
        <div className="duel-ticks num">{TICKS.map(tick => <span key={tick} style={{ '--at': tick / TRACK_MS } as React.CSSProperties}>{tick}{tick === TRACK_MS && ' ms'}</span>)}</div>
      </div>
      <button type="button" className="button duel-button"
        onPointerDown={() => playing && stop()}
        onKeyDown={event => { if (playing && !event.repeat && (event.key === ' ' || event.key === 'Enter')) { event.preventDefault(); stop(); } }}
        onClick={() => { if (!playing && performance.now() - stoppedAt.current > 450) start(); }}>
        {playing ? '¡Parar!' : phase === 'idle' ? 'Soltar las bolas' : 'Otra vez'}
      </button>
      <p className="duel-message" role="status">{message}</p>
      <p className="duel-note">
        {score.you + score.server > 0 && <span className="num">Tú {score.you}, servidor {score.server}. </span>}
        {connection[rival.host] && phase !== 'idle' ? `${connection[rival.host]}.` : ''}
      </p>
    </section>
  );
}
