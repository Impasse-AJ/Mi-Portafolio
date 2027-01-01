import { useState } from 'react';
import { Check, ExternalLink, TriangleAlert } from 'lucide-react';
import '@fontsource-variable/libre-franklin/wght.css';
import '@fontsource-variable/source-serif-4/wght.css';
import data from '../../datos/briefcite.json';

interface Source { short: string; name: string; pages: number[]; quotes: { text: string; ok: boolean; page?: number }[] }
interface Statement { id: string; text: string; label?: string; review?: boolean; sources: Source[] }
interface Section { key: string; title: string; count: number; statements: Statement[] }

const SECTIONS = data as Section[];
const DOCS = 'https://github.com/Impasse-AJ/BriefCite-AI/blob/main/demo-data/case-006/';
const pages = (numbers: number[]) => `${numbers.length === 1 ? 'página' : 'páginas'} ${new Intl.ListFormat('es').format(numbers.map(String))}`;
const reference = ({ short, pages: list }: Source) => (list.length ? `${short}, ${list.length === 1 ? 'p.' : 'pp.'} ${list.join(', ')}` : short);

/** Réplica del lector de BriefCite AI con la respuesta que dio la IA al estudiar un caso real. */
export default function Lector() {
  const [sectionKey, setSectionKey] = useState('attention');
  const section = SECTIONS.find(({ key }) => key === sectionKey)!;
  const [pinned, setPinned] = useState({ statement: 's57', source: 'DOC-07_Log-autenticacion-entidad.pdf' });
  const statement = section.statements.find(({ id }) => id === pinned.statement) ?? section.statements[0];
  const source = statement.sources.find(({ name }) => name === pinned.source) ?? statement.sources[0];

  const open = (key: string) => {
    const first = SECTIONS.find(item => item.key === key)!.statements[0];
    setSectionKey(key);
    setPinned({ statement: first.id, source: first.sources[0].name });
  };

  return (
    <div className="reader">
      <div className="reader-bar">
        <strong translate="no">BriefCite<i>·</i>AI</strong>
        <span>Expediente BC-DEMO-006</span>
        <span>Caso real · Nombres cambiados</span>
      </div>
      <div className="reader-meta">
        <p><strong>Borrador generado por IA.</strong> Compruebe las fuentes antes de usarlo.</p>
        <p><Check size={15} aria-hidden="true" />160 fuentes verificadas</p>
        <p data-alert><TriangleAlert size={15} aria-hidden="true" />3 requieren revisión</p>
      </div>
      <div className="reader-body">
        <div className="reader-index" role="group" aria-label="Secciones del resumen">
          <p>En este resumen</p>
          {SECTIONS.map(({ key, title, count }) => (
            <button key={key} type="button" aria-pressed={key === sectionKey} onClick={() => open(key)}>
              <span>{title}</span><span className="num">{count}</span>
            </button>
          ))}
        </div>
        <div className="reader-text" key={sectionKey} tabIndex={0} role="region" aria-label={section.title} data-attention={sectionKey === 'attention' || undefined}>
          <h4>{section.title}</h4>
          {section.statements.map(item => (
            <div className="reader-statement" key={item.id}>
              {item.label && <p className="reader-label" data-alert={item.review}>{item.review && <TriangleAlert size={16} aria-hidden="true" />}{item.label}</p>}
              <p>{item.text}</p>
              <p className="reader-refs">
                {item.sources.map((option, index) => (
                  <span key={option.name}>
                    {index > 0 && <i aria-hidden="true">·</i>}
                    <button type="button" aria-pressed={item === statement && option === source}
                      onClick={() => setPinned({ statement: item.id, source: option.name })}>{reference(option)}</button>
                  </span>
                ))}
              </p>
            </div>
          ))}
        </div>
        <div className="reader-source" aria-live="polite">
          <h4>Fuente citada</h4>
          <p className="reader-origin">Citado en: {section.title}</p>
          <p className="reader-doc">{source.name}</p>
          {source.pages.length > 0 && <p className="reader-origin">{pages(source.pages)}</p>}
          {source.short.startsWith('DOC') && (
            <a href={DOCS + source.name} target="_blank" rel="noopener noreferrer">Abrir documento<ExternalLink size={14} aria-hidden="true" /></a>
          )}
          {source.quotes.map(quote => (
            <div className="reader-quote" key={quote.text}>
              <blockquote>{quote.text}</blockquote>
              <p data-alert={!quote.ok || undefined}>{quote.ok ? <Check size={14} aria-hidden="true" /> : <TriangleAlert size={14} aria-hidden="true" />}{quote.ok ? 'Verificada' : 'No verificada'}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
