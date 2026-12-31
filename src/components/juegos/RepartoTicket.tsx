import { useState } from 'react';

const PEOPLE = [
  { id: 'L', name: 'Lucía' },
  { id: 'M', name: 'Marta' },
  { id: 'D', name: 'Diego' },
];
const PRODUCTS = [
  { name: 'Plátano de Canarias', cents: 240 },
  { name: 'Queso curado', cents: 350 },
  { name: 'Huevos docena', cents: 270 },
  { name: 'Aceite de oliva', cents: 630 },
];
const TOTAL = PRODUCTS.reduce((sum, product) => sum + product.cents, 0);
const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

/** Reparte en céntimos; los que sobran van a las primeras personas para que la suma cuadre siempre. */
function split(shares: string[][]) {
  const totals: Record<string, number> = { L: 0, M: 0, D: 0 };
  PRODUCTS.forEach(({ cents }, index) => {
    const people = shares[index];
    const base = Math.floor(cents / people.length);
    people.forEach((person, position) => {
      totals[person] += base + (position < cents % people.length ? 1 : 0);
    });
  });
  return totals;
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
