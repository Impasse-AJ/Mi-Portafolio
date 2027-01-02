import { useState } from 'react';

type Side = 'cliente' | 'banco';

/** Lo que decidió el Supremo en el caso real, para contrastarlo con lo que ordena el resumen. */
export default function Veredicto() {
  const [vote, setVote] = useState<Side | null>(null);

  return (
    <div className="verdict">
      <h4>¿A quién le darías la razón?</h4>
      <p>A un cliente le hicieron quince transferencias en una noche con un duplicado de la SIM de su esposa. El banco responde que las claves eran correctas.</p>
      <div className="verdict-votes">
        {(['cliente', 'banco'] as const).map(side => (
          <button key={side} type="button" aria-pressed={vote === side} onClick={() => setVote(side)}>Al {side}</button>
        ))}
      </div>
      <div role="status">
        {vote && (
          <>
            <p><strong>{vote === 'cliente' ? 'El Supremo pensó lo mismo.' : 'El Supremo se la dio al cliente.'}</strong> El banco perdió también en el juzgado y en la Audiencia. Responde de los 56.474,63 € y de las costas, porque no demostró que el cliente hubiera sido gravemente negligente.</p>
            <p>BriefCite ordena los hechos y dice de dónde sale cada uno; decidir es cosa de personas.</p>
          </>
        )}
      </div>
    </div>
  );
}
