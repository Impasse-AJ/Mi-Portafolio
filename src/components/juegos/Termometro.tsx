import { useState } from 'react';

type PokemonType = keyof typeof TYPE_NAMES;
const TYPE_NAMES = {
  ice: 'Hielo', water: 'Agua', steel: 'Acero', flying: 'Volador', normal: 'Normal', grass: 'Planta',
  bug: 'Bicho', ground: 'Tierra', fighting: 'Lucha', fire: 'Fuego', rock: 'Roca', dragon: 'Dragón',
};

// La misma clasificación que usa Pokémon World Map (front/src/utils/pokemon.js).
const CLIMATES: { max: number; name: string; types: PokemonType[] }[] = [
  { max: -5, name: 'Polar', types: ['ice', 'water', 'steel'] },
  { max: 3, name: 'Muy frío', types: ['ice', 'water', 'flying'] },
  { max: 9, name: 'Frío', types: ['ice', 'water', 'normal'] },
  { max: 15, name: 'Fresco', types: ['grass', 'flying', 'normal'] },
  { max: 21, name: 'Templado', types: ['grass', 'normal', 'bug'] },
  { max: 27, name: 'Templado cálido', types: ['grass', 'ground', 'fighting'] },
  { max: 33, name: 'Cálido', types: ['fire', 'ground', 'rock'] },
  { max: 39, name: 'Muy cálido', types: ['fire', 'rock', 'dragon'] },
  { max: Infinity, name: 'Extremo', types: ['fire', 'ground', 'dragon'] },
];

export default function Termometro() {
  const [degrees, setDegrees] = useState(18);
  const climate = CLIMATES.find(({ max }) => degrees <= max)!;

  return (
    <div className="thermo">
      <label htmlFor="temperatura">Cambia la temperatura</label>
      <p className="thermo-value"><strong className="num">{degrees} °C</strong> {climate.name}</p>
      <input id="temperatura" type="range" min={-15} max={45} value={degrees} onChange={event => setDegrees(Number(event.target.value))}
        aria-valuetext={`${degrees} grados, ${climate.name.toLowerCase()}`} />
      <ul aria-label="Tipos de Pokémon que encajan" aria-live="polite">
        {climate.types.map(type => <li key={type} data-type={type}>{TYPE_NAMES[type]}</li>)}
      </ul>
    </div>
  );
}
