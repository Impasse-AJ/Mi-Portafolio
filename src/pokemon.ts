// Misma regla que usa Pokémon World Map: temperatura → tres tipos → lista estable por país y temperatura.
export interface PokemonData {
  types: string[];
  byType: Record<string, number[]>;
  pokemon: Record<string, [name: string, types: number[], hasArtwork: 0 | 1]>;
}
export interface Country { d: string; region: number; code?: string; name?: string; capital?: string; at?: number[] }
export interface MapData { width: number; height: number; colors: string[]; countries: Country[] }

async function getJson(url: string, signal: AbortSignal, limit: number) {
  const response = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(limit)]) });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
}

/** Temperatura actual. Open-Meteo a veces no contesta; en ese caso se pregunta al instituto meteorológico noruego. */
export async function readTemperature([latitude, longitude]: number[], signal: AbortSignal): Promise<number> {
  try {
    const { current } = await getJson(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m`, signal, 3000);
    return current.temperature_2m;
  } catch (error) {
    if (signal.aborted) throw error;
    const { properties } = await getJson(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${latitude}&lon=${longitude}`, signal, 6000);
    const hours: { time: string; data: { instant: { details: { air_temperature: number } } } }[] = properties.timeseries;
    return (hours.filter(({ time }) => Date.parse(time) <= Date.now()).at(-1) ?? hours[0]).data.instant.details.air_temperature;
  }
}

const CLIMATES: { upTo: number; name: string; tone: string; types: string[] }[] = [
  { upTo: -5, name: 'Polar', tone: '#7dd8f0', types: ['ice', 'water', 'steel'] },
  { upTo: 3, name: 'Muy frío', tone: '#90cef0', types: ['ice', 'water', 'flying'] },
  { upTo: 9, name: 'Frío', tone: '#a8d8f0', types: ['ice', 'water', 'normal'] },
  { upTo: 15, name: 'Fresco', tone: '#90d4a0', types: ['grass', 'flying', 'normal'] },
  { upTo: 21, name: 'Templado', tone: '#d0e080', types: ['grass', 'normal', 'bug'] },
  { upTo: 27, name: 'Templado cálido', tone: '#f8d060', types: ['grass', 'ground', 'fighting'] },
  { upTo: 33, name: 'Cálido', tone: '#f8a840', types: ['fire', 'ground', 'rock'] },
  { upTo: 39, name: 'Muy cálido', tone: '#ff9a5c', types: ['fire', 'rock', 'dragon'] },
  { upTo: Infinity, name: 'Extremo', tone: '#ff8a70', types: ['fire', 'ground', 'dragon'] },
];
export const climateFor = (temperature: number) => CLIMATES.find(({ upTo }) => temperature <= upTo)!;

const TYPE_NAMES: Record<string, string> = {
  normal: 'Normal', fire: 'Fuego', water: 'Agua', electric: 'Eléctrico', grass: 'Planta', ice: 'Hielo', fighting: 'Lucha', poison: 'Veneno', ground: 'Tierra',
  flying: 'Volador', psychic: 'Psíquico', bug: 'Bicho', rock: 'Roca', ghost: 'Fantasma', dragon: 'Dragón', dark: 'Siniestro', steel: 'Acero', fairy: 'Hada',
};
export const typeName = (type: string) => TYPE_NAMES[type] ?? type;

const seedFrom = (text: string) => [...text].reduce((seed, letter) => (seed * 31 + letter.charCodeAt(0)) >>> 0, 0);

function shuffle(list: number[], seed: number) {
  const copy = [...list];
  let current = seed;
  for (let i = copy.length - 1; i > 0; i--) {
    current = (current * 1664525 + 1013904223) % 4294967296;
    const j = Math.floor((current / 4294967296) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pokemonFor(data: PokemonData, code: string, temperature: number, amount: number) {
  const pools = climateFor(temperature).types.map(type => data.byType[type]);
  const seed = seedFrom(`${code}-${Math.round(temperature)}`);
  const ids = new Set<number>();
  const take = (list: number[], limit: number) => {
    for (const id of list) {
      ids.add(id);
      if (ids.size >= limit) return;
    }
  };
  [8, 14, 18].forEach((limit, index) => take(shuffle(pools[index], seed + index + 1), limit));
  take(shuffle([...new Set(pools.flat())], seed + 99), 40);
  return [...ids].filter(id => data.pokemon[id][2]).slice(0, amount).map(id => {
    const [name, types] = data.pokemon[id];
    return {
      id,
      name: name.charAt(0).toUpperCase() + name.slice(1).replaceAll('-', ' '),
      types: types.map(type => data.types[type]),
      image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
    };
  });
}
