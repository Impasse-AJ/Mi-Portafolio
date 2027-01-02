/** Barra para comparar opciones. Solo existe mientras se decide el diseño: no se publica. */
export const INICIOS = [['marea', 'Marea'], ['mosaico', 'Mosaico'], ['ritmo', 'Ritmo'], ['rayos', 'Rayos X']] as const;
export const COLORES = [['aguamarina', 'Aguamarina'], ['aqua', 'Aqua']] as const;

export type Opciones = { inicio: string; color: string };

export const leerOpciones = (): Opciones => {
  const query = new URLSearchParams(location.search);
  const options = { inicio: query.get('inicio') ?? 'marea', color: query.get('color') ?? 'aguamarina' };
  document.documentElement.dataset.color = options.color;
  return options;
};

export default function Propuestas({ value, onChange }: { value: Opciones; onChange: (next: Opciones) => void }) {
  const choose = (change: Partial<Opciones>) => {
    const next = { ...value, ...change };
    history.replaceState(null, '', `?inicio=${next.inicio}&color=${next.color}`);
    document.documentElement.dataset.color = next.color;
    onChange(next);
  };
  return (
    <aside className="options" aria-label="Opciones de diseño">
      <div>{INICIOS.map(([id, name]) => <button key={id} type="button" aria-pressed={value.inicio === id} onClick={() => choose({ inicio: id })}>{name}</button>)}</div>
      <div>{COLORES.map(([id, name]) => <button key={id} type="button" aria-pressed={value.color === id} onClick={() => choose({ color: id })}>{name}</button>)}</div>
    </aside>
  );
}
