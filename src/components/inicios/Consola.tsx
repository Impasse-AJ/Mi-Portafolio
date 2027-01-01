import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import '@fontsource-variable/jetbrains-mono/wght.css';
import { PERSONAL_INFO } from '../../data.ts';
import { pingServer, readConnection, SERVERS } from '../../servidor.ts';

type Line = { kind: 'order' | 'plain' | 'good' | 'bad'; content: ReactNode };

const SHORTCUTS = ['comprobar pokemon-world.es', 'comprobar omazoku.es', 'proyectos', 'quien', 'cv'];
const HELP = [
  ['comprobar <web>', 'mira si una de mis webs responde y cómo va cifrada'],
  ['proyectos', 'lo que he hecho'],
  ['quien', 'quién soy'],
  ['cv', 'abre mi currículum'],
  ['contacto', 'cómo escribirme'],
  ['limpiar', 'borra la pantalla'],
];

/** Consola de verdad: las comprobaciones se hacen en el momento contra los servidores. */
export default function Consola({ onOpenCV }: { onOpenCV: () => void }) {
  const [lines, setLines] = useState<Line[]>([{ kind: 'plain', content: 'Escribe una orden o toca una de las de abajo. Con «ayuda» las ves todas.' }]);
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const history = useRef<string[]>([]);
  const cursor = useRef(0);
  const screen = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { screen.current!.scrollTop = screen.current!.scrollHeight; }, [lines]);

  const print = (kind: Line['kind'], content: ReactNode) => setLines(all => [...all.slice(-60), { kind, content }]);

  const check = async (host: string) => {
    const server = SERVERS.find(item => item.host === host.replace(/^https?:\/\/|\/$/g, ''));
    if (!server) return print('bad', `Solo compruebo mis webs: ${SERVERS.map(item => item.host).join(', ')}.`);
    print('plain', `Conectando con ${server.host}…`);
    try {
      const { tls, http, city } = await readConnection(server.host);
      print('good', `HTTPS correcto: ${tls} y ${http}`);
      print('good', `Entrada por Cloudflare en ${city}`);
      const times = [];
      for (let visit = 0; visit < 3; visit += 1) times.push(await pingServer(server));
      print('good', `Mi servidor responde en ${Math.round(times.sort((a, b) => a - b)[1])} ms`);
    } catch {
      print('bad', `${server.host} no ha respondido.`);
    }
  };

  const run = async (text: string) => {
    const order = text.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (!order || busy) return;
    history.current.push(text.trim());
    cursor.current = history.current.length;
    setValue('');
    print('order', text.trim());
    const [name, ...rest] = order.split(/\s+/);
    setBusy(true);
    if (name === 'ayuda' || name === 'help') HELP.forEach(([command, about]) => print('plain', <><b>{command}</b> {about}</>));
    else if (name === 'comprobar' || name === 'ping') await check(rest[0] ?? SERVERS[0].host);
    else if (name === 'proyectos' || name === 'ls') {
      print('plain', <><a href="#omazoku">Omazoku</a> reparte los gastos de casa con una foto del ticket</>);
      print('plain', <><a href="#briefcite">BriefCite AI</a> resume expedientes legales y cita cada frase</>);
      print('plain', <><a href="#pokemon">Pokémon World Map</a> enseña qué Pokémon hay en cada país según el tiempo</>);
    } else if (name === 'quien' || name === 'whoami') print('plain', `${PERSONAL_INFO.name}, desarrollador full stack en Madrid. Busco un puesto junior.`);
    else if (name === 'cv') { print('good', 'Abriendo el currículum…'); onOpenCV(); }
    else if (name === 'contacto') print('plain', <a href={`mailto:${PERSONAL_INFO.email}`}>{PERSONAL_INFO.email}</a>);
    else if (name === 'limpiar' || name === 'clear') setLines([]);
    else if (name === 'sudo') print('bad', 'Buen intento, pero aquí no tienes permisos.');
    else print('bad', `No conozco «${name}». Prueba con «ayuda».`);
    setBusy(false);
  };

  return (
    <section className="console" aria-label="Consola para probar mis webs">
      <div className="console-screen" ref={screen} onClick={() => !getSelection()?.toString() && input.current!.focus()}>
        <div role="log">
          {lines.map(({ kind, content }, index) => <p key={index} data-kind={kind}>{content}</p>)}
        </div>
        <form onSubmit={event => { event.preventDefault(); run(value); }}>
          <label htmlFor="orden" className="sr-only">Orden</label>
          <input id="orden" ref={input} value={value} onChange={event => setValue(event.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="go"
            placeholder={busy ? 'Comprobando…' : 'ayuda'}
            onKeyDown={event => {
              const by = { ArrowUp: -1, ArrowDown: 1 }[event.key];
              if (!by) return;
              event.preventDefault();
              cursor.current = Math.min(history.current.length, Math.max(0, cursor.current + by));
              setValue(history.current[cursor.current] ?? '');
            }} />
        </form>
      </div>
      <div className="console-orders">
        {SHORTCUTS.map(order => <button key={order} type="button" disabled={busy} onClick={() => run(order)}>{order}</button>)}
      </div>
    </section>
  );
}
