import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Shuffle } from 'lucide-react';
import { climateFor, pokemonFor, readTemperature, typeName } from '../../pokemon.ts';
import type { Country, MapData, PokemonData } from '../../pokemon.ts';

type Playable = Required<Country>;
type Weather = { state: 'loading' } | { state: 'error'; code: string } | { state: 'ready'; code: string; temperature: number };
const LOADING: Weather = { state: 'loading' };
const SHOWN = 8;
const degrees = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const Countries = memo(function Countries({ map }: { map: MapData }) {
  return map.countries.map((country, index) => (
    <path key={index} d={country.d} fill={map.colors[country.region] ?? '#88a4bc'} data-code={country.code} />
  ));
});

/** Eliges un país y salen los Pokémon que tocan con la temperatura que hace ahora en su capital. */
export default function Atlas() {
  const root = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<{ map: MapData; pokemon: PokemonData }>();
  const [code, setCode] = useState('');
  const [hovered, setHovered] = useState('');
  const [reading, setReading] = useState<Weather>(LOADING);
  const [attempt, setAttempt] = useState(0);

  // El mapa se descarga al acercarse y España se elige al llegar: nada de esto carga con la portada.
  useEffect(() => {
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      Promise.all([import('../../datos/mapa.json'), import('../../datos/pokemon.json')])
        .then(([map, pokemon]) => setData({ map: map.default as MapData, pokemon: pokemon.default as unknown as PokemonData }));
    }, { rootMargin: '900px' });
    const arrived = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      arrived.disconnect();
      setCode(current => current || 'ES');
    }, { rootMargin: '-15% 0px' });
    near.observe(root.current!);
    arrived.observe(root.current!);
    return () => { near.disconnect(); arrived.disconnect(); };
  }, []);

  const countries = useMemo(
    () => (data?.map.countries.filter((country): country is Playable => Boolean(country.code)) ?? []).sort((a, b) => a.name.localeCompare(b.name, 'es')),
    [data],
  );
  const country = countries.find(item => item.code === code);
  const pointed = countries.find(item => item.code === hovered);

  useEffect(() => {
    if (!country) return;
    const controller = new AbortController();
    setReading(LOADING);
    readTemperature(country.at, controller.signal)
      .then(temperature => setReading({ state: 'ready', code: country.code, temperature }))
      .catch(() => !controller.signal.aborted && setReading({ state: 'error', code: country.code }));
    return () => controller.abort();
  }, [country, attempt]);

  // Si la lectura es de otro país, todavía se está cargando la de este.
  const weather = reading.state !== 'loading' && reading.code === code ? reading : LOADING;
  const climate = weather.state === 'ready' ? climateFor(weather.temperature) : undefined;
  const list = useMemo(
    () => (data && country && weather.state === 'ready' ? pokemonFor(data.pokemon, country.code, weather.temperature, SHOWN) : []),
    [data, country, weather],
  );
  const codeAt = (target: EventTarget) => (target as Element).getAttribute('data-code') ?? '';
  const random = () => {
    const others = countries.filter(item => item.code !== code);
    setCode(others[Math.floor(Math.random() * others.length)].code);
  };

  return (
    <div className="atlas" ref={root}>
      <div className="atlas-tools">
        <select value={code} onChange={event => setCode(event.target.value)} aria-label="País" disabled={!data}>
          {!country && <option value="">Elige un país</option>}
          {countries.map(item => <option key={item.code} value={item.code}>{item.name}</option>)}
        </select>
        <button type="button" onClick={random} disabled={!data}><Shuffle size={17} aria-hidden="true" />Al azar</button>
      </div>
      <div className="atlas-map">
        {!data ? <div className="atlas-wait" /> : (
          <svg viewBox={`0 0 ${data.map.width} ${data.map.height}`} aria-hidden="true"
            onClick={event => { const next = codeAt(event.target); if (next) setCode(next); }}
            onPointerOver={event => event.pointerType === 'mouse' && setHovered(codeAt(event.target))} onPointerLeave={() => setHovered('')}>
            <Countries map={data.map} />
            {pointed && pointed !== country && <path className="atlas-pointed" d={pointed.d} />}
            {country && <path className="atlas-chosen" d={country.d} />}
          </svg>
        )}
        <p aria-hidden="true">{pointed?.name ?? 'Toca un país del mapa'}</p>
      </div>
      <div className="atlas-card" aria-live="polite" aria-busy={weather.state === 'loading'}>
        {country && (
          <>
            <div className="atlas-country">
              <img src={`https://flagcdn.com/w160/${country.code.toLowerCase()}.png`} width={60} height={40} alt="" />
              <div><h4>{country.name}</h4><p>{country.capital}</p></div>
            </div>
            {weather.state === 'error' ? (
              <div className="atlas-error">
                <p>No he podido leer el tiempo de {country.capital}.</p>
                <button type="button" onClick={() => setAttempt(count => count + 1)}>Volver a intentarlo</button>
              </div>
            ) : (
              <>
                <div className="atlas-weather" style={{ color: climate?.tone }}>
                  <strong className="num">{weather.state === 'ready' ? `${degrees.format(weather.temperature)} °C` : '··· °C'}</strong>
                  <span>{climate?.name ?? 'Leyendo el tiempo'}</span>
                </div>
                <ul className="atlas-types" aria-label="Tipos que aparecen">
                  {climate?.types.map(type => <li key={type} data-type={type}>{typeName(type)}</li>)}
                </ul>
              </>
            )}
          </>
        )}
      </div>
      <ul className="atlas-list" aria-label={country ? `Pokémon que aparecen en ${country.name}` : undefined}>
        {list.length ? list.map(pokemon => (
          <li key={pokemon.id}>
            <img key={pokemon.id} src={pokemon.image} width={475} height={475} loading="lazy" decoding="async" alt="" />
            <strong translate="no">{pokemon.name}</strong>
            <span>{pokemon.types.map(typeName).join(' y ')}</span>
          </li>
        )) : Array.from({ length: SHOWN }, (_, index) => <li key={index} className="atlas-empty" aria-hidden="true" />)}
      </ul>
    </div>
  );
}
