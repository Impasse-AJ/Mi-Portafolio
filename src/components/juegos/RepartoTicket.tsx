import { useState } from 'react';

const PEOPLE = [
  { id: 'L', name: 'Lucía' },
  { id: 'M', name: 'Marta' },
  { id: 'D', name: 'Diego' },
];
const PRODUCTS = [
  { name: 'Plátano de Canarias', cents: 240 },
  { name: 'Aguacates 2 ud', cents: 200 },
  { name: 'Queso curado', cents: 350 },
  { name: 'Brócoli', cents: 170 },
  { name: 'Huevos docena', cents: 270 },
  { name: 'Pan de barra', cents: 120 },
  { name: 'Aceite de oliva', cents: 630 },
];
const TOTAL = PRODUCTS.reduce((sum, product) => sum + product.cents, 0);
const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

/** Cada producto se divide exacto (en sextos de céntimo) y solo se redondea el total, para que la suma cuadre siempre. */
function split(shares: string[][]) {
  const exact = PEOPLE.map(({ id }) => PRODUCTS.reduce((sum, { cents }, index) => sum + (shares[index].includes(id) ? (cents * 6) / shares[index].length : 0), 0));
  const totals = exact.map(value => Math.floor(value / 6));
  let left = TOTAL - totals.reduce((sum, value) => sum + value, 0);
  [0, 1, 2].sort((a, b) => (exact[b] % 6) - (exact[a] % 6)).forEach(person => {
    if (left > 0) { totals[person] += 1; left -= 1; }
  });
  return Object.fromEntries(PEOPLE.map(({ id }, index) => [id, totals[index]]));
}

export default function RepartoTicket() {
  const [shares, setShares] = useState(() => PRODUCTS.map(() => PEOPLE.map(person => person.id)));
  const totals = split(shares);

  const toggle = (index: number, person: string) =>
    setShares(current => current.map((people, row) => {
      if (row !== index) return people;
      const next = people.includes(person) ? people.filter(id => id !== person) : PEOPLE.map(p => p.id).filter(id => id === person || people.includes(id));
      return next.length ? next : people; // siempre lo paga alguien
    }));

  return (
    <div className="receipt" role="group" aria-label="Reparte este ticket">
      <p className="receipt-title">Mercado Las Flores</p>
      <ul>
        {PRODUCTS.map((product, index) => (
          <li key={product.name}>
            <span>{product.name}</span>
            <span className="num">{euros.format(product.cents / 100)}</span>
            <span className="receipt-people">
              {PEOPLE.map(person => (
                <button key={person.id} type="button" data-person={person.id} aria-pressed={shares[index].includes(person.id)}
                  aria-label={`${person.name} paga ${product.name}`} onClick={() => toggle(index, person.id)}>
                  {person.id}
                </button>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <p className="receipt-total"><span>Total</span><span className="num">{euros.format(TOTAL / 100)}</span></p>
      <dl aria-live="polite">
        {PEOPLE.map(person => (
          <div key={person.id}><dt>{person.name}</dt><dd className="num">{euros.format(totals[person.id] / 100)}</dd></div>
        ))}
      </dl>
    </div>
  );
}
