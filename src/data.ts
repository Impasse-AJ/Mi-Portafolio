import type { Project, ProjectId, TechArea } from './types.ts';

export const PERSONAL_INFO = {
  name: 'Abraham Pauta',
  email: 'abraham-paula@hotmail.com',
  github: 'https://github.com/Impasse-AJ',
  linkedin: 'https://www.linkedin.com/in/abraham-pauta',
  cv: '/cv-abraham-pauta.pdf?v=2027-01-02',
};

export const OMAZOKU: Project = {
  id: 'omazoku',
  title: 'Omazoku',
  status: 'App Android en prueba interna de Google Play',
  description: 'Haces una foto al ticket y la app rellena la compra. Repartes los productos y te dice quién debe a\u00a0quién.',
  liveUrl: 'https://omazoku.es',
  liveLabel: 'Visitar omazoku.es',
  points: [
    'El servidor valida cada lectura de la IA antes de aceptarla.',
    'Si la IA falla o se agota el cupo, el formulario se rellena con la lectura hecha en el propio móvil.',
    'Comparé cuatro modelos con tickets reales y elegí el más barato que acertó las 14 líneas del más difícil: unos 0,02 $ por ticket.',
    '22 de 23 lecturas completadas en producción y más de 1.800 pruebas automáticas entre app y servidor.',
  ],
  stack: [
    { label: 'App', value: 'Kotlin y Jetpack Compose' },
    { label: 'Servidor', value: 'Java 21 y Spring Boot 4' },
    { label: 'Datos', value: 'PostgreSQL 18' },
    { label: 'IA', value: 'OpenAI (visión) y ML Kit en el móvil' },
    { label: 'Despliegue', value: 'Docker Compose en mi VPS' },
  ],
};

export const BRIEFCITE: Project = {
  id: 'briefcite',
  title: 'BriefCite AI',
  status: 'Prototipo terminado, probado con un caso real',
  description: 'Resume expedientes legales y enlaza cada afirmación al fragmento exacto del que sale.',
  codeUrl: 'https://github.com/Impasse-AJ/BriefCite-AI',
  points: [
    'El servidor comprueba que las fechas, los importes y los números de procedimiento aparezcan en el texto citado.',
    'Lo que no se puede verificar se marca para que lo revise una persona.',
    'Señala las contradicciones sin tomar partido. En esta sentencia vio que un párrafo dice Unicaja donde otro dice Ibercaja.',
    'En este caso: 116 de 116 citas localizadas en la sentencia, 3 frases marcadas para revisar y 0,61 $ de IA.',
  ],
  stack: [
    { label: 'Interfaz', value: 'React 19 y TypeScript' },
    { label: 'Servidor', value: 'Java 21 y Spring Boot 3' },
    { label: 'Documentos', value: 'Python 3.12 y OCR con Tesseract' },
    { label: 'Datos', value: 'PostgreSQL 18' },
    { label: 'IA', value: 'Claude, con citas nativas' },
  ],
};

export const POKEMON: Project = {
  id: 'pokemon',
  title: 'Pokémon World Map',
  status: 'Proyecto final de DAW, desplegado',
  description: 'Eliges un país y ves qué Pokémon encajan con la temperatura que hace allí ahora mismo.',
  liveUrl: 'https://pokemon-world.es',
  liveLabel: 'Explorar el mapa',
  codeUrl: 'https://github.com/Impasse-AJ/Pokemon-World',
  points: [
    'Combina un mapa interactivo con datos de países, el tiempo actual y PokéAPI.',
    'Cada país da siempre la misma lista mientras no cambie su temperatura.',
    'El servidor incluye registro, inicio de sesión y confirmación por correo, aunque el mapa ya se abre sin cuenta.',
  ],
  stack: [
    { label: 'Interfaz', value: 'React y Vite' },
    { label: 'Servidor', value: 'Java y Spring Boot' },
    { label: 'Datos', value: 'MySQL' },
    { label: 'Correo', value: 'Brevo SMTP' },
    { label: 'Despliegue', value: 'Docker Compose, Caddy y Cloudflare en mi VPS' },
  ],
};

export const SYMSOCIAL = {
  title: 'SymSocial',
  description: 'Red social en PHP y Symfony con amistades, publicaciones, comentarios sin recargar la página y activación por correo. Ya no está en internet, pero el código sigue publicado.',
  codeUrl: 'https://github.com/Impasse-AJ/red_social',
};

