import { AiProductItem, ExperienceItem, ProjectItem, TechCategory, AcademicItem } from './types.ts';

export const PERSONAL_INFO = {
  name: 'Abraham Pauta',
  title: 'Técnico Superior en Desarrollo de Aplicaciones Web',
  headline: 'Soy un desarrollador web junior apasionado por las nuevas tecnologías, con actitud positiva, disciplina y ganas de iniciar mi carrera profesional aportando valor en un equipo técnico.',
  email: 'abraham-paula@hotmail.com',
  github: 'https://github.com/Impasse-AJ',
  linkedin: 'https://www.linkedin.com/in/abraham-pauta',
  location: 'Madrid, España',
  domain: 'https://abrahampauta.com',
  bio: 'Técnico Superior en Desarrollo de Aplicaciones Web y desarrollador full stack junior. Durante mis prácticas en ExA Formación diseñé y desarrollé desde cero tres plataformas web de explotación de datos públicos (subastas del BOE, subvenciones BDNS y licitaciones), trabajando todo el ciclo: scraping/ETL, backend, base de datos, frontend, autenticación y despliegue en VPS. También tengo un proyecto full stack propio desplegado.',
};

export const WHAT_I_BRING = [
  {
    title: 'Plataformas de datos públicos',
    icon: 'database',
    description: 'Diseñé y desarrollé tres plataformas full stack de extremo a extremo en ExA Formación: scraping/ETL, backend API, frontend, autenticación y despliegue en producción.',
    techs: ['Java', 'Spring Boot', 'React', 'TypeScript', 'Python', 'MariaDB', 'Docker', 'Traefik']
  },
  {
    title: 'Desarrollo web full stack',
    icon: 'code',
    description: 'Interfaces con React/TypeScript/Vite y servicios backend con Java/Spring Boot, con APIs REST, autenticación, filtros, paginación y exportación.',
    techs: ['React', 'TypeScript', 'Vite', 'Spring Boot', 'Spring Security', 'JWT']
  },
  {
    title: 'Scraping, ETL y datos',
    icon: 'server',
    description: 'Extracción con Python, Playwright y BeautifulSoup. Consumo de APIs públicas (BOE, BDNS) y normalización e ingesta incremental en MySQL/MariaDB.',
    techs: ['Python', 'Playwright', 'BeautifulSoup', 'ETL', 'MySQL', 'MariaDB']
  },
  {
    title: 'Despliegue y entornos',
    icon: 'users',
    description: 'Docker Compose, Traefik y Nginx para proyectos de empresa; Caddy y Cloudflare para proyectos propios. Túneles SSH y despliegue validado en VPS Linux.',
    techs: ['Docker Compose', 'Traefik', 'Nginx', 'Caddy', 'VPS Linux', 'SSH Tunnel']
  }
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: 'Desarrollador Full Stack Junior',
    company: 'ExA Formación',
    location: 'Madrid, España',
    period: 'Marzo 2026 – Junio 2026',
    isCurrent: false,
    description: 'Diseñé y desarrollé plataformas web reales para la explotación de datos públicos, combinando scraping/ETL, backend Java/Spring Boot, frontend React/TypeScript, bases de datos MySQL/MariaDB y despliegue en VPS. Productos MVP/beta funcionales, desplegados y en evolución.',
    bullets: [
      'Diseñé y desarrollé desde cero plataformas web full stack para datos públicos.',
      'Definí la arquitectura: frontend, backend, scripts de datos, base de datos y despliegue.',
      'Desarrollé backend con Java 21 y Spring Boot (entidades, repositorios, servicios, DTOs, controladores).',
      'Desarrollé frontend con React, TypeScript y Vite (listados, filtros, paginación, detalle, paneles).',
      'Diseñé APIs REST para búsqueda, filtros, detalle, autenticación y exportación.',
      'Diseñé y normalicé bases de datos relacionales MySQL/MariaDB.',
      'Implementé scraping e ingesta de datos públicos con Python (Playwright, BeautifulSoup, APIs públicas, JSON/CSV, ETL).',
      'Implementé registro, login, activación por correo y, según proyecto, JWT.',
      'Preparé Dockerfiles, Docker Compose local/VPS y configuración Traefik.',
      'Centralicé configuración con .env/.env.example y validé túneles SSH a MariaDB remota.',
      'Desplegué y validé las aplicaciones en VPS Linux.',
    ],
    skills: ['Java', 'Spring Boot', 'React', 'TypeScript', 'Vite', 'Python', 'Playwright',
      'BeautifulSoup', 'MySQL', 'MariaDB', 'SQL', 'Docker', 'Docker Compose', 'Traefik',
      'Nginx', 'Git', 'VPS Linux', 'SSH Tunnel', 'APIs públicas', 'JSON', 'CSV']
  }
];

