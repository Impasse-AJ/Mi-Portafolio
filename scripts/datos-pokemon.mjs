// Genera src/datos/mapa.json y src/datos/pokemon.json para la pieza de Pokémon World Map.
// Uso: node scripts/datos-pokemon.mjs
// Fuentes: Natural Earth (dominio público), world-countries (ODbL), PokéAPI y las regiones del propio proyecto.
import { writeFile } from 'node:fs/promises';

const json = async url => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
};
const text = async url => (await fetch(url)).text();

// Proyección de Robinson, la misma que usa el mapa de la aplicación.
const X = [1, .9986, .9954, .99, .9822, .973, .96, .9427, .9216, .8962, .8679, .835, .7986, .7597, .7186, .6732, .6213, .5722, .5322];
const Y = [0, .062, .124, .186, .248, .31, .372, .434, .4958, .5571, .6176, .6769, .7346, .7903, .8435, .8936, .9394, .9761, 1];
const WIDTH = 1000;
const R = WIDTH / (2 * Math.PI * .8487);
const at = (table, lat) => {
  const step = Math.min(Math.abs(lat) / 5, 17.999);
  const i = Math.floor(step);
  return table[i] + (table[i + 1] - table[i]) * (step - i);
};
const TOP = 1.3523 * R * at(Y, 83.7);
const project = ([lng, lat]) => [
  WIDTH / 2 + .8487 * R * at(X, lat) * lng * Math.PI / 180,
  TOP - 1.3523 * R * at(Y, lat) * Math.sign(lat),
];

const area = ring => Math.abs(ring.reduce((sum, [x, y], i) => {
  const [nx, ny] = ring[(i + 1) % ring.length];
  return sum + x * ny - nx * y;
}, 0)) / 2;
const simplify = ring => {
  const kept = [ring[0]];
  for (const point of ring) {
    const last = kept[kept.length - 1];
    if (Math.hypot(point[0] - last[0], point[1] - last[1]) >= 1.1) kept.push(point);
  }
  return kept;
};
const path = ring => {
  let [px, py] = ring[0].map(Math.round10);
  let out = `M${px} ${py}l`;
  out += ring.slice(1).map(point => {
    const [x, y] = point.map(Math.round10);
    const delta = `${Math.round10(x - px)} ${Math.round10(y - py)}`;
    [px, py] = [x, y];
    return delta;
  }).join(' ');
  return `${out}z`;
};
Math.round10 = value => Math.round(value * 10) / 10;

const [natural, places, countries, mapdata] = await Promise.all([
  json('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson'),
  json('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_populated_places.geojson'),
  json('https://cdn.jsdelivr.net/npm/world-countries@5.1.0/countries.json'),
  text('https://raw.githubusercontent.com/Impasse-AJ/Pokemon-World/main/front/public/simplemaps/mapdata.js'),
]);
const regions = Object.values(new Function(`${mapdata}; return simplemaps_worldmap_mapdata.regions`)());
const byCode = new Map(countries.map(country => [country.cca2, country]));

// Capital con su nombre en español y sus coordenadas. Si Natural Earth marca varias, manda la que elige world-countries.
const capitals = places.features.map(({ properties }) => properties).filter(({ FEATURECLA }) => FEATURECLA.startsWith('Admin-0'));
const plain = name => name.normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase();
const capitalOf = ({ cca2, capital: [english] }) => {
  const options = capitals.filter(city => city.ISO_A2 === cca2);
  const city = options.find(option => [option.NAME, option.NAMEASCII, option.NAME_EN].some(name => name && plain(name) === plain(english))) ?? (options.length === 1 ? options[0] : undefined);
  return city && { capital: city.NAME_ES ?? english, at: [Math.round10(city.LATITUDE), Math.round10(city.LONGITUDE)] };
};

const regionNames = new Intl.DisplayNames('es', { type: 'region' });
const map = [];
for (const { properties, geometry } of natural.features) {
  const code = properties.ISO_A2_EH;
  if (code === 'AQ') continue;
  const polygons = (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates)
    .map(([outer]) => outer.map(project))
    .sort((a, b) => area(b) - area(a));
  const d = polygons.filter((ring, i) => i === 0 || area(ring) > 1.2).map(simplify).filter(ring => ring.length > 2).map(path).join('');
  if (!d) continue;
  const country = byCode.get(code);
  const region = regions.findIndex(({ states }) => states.includes(code));
  // Los países diminutos se dibujan, pero no se pueden tocar con precisión: se eligen en la lista.
  const capital = country?.capital?.[0] && capitalOf(country);
  map.push({ d, region, ...(capital && { code, name: regionNames.of(code), ...capital }) });
}
await writeFile('src/datos/mapa.json', JSON.stringify({
  width: WIDTH, height: Math.ceil(project([0, -56])[1]),
  colors: regions.map(({ color }) => color), countries: map,
}));

const TYPES = ['normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'];
const USED = ['ice', 'water', 'steel', 'flying', 'normal', 'grass', 'bug', 'ground', 'fighting', 'fire', 'rock', 'dragon'];
const other = await json('https://api.github.com/repos/PokeAPI/sprites/contents/sprites/pokemon/other');
const artwork = new Set((await json(`https://api.github.com/repos/PokeAPI/sprites/git/trees/${other.find(({ name }) => name === 'official-artwork').sha}`))
  .tree.map(({ path: file }) => Number(file.replace('.png', ''))).filter(Boolean));
const lists = await Promise.all(TYPES.map(type => json(`https://pokeapi.co/api/v2/type/${type}`)));
const names = {};
const byType = {};
lists.forEach(({ pokemon }, type) => {
  const ids = pokemon.map(({ slot, pokemon: { name, url } }) => {
    const id = Number(url.match(/(\d+)\/$/)[1]);
    names[id] ??= [name, []];
    names[id][1][slot - 1] = type;
    return id;
  });
  if (USED.includes(TYPES[type])) byType[TYPES[type]] = ids;
});
const reachable = new Set(Object.values(byType).flat());
const pokemon = Object.fromEntries([...reachable].map(id => [id, [names[id][0], names[id][1].filter(type => type !== undefined), artwork.has(id) ? 1 : 0]]));
await writeFile('src/datos/pokemon.json', JSON.stringify({ types: TYPES, byType, pokemon }));
console.log(map.length, 'países;', map.filter(({ code }) => code).length, 'elegibles;', reachable.size, 'Pokémon;', [...reachable].filter(id => !artwork.has(id)).length, 'sin ilustración');
