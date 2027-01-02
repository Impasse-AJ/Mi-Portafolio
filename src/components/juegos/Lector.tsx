import { useState } from 'react';
import { Check, ExternalLink, TriangleAlert } from 'lucide-react';
import '@fontsource-variable/libre-franklin/wght.css';
import '@fontsource-variable/source-serif-4/wght.css';
import data from '../../datos/briefcite.json';

interface Source { short: string; name: string; pages: number[]; quotes: { text: string; ok: boolean; page?: number }[] }
interface Statement { id: string; text: string; label?: string; review?: string; sources: Source[] }
interface Section { key: string; title: string; statements: Statement[] }

const SECTIONS = data.sections as Section[];
const RULING = 'https://www.iberley.es/jurisprudencia/sentencia-civil-tribunal-supremo-sala-lo-civil-9-4-25-48660573';
const pages = (numbers: number[]) => `${numbers.length === 1 ? 'página' : 'páginas'} ${new Intl.ListFormat('es').format(numbers.map(String))}`;
const reference = ({ short, pages: list }: Source) => (list.length ? `${short}, ${list.length === 1 ? 'p.' : 'pp.'} ${list.join(', ')}` : short);

/** Réplica del lector de BriefCite AI con la respuesta que dio la IA al estudiar una sentencia real del Supremo. */
export default function Lector() {
  const [sectionKey, setSectionKey] = useState('attention');
  const section = SECTIONS.find(({ key }) => key === sectionKey)!;
  const [pinned, setPinned] = useState({ statement: section.statements[0].id, source: '' });
  const statement = section.statements.find(({ id }) => id === pinned.statement) ?? section.statements[0];
  const source: Source | undefined = statement.sources.find(({ name }) => name === pinned.source) ?? statement.sources[0];

  const open = (key: string) => {
    setSectionKey(key);
    setPinned({ statement: '', source: '' });
  };

  return (
    <div className="reader">
      <div className="reader-bar">
        <strong translate="no">BriefCite<i>·</i>AI</strong>
        <span>Expediente STS 571/2025</span>
        <span>Caso real del Tribunal Supremo</span>
      </div>
      <div className="reader-meta">
        <p><strong>Borrador generado por IA.</strong> Compruebe las fuentes antes de usarlo.</p>
        <p><Check size={15} aria-hidden="true" />{data.verified} fuentes verificadas</p>
        <p data-alert><TriangleAlert size={15} aria-hidden="true" />{data.review} requieren revisión</p>
      </div>
      <div className="reader-body">
        <div className="reader-index" role="group" aria-label="Secciones del resumen">
          <p>En este resumen</p>
          {SECTIONS.map(({ key, title, statements }) => (
            <button key={key} type="button" aria-pressed={key === sectionKey} onClick={() => open(key)}>
              <span>{title}</span><span className="num">{statements.length}</span>
            </button>
          ))}
        </div>
        <div className="reader-text" key={sectionKey} tabIndex={0} role="region" aria-label={section.title} data-attention={sectionKey === 'attention' || undefined}>
          <h4>{section.title}</h4>
          {section.statements.map(item => (
            <div className="reader-statement" key={item.id}>
              {item.label && <p className="reader-label" data-alert={Boolean(item.review)}>{item.review && <TriangleAlert size={16} aria-hidden="true" />}{item.label}</p>}
              <p>{item.text}</p>
              {item.review && <p className="reader-origin">{item.review}</p>}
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
          {!source && <p className="reader-doc">La sentencia no lo menciona.</p>}
          {source && <p className="reader-doc">{source.name}</p>}
          {source && source.pages.length > 0 && (
            <>
              <p className="reader-origin">{pages(source.pages)}</p>
              <a href={RULING} target="_blank" rel="noopener noreferrer">Abrir la sentencia<ExternalLink size={14} aria-hidden="true" /></a>
            </>
          )}
          {source?.quotes.map(quote => (
            <div className="reader-quote" key={quote.text}>
              {source.pages.length > 1 && <p className="reader-origin">Página {quote.page}</p>}
              <blockquote>{quote.text}</blockquote>
              <p className="reader-check" data-alert={!quote.ok || undefined}>{quote.ok ? <Check size={14} aria-hidden="true" /> : <TriangleAlert size={14} aria-hidden="true" />}{quote.ok ? 'Verificada' : 'No verificada'}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