export const TECH_CATEGORIES: TechCategory[] = [
  {
    id: 'frontend',
    title: 'Frontend',
    description: 'Interfaces web, componentes reutilizables y maquetación responsive.',
    iconName: 'layout',
    skills: ['React', 'TypeScript', 'JavaScript', 'Vite', 'React Router', 'Tailwind', 'Bootstrap']
  },
  {
    id: 'backend',
    title: 'Backend y APIs',
    description: 'APIs REST, lógica de servidor, autenticación y servicios.',
    iconName: 'database',
    skills: ['Java', 'Spring Boot', 'Spring Security', 'Spring Data JPA', 'JWT', 'PHP', 'Symfony']
  },
  {
    id: 'datos',
    title: 'Datos',
    description: 'Extracción, transformación y persistencia de datos públicos y estructurados.',
    iconName: 'binary',
    skills: ['Python', 'Playwright', 'BeautifulSoup', 'ETL', 'MySQL', 'MariaDB', 'SQL', 'JSON', 'CSV']
  },
  {
    id: 'devops',
    title: 'DevOps',
    description: 'Despliegue, proxy, VPS y entornos reproducibles con variables de entorno.',
    iconName: 'server',
    skills: ['Docker', 'Docker Compose', 'Traefik', 'Nginx', 'Caddy', 'Cloudflare', 'VPS Linux', 'SSH']
  },
  {
    id: 'tools',
    title: 'Herramientas',
    description: 'Control de versiones, productividad y herramientas profesionales.',
    iconName: 'settings',
    skills: ['Git', 'GitHub', 'Microsoft 365', 'cPanel', 'OneDrive', 'Teams', 'Android Studio']
  }
];

