export const SERVERS = [
  { host: 'pokemon-world.es', path: '/api/health' },
  { host: 'omazoku.es', path: '/favicon.svg' },
  { host: 'abrahampauta.com', path: '/' },
];

const CITIES: Record<string, string> = {
  MAD: 'Madrid', BCN: 'Barcelona', LIS: 'Lisboa', CDG: 'París', MRS: 'Marsella', LHR: 'Londres', FRA: 'Fráncfort', AMS: 'Ámsterdam', MXP: 'Milán',
};

/** Milisegundos que tarda el servidor en contestar. La dirección única evita las copias guardadas. */
export async function pingServer({ host, path }: (typeof SERVERS)[number]) {
  const start = performance.now();
  await fetch(`https://${host}${path}?visita=${Date.now()}${Math.random().toString(36).slice(2, 7)}`, { mode: 'no-cors', cache: 'no-store', signal: AbortSignal.timeout(6000) });
  return performance.now() - start;
}

/** Datos de la conexión que da Cloudflare en cada dominio. */
export async function readConnection(host: string) {
  const text = await (await fetch(`https://${host}/cdn-cgi/trace`, { cache: 'no-store', signal: AbortSignal.timeout(6000) })).text();
  const values = Object.fromEntries(text.trim().split('\n').map(line => line.split(/=(.*)/s).slice(0, 2)));
  if (!values.tls?.startsWith('TLS')) throw new Error('sin cifrado');
  return { tls: values.tls.replace('TLSv', 'TLS '), http: values.http.toUpperCase(), city: CITIES[values.colo] ?? values.colo };
}