export const EXA_PLATFORMS = [
  { title: 'Subastas', text: 'Las del BOE, recogidas por provincias y normalizadas, con filtros y ficha de cada expediente.' },
  { title: 'Subvenciones', text: 'Convocatorias de la BDNS con buscador, perfil de usuario y recomendaciones.' },
  { title: 'Licitaciones', text: 'Más de un millón de registros con panel, favoritos y exportación a CSV.' },
];

export const EXA_TASKS = [
  'Arquitectura completa: interfaz, servidor, procesos de datos, base de datos y despliegue.',
  'Servidor con Java 21 y Spring Boot, y APIs REST para búsqueda, filtros, detalle, autenticación y exportación.',
  'Interfaz con React, TypeScript y Vite: listados, filtros, paginación, detalle y paneles.',
  'Extracción y carga de datos con Python, Playwright, BeautifulSoup y APIs públicas.',
  'Bases de datos relacionales en MySQL y MariaDB.',
  'Registro, inicio de sesión, activación por correo y, según el proyecto, JWT.',
  'Docker Compose, Traefik y Nginx en una VPS Linux, con túneles SSH a la base de datos remota.',
];

export const PROJECT_NAMES: { id: ProjectId; name: string }[] = [
  { id: 'omazoku', name: 'Omazoku' },
  { id: 'briefcite', name: 'BriefCite AI' },
  { id: 'pokemon', name: 'Pokémon World Map' },
  { id: 'exa', name: 'ExA Formación' },
  { id: 'symsocial', name: 'SymSocial' },
  { id: 'portfolio', name: 'Esta web' },
];

export const TECH_AREAS: TechArea[] = [
  {
    title: 'Interfaz',
    techs: [
      { name: 'React', projects: ['briefcite', 'pokemon', 'exa', 'portfolio'] },
      { name: 'TypeScript', projects: ['briefcite', 'exa', 'portfolio'] },
      { name: 'JavaScript', projects: ['pokemon', 'symsocial'] },
      { name: 'Vite', projects: ['briefcite', 'pokemon', 'exa', 'portfolio'] },
      { name: 'Tailwind', projects: ['exa', 'portfolio'] },
      { name: 'Bootstrap', projects: ['exa'] },
      { name: 'Kotlin', projects: ['omazoku'] },
      { name: 'Jetpack Compose', projects: ['omazoku'] },
    ],
  },
  {
    title: 'Servidor',
    techs: [
      { name: 'Java', projects: ['omazoku', 'briefcite', 'pokemon', 'exa'] },
      { name: 'Spring Boot', projects: ['omazoku', 'briefcite', 'pokemon', 'exa'] },
      { name: 'Python', projects: ['briefcite', 'exa'] },
      { name: 'PHP', projects: ['symsocial'] },
      { name: 'Symfony', projects: ['symsocial'] },
      { name: 'Playwright', projects: ['exa'] },
      { name: 'BeautifulSoup', projects: ['exa'] },
    ],
  },
  {
    title: 'Datos e IA',
    techs: [
      { name: 'PostgreSQL', projects: ['omazoku', 'briefcite'] },
      { name: 'MySQL', projects: ['pokemon', 'exa', 'symsocial'] },
      { name: 'MariaDB', projects: ['exa'] },
      { name: 'Claude', projects: ['briefcite'] },
      { name: 'OpenAI', projects: ['omazoku'] },
    ],
  },
  {
    title: 'Despliegue',
    techs: [
      { name: 'Docker', projects: ['omazoku', 'briefcite', 'pokemon', 'exa', 'symsocial', 'portfolio'] },
      { name: 'Caddy', projects: ['omazoku', 'pokemon', 'symsocial', 'portfolio'] },
      { name: 'Nginx', projects: ['briefcite', 'exa', 'portfolio'] },
      { name: 'Traefik', projects: ['exa'] },
      { name: 'Cloudflare', projects: ['omazoku', 'pokemon', 'symsocial', 'portfolio'] },
      { name: 'VPS Linux', projects: ['omazoku', 'pokemon', 'exa', 'symsocial', 'portfolio'] },
    ],
  },
];
