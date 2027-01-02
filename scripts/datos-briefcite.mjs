// Genera src/datos/briefcite.json con la respuesta real de BriefCite AI al estudiar la STS 571/2025.
// Uso: node scripts/datos-briefcite.mjs <resumen.json>
// Agrupa igual que el lector de la aplicación (SummarySection.tsx) y no toca lo que escribió la IA.
import { readFile, writeFile } from 'node:fs/promises';

const { contenido, citas } = JSON.parse(await readFile(process.argv[2], 'utf8'));
const DOCUMENT = 'STS 571-2025.pdf';
// Frases y fragmentos que identifican a abogados, procuradores y magistrados: no aportan nada a la demostración.
const LEFT_OUT = new Set(['s7', 's8', 's9', 's10']);
const PROFESSIONALS = /D\.ª? (?:Jorge(?: Luis)? Guerrero Ferrández|María Jesús Gracia Ballarín|Beatriz Utrilla Aznar|Miguel Ángel Marqués Lafuente)/g;

const all = contenido.sections.flatMap(section => section.statements);
const needsReview = ({ citationStatus, statementKind }) => citationStatus === 'UNVERIFIED' || (citationStatus === 'MISSING' && !['MISSING', 'EMPTY'].includes(statementKind));
const attention = [...all.filter(s => s.statementKind === 'CONTRADICTION'), ...all.filter(s => s.statementKind !== 'CONTRADICTION' && needsReview(s))];

const sources = ({ id }) => {
  const groups = new Map();
  for (const cita of citas.filter(({ statementId }) => statementId === id)) {
    const name = cita.documentName ?? cita.sourceTitle;
    const group = groups.get(name) ?? { short: name === DOCUMENT ? 'STS 571/2025' : name, name, pages: [], quotes: [] };
    const text = cita.quotedText.replace(/\s+/g, ' ').trim().replace(PROFESSIONALS, '[…]');
    if (cita.pageNumber && !group.pages.includes(cita.pageNumber)) group.pages.push(cita.pageNumber);
    if (!group.quotes.some(quote => quote.text === text)) group.quotes.push({ text, ok: cita.verified, ...(cita.pageNumber && { page: cita.pageNumber }) });
    groups.set(name, group);
  }
  for (const { pages } of groups.values()) pages.sort((a, b) => a - b);
  return [...groups.values()];
};

const LABEL = { MISSING: 'Dato no localizado', EMPTY: 'Sin datos registrados' };
const statement = inAttention => s => ({
  id: s.id,
  text: s.text,
  sources: sources(s),
  ...(inAttention && { label: s.statementKind === 'CONTRADICTION' ? 'Diferencia entre fuentes' : 'Afirmación que requiere revisión' }),
  ...(!inAttention && s.citationStatus === 'MISSING' && { label: LABEL[s.statementKind] }),
  ...(inAttention && needsReview(s) && { review: 'Compruebe las cifras y las fechas de esta afirmación en sus fuentes.' }),
});

const apart = new Set(attention.map(({ id }) => id));
const groups = contenido.sections.map(({ key, title, statements }) => ({ key, title, statements: statements.filter(({ id }) => !apart.has(id) && !LEFT_OUT.has(id)).map(statement(false)) }));
groups.splice(1, 0, { key: 'attention', title: 'Puntos de atención', statements: attention.map(statement(true)) });

const output = { verified: citas.filter(({ verified }) => verified).length, review: all.filter(needsReview).length, sections: groups };
const names = JSON.stringify(output).match(/Guerrero|Ballarín|Utrilla|Marqués|Almenar|Sarazá|Sancho|Vela Torres|Ávila/g);
if (names) throw new Error(`Quedan nombres de profesionales: ${names}`);
await writeFile(new URL('../src/datos/briefcite.json', import.meta.url), JSON.stringify(output).replace(/S\.A\.\.(?!\.)/g, 'S.A.'));
console.log(output.verified, 'citas verificadas,', output.review, 'por revisar,', groups.map(g => `${g.key} ${g.statements.length}`).join(', '));