export const AI_PRODUCTS: AiProductItem[] = [
  {
    id: 'omazoku',
    title: 'Omazoku',
    tagline: 'Gastos de casa · App Android que lee tickets con IA',
    status: 'Prueba interna en Google Play',
    live: true,
    accent: 'violet',
    description: 'Haces una foto al ticket y la app rellena la tienda, la fecha, el total y los productos. El gasto se reparte a partes iguales, por porcentaje o producto a producto, y Omazoku calcula quién debe a quién.',
    results: [
      { value: '22 de 23', label: 'lecturas completadas en producción' },
      { value: '0,02 $', label: 'de IA por ticket, aproximadamente' },
      { value: 'Más de 1.800', label: 'pruebas automáticas entre app y servidor' },
    ],
    checks: [
      'El servidor valida cada lectura antes de aceptarla.',
      'Si la IA falla o se agota el cupo, el formulario se rellena con la lectura hecha en el propio móvil.',
      'Comparé cuatro modelos con tickets reales y elegí el más barato que acertó las 14 líneas del más difícil.',
    ],
    stack: [
      { label: 'App', value: 'Kotlin y Jetpack Compose' },
      { label: 'Servidor', value: 'Java 21 y Spring Boot 4' },
      { label: 'Datos', value: 'PostgreSQL 18' },
      { label: 'IA', value: 'OpenAI (visión) y ML Kit en el móvil' },
      { label: 'Despliegue', value: 'Docker Compose en VPS propia' },
    ],
    imageKind: 'phone',
    images: [
      { src: '/proyectos/omazoku-escanear.webp', alt: 'Omazoku escaneando el ticket de una compra de 19,80 €', width: 540, height: 1200 },
      { src: '/proyectos/omazoku-reparto.webp', alt: 'Productos del ticket asignados a cada persona de la casa', width: 540, height: 1200 },
      { src: '/proyectos/omazoku-saldos.webp', alt: 'Saldos de la vivienda: quién debe a quién', width: 540, height: 1200 },
    ],
    liveUrl: 'https://omazoku.es',
  },
  {
    id: 'briefcite',
    title: 'BriefCite AI',
    tagline: 'Expedientes para despachos · Resúmenes de IA con fuentes',
    status: 'Prototipo terminado, sin demo en línea',
    live: false,
    accent: 'cyan',
    description: 'Reúne los documentos y el seguimiento de cada expediente, y genera un resumen en el que cada afirmación enlaza a la página y al fragmento de donde sale. La captura es de la interfaz real, con datos ficticios.',
    results: [
      { value: '160 de 160', label: 'citas verificadas en el caso de prueba' },
      { value: '8 de 8', label: 'datos de referencia encontrados en ese caso' },
      { value: '0,45 $', label: 'de IA por resumen' },
    ],
    checks: [
      'El servidor comprueba que las fechas, los importes y los números de procedimiento aparezcan en el texto citado.',
      'Lo que no se puede verificar se marca para que lo revise una persona.',
      'Señala las diferencias entre el relato del cliente y el de la otra parte, sin tomar partido.',
    ],
    stack: [
      { label: 'Interfaz', value: 'React 19 y TypeScript' },
      { label: 'Servidor', value: 'Java 21 y Spring Boot 3' },
      { label: 'Documentos', value: 'Python 3.12 y OCR con Tesseract' },
      { label: 'Datos', value: 'PostgreSQL 18' },
      { label: 'IA', value: 'Claude, con citas nativas' },
    ],
    imageKind: 'screen',
    images: [
      { src: '/proyectos/briefcite-resumen.webp', mobileSrc: '/proyectos/briefcite-cita.webp', alt: 'Resumen de un expediente en BriefCite AI, con una cita abierta y su fragmento verificado al lado', width: 1920, height: 1200 },
    ],
    codeUrl: 'https://github.com/Impasse-AJ/BriefCite-AI',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'exa-subastas',
    title: 'ExA Formación Subastas',
    tagline: 'Caso técnico interno · Subastas públicas del BOE · Full stack',
    description: 'Plataforma para extraer, normalizar, consultar y explotar subastas públicas (principalmente inmobiliarias del BOE), con autenticación, filtros, listado y detalle de expedientes.',
    extendedDescription: 'Diseñé y desarrollé la arquitectura completa: scraping del BOE por provincias con Python/Playwright/BeautifulSoup; normalización HTML→JSON→MariaDB; modelo relacional de subastas, bienes, lotes y autoridades; backend Spring Boot; frontend React/TypeScript con filtros y paginación; registro/login/activación por email; despliegue Docker/VPS con Traefik.',
    status: 'Completed',
    tags: ['Java 21', 'Spring Boot', 'React', 'TypeScript', 'Vite', 'Tailwind', 'Python', 'Playwright', 'BeautifulSoup', 'MariaDB', 'Docker', 'Traefik'],
    category: 'Full Stack',
    architecture: {
      frontend: 'React 19 + TypeScript + Vite 6 + Tailwind 4',
      backend: 'Java 21 + Spring Boot 3.5',
      database: 'MariaDB',
      infrastructure: 'Docker Compose + VPS Linux',
      proxy: 'Traefik + Nginx',
      email: 'Spring Mail'
    }
  },
  {
    id: 'exa-subvenciones',
    title: 'ExA Formación Subvenciones',
    tagline: 'Caso técnico interno · Subvenciones BDNS · ETL + recomendación',
    description: 'Plataforma para explotar, buscar y seguir convocatorias públicas de subvenciones (BDNS / InfoSubvenciones), con perfil de usuario, buscador FULLTEXT, detalle de expedientes y feed recomendado.',
    extendedDescription: 'Diseñé y desarrollé la plataforma desde cero: ETL Python contra la API oficial BDNS con actualización incremental; normalización de convocatorias, documentos, anuncios, sectores, regiones y beneficiarios; backend Spring Boot con JWT y Spring Security; onboarding de perfil; buscador SQL FULLTEXT; feed recomendado; frontend React; despliegue Docker/VPS/Traefik.',
    status: 'Completed',
    tags: ['Java 21', 'Spring Boot', 'JWT', 'React', 'Vite', 'React Router', 'Bootstrap', 'Python', 'ETL', 'MariaDB', 'FULLTEXT', 'Docker', 'Traefik'],
    category: 'Full Stack',
    architecture: {
      frontend: 'React 19 + Vite + React Router 7 + Bootstrap 5',
      backend: 'Java 21 + Spring Boot 3.5 (JWT, Spring Security)',
      database: 'MariaDB 10.11 (FULLTEXT)',
      infrastructure: 'Docker Compose + VPS Linux',
      proxy: 'Traefik + Nginx',
      email: 'Resend'
    }
  },
  {
    id: 'exa-licitaciones',
    title: 'ExA Formación Licitaciones',
    tagline: 'Caso técnico interno · Licitaciones públicas · Dashboard y CSV',
    description: 'Plataforma para consultar, analizar y explotar licitaciones públicas y contratos menores, con dashboard, catálogo, filtros avanzados, detalle, exportación CSV, favoritos y organismos.',
    extendedDescription: 'Diseñé y desarrollé la plataforma desde cero: modelo canónico de anuncios e ingesta de datasets públicos grandes (JSON/CSV/ATOM) a MariaDB; backend Spring Boot con consultas dinámicas (JpaSpecificationExecutor) y exportación CSV filtrada; frontend React/TypeScript con dashboard, catálogo, detalle y favoritos; despliegue Docker/VPS con Traefik.',
    status: 'Completed',
    tags: ['Java 21', 'Spring Boot', 'Spring Data JPA', 'React', 'TypeScript', 'Vite', 'Tailwind', 'MariaDB', 'Docker', 'Traefik', 'CSV', 'ATOM'],
    category: 'Full Stack',
    architecture: {
      frontend: 'React 19 + TypeScript + Vite 6 + Tailwind 4',
      backend: 'Java 21 + Spring Boot 4 (Spring Security, JPA)',
      database: 'MariaDB (+1M registros)',
      infrastructure: 'Docker Compose + VPS Linux',
      proxy: 'Traefik + Nginx',
      email: 'Spring Mail'
    }
  },
  {
    id: 'pokemon-world',
    title: 'Pokémon World Map',
    tagline: 'Proyecto Final de DAW · Full Stack · Desplegado',
    description: 'Aplicación web full stack finalizada y desplegada que combina mapa mundial interactivo, datos reales de países, clima actual y recomendaciones Pokémon según la temperatura.',
    extendedDescription: 'Incluye frontend, backend, base de datos, autenticación con registro, login, sesiones, confirmación de cuenta por email mediante Brevo SMTP y despliegue real en VPS Linux con Docker Compose, Caddy y Cloudflare.',
    status: 'Completed',
    tags: ['React', 'Vite', 'Java', 'Spring Boot', 'MySQL', 'Docker Compose', 'Caddy', 'Cloudflare', 'VPS Linux', 'Brevo SMTP'],
    liveUrl: 'https://pokemon-world.es',
    codeUrl: 'https://github.com/Impasse-AJ/Pokemon-World',
    category: 'Full Stack',
    architecture: {
      frontend: 'React + Vite',
      backend: 'Java + Spring Boot',
      database: 'MySQL',
      infrastructure: 'Docker Compose + VPS Linux',
      proxy: 'Caddy + Cloudflare',
      email: 'Brevo SMTP'
    }
  },
  {
    id: 'symsocial',
    title: 'SymSocial',
    tagline: 'Red social privada · PHP/Symfony · Proyecto propio desplegado',
    description: 'Red social con landing pública, registro con activación por correo, recuperación de contraseña, feed cronológico, página Discover, perfiles con fotos, sistema de amistades y publicaciones con comentarios sin recarga de página.',
    extendedDescription: 'Desarrollada con Symfony 7.2, Doctrine ORM 3 y MySQL 8.4. La interactividad sin recarga de página está construida con Stimulus, Turbo y AssetMapper. Autenticación reforzada con CSRF, rate limiting y Voters (PublicacionVoter, PerfilVoter). Correo transaccional SMTP mediante Brevo. Desplegada en VPS personal con Docker Compose y Caddy.',
    status: 'In Production',
    tags: ['PHP 8.4', 'Symfony 7.2', 'Doctrine ORM', 'MySQL 8.4', 'Twig', 'Stimulus', 'Turbo', 'AssetMapper', 'Symfony Mailer', 'Docker Compose', 'Caddy', 'VPS Linux'],
    liveUrl: 'https://social.abrahampauta.com',
    codeUrl: 'https://github.com/Impasse-AJ/red_social',
    category: 'Full Stack',
    architecture: {
      frontend: 'Twig + Stimulus + Turbo + AssetMapper',
      backend: 'PHP 8.4 + Symfony 7.2 + Doctrine ORM 3',
      database: 'MySQL 8.4',
      infrastructure: 'Docker Compose + VPS Linux',
      proxy: 'Caddy + Cloudflare',
      email: 'Symfony Mailer (Brevo SMTP)'
    }
  }
];

export const ACADEMIC_BACKGROUND: AcademicItem[] = [
  {
    degree: 'Grado Superior en Desarrollo de Aplicaciones Web (DAW)',
    institution: 'IES Clara del Rey',
    location: 'Madrid, España',
    period: '2024 - 2026',
    status: 'Completed',
    description: 'Formación profesional completada, orientada a programación, bases de datos, desarrollo frontend y backend, interfaces web, despliegue de aplicaciones y trabajo con herramientas de desarrollo.'
  },
  {
    degree: 'Bachillerato de Ciencias',
    institution: 'Colegio Natividad de Nuestra Señora',
    location: 'Madrid, España',
    period: 'Graduado | 2020/2021',
    status: 'Completed',
    description: 'Base académica en materias científicas y tecnológicas.'
  }
];
