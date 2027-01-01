import { Soup, Theater } from 'lucide-react';
import type { ComponentType } from 'react';
import {
  SiBootstrap, SiCaddy, SiClaude, SiCloudflare, SiDocker, SiJavascript, SiJetpackcompose, SiKotlin, SiLinux, SiMariadb,
  SiMysql, SiNginx, SiOpenai, SiOpenjdk, SiPhp, SiPostgresql, SiPython, SiReact, SiSpringboot, SiSymfony, SiTailwindcss,
  SiTraefikproxy, SiTypescript, SiVite,
} from 'react-icons/si';

export const TECH_ICONS: Record<string, ComponentType<{ size?: number }>> = {
  Java: SiOpenjdk, 'Spring Boot': SiSpringboot, React: SiReact, TypeScript: SiTypescript, JavaScript: SiJavascript, Vite: SiVite,
  Tailwind: SiTailwindcss, Bootstrap: SiBootstrap, Kotlin: SiKotlin, 'Jetpack Compose': SiJetpackcompose, Python: SiPython,
  PHP: SiPhp, Symfony: SiSymfony, PostgreSQL: SiPostgresql, MySQL: SiMysql, MariaDB: SiMariadb, Claude: SiClaude, OpenAI: SiOpenai,
  Docker: SiDocker, Caddy: SiCaddy, Traefik: SiTraefikproxy, Nginx: SiNginx, Cloudflare: SiCloudflare, 'VPS Linux': SiLinux,
  Playwright: Theater, BeautifulSoup: Soup,
};
