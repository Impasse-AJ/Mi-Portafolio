import { useState } from 'react';
import { Check, TriangleAlert } from 'lucide-react';

// Tres frases del resumen real que genera BriefCite AI sobre su caso de demostración.
const STATEMENTS = [
  {
    text: 'La cuantía reclamada es de 2.007,06 euros, más los intereses legales y las costas.',
    source: 'Demanda, página 1', quote: ['Cuantía ', '2.007,06 euros', ''], verified: true,
  },
  {
    text: 'A las 13:07:19 la tarjeta 7310 quedó incorporada a una aplicación de pago.',
    source: 'Registro de la entidad, página 1', quote: ['2022-09-20 ', '13:07:19', ' TOKEN_PROV 91.211.XXX.XXX Tarjeta 7310 provisionada en aplicación de pago'], verified: true,
  },
  {
    text: 'Las operaciones afectan a la cuenta ES00 0000… y a la tarjeta 4921 **** **** 7310, ambas vinculadas al contrato.',
    source: 'Contrato, página 1', quote: ['Tarjeta asociada ', '4921 **** **** 7310', ''], verified: false,
  },
];

export default function Citas() {
  const [open, setOpen] = useState(0);
  const current = STATEMENTS[open];

  return (
    <div className="cites" role="group" aria-label="Comprueba de dónde sale cada frase">
      <div className="cites-text">
        {STATEMENTS.map((statement, index) => (
          <button key={statement.source} type="button" aria-pressed={index === open} onClick={() => setOpen(index)}>
            {statement.text}
            <span>{statement.source}</span>
          </button>
        ))}
      </div>
      <div className="cites-source" aria-live="polite">
        <p className="cites-doc">{current.source}</p>
        <blockquote>{current.quote[0]}<mark>{current.quote[1]}</mark>{current.quote[2]}</blockquote>
        <p className="cites-state" data-ok={current.verified || undefined}>
          {current.verified
            ? <><Check size={18} aria-hidden="true" /> Cita verificada</>
            : <><TriangleAlert size={18} aria-hidden="true" /> Pide que lo revise una persona</>}
        </p>
      </div>
    </div>
  );
}
