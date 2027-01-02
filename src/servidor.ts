const CITIES: Record<string, string> = {
  MAD: 'Madrid', BCN: 'Barcelona', LIS: 'Lisboa', CDG: 'París', MRS: 'Marsella', LHR: 'Londres', FRA: 'Fráncfort', AMS: 'Ámsterdam', MXP: 'Milán',
};

/** Datos de la conexión que da Cloudflare en cada dominio. */
export async function readConnection(host: string) {
  const text = await (await fetch(`https://${host}/cdn-cgi/trace`, { cache: 'no-store', signal: AbortSignal.timeout(6000) })).text();
  const values = Object.fromEntries(text.trim().split('\n').map(line => line.split(/=(.*)/s).slice(0, 2)));
  if (!values.tls?.startsWith('TLS')) throw new Error('sin cifrado');
  return { tls: values.tls.replace('TLSv', 'TLS '), http: values.http.toUpperCase(), city: CITIES[values.colo] ?? values.colo };
}
