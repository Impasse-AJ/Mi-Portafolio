# Abraham Pauta Portfolio

Portfolio profesional de Abraham Pauta, Desarrollador Web Full Stack Junior.

Sitio estático construido con React, TypeScript, Vite, Tailwind CSS, lucide-react y motion/react. No usa backend ni variables de entorno para funcionar.

## Contenido

- Inicio con un juego de reflejos contra el servidor: dos bolas salen a la vez, una la para quien juega y la otra se para cuando responde una petición real a un proyecto desplegado.
- Proyectos con una pieza interactiva cada uno:
  - Omazoku: repartir un ticket entre tres personas.
  - BriefCite AI: réplica de su lector con un resumen real del expediente ficticio de demostración.
  - Pokémon World Map: elegir un país y ver los Pokémon que salen con la temperatura de ahora.
- Recorrido: prácticas en ExA Formación y estudios.
- Tecnologías conectadas con los proyectos en los que se han usado.
- Contacto sin teléfono público, y CV en PDF.
- Modo claro y oscuro, y metadatos SEO y Open Graph para `https://abrahampauta.com`.

El contenido está en `src/data.ts` y las piezas interactivas, en `src/components/juegos/`.

## Datos externos

El mapa pide la temperatura a [Open-Meteo](https://open-meteo.com) (o a [MET Norway](https://api.met.no) si no contesta), la bandera a [FlagCDN](https://flagcdn.com) y las ilustraciones a [PokéAPI](https://pokeapi.co) cuando se llega a esa parte de la página. El resto se genera una vez con `node scripts/datos-pokemon.mjs` a partir de Natural Earth (dominio público), PokéAPI y [world-countries](https://github.com/mledoze/countries) (ODbL). Pokémon es una marca de Nintendo, Game Freak y The Pokémon Company; este proyecto no tiene relación con ellos.

## Desarrollo local

```bash
npm install
npm run dev
```

Servidor local por defecto:

```text
http://localhost:3000
```

## Validación

```bash
npm run lint
npm run build
```

## Despliegue en VPS

Arquitectura de despliegue:

```text
Cloudflare → Caddy → Docker → Nginx → build estática React/Vite
```

Cloudflare gestiona DNS/proxy, Caddy recibe el tráfico HTTPS y lo reenvía al servicio local publicado por Docker. Caddy actúa como reverse proxy público y Nginx se ejecuta dentro del contenedor únicamente para servir los archivos estáticos generados por Vite.

El contenedor no debe exponerse directamente a internet. El puerto de Docker debe publicarse solo en `127.0.0.1`, y Caddy debe actuar como reverse proxy hacia ese puerto local.

### Actualizar despliegue

Entrar en la ruta del proyecto en la VPS:

```bash
cd /srv/apps/Mi-Portafolio
```

Actualizar desde GitHub:

```bash
git pull
```

Reconstruir y levantar el contenedor:

```bash
docker compose up -d --build
```

Comprobar estado:

```bash
docker compose ps
```

Ver logs del contenedor:

```bash
docker logs --tail=50 abraham-portfolio
```

Comprobar respuesta local:

```bash
curl -I http://127.0.0.1:3000
```

Comprobar dominios:

```bash
curl -I https://abrahampauta.com
curl -I https://www.abrahampauta.com
```

### Caddy

Bloque Caddy genérico:

```caddyfile
abrahampauta.com, www.abrahampauta.com {
    reverse_proxy 127.0.0.1:3000
}
```

### Backups de configuración

Hacer backup del `Caddyfile`:

```bash
cp /etc/caddy/Caddyfile /srv/backups/Caddyfile-portfolio-$(date +%F-%H%M)
```

Guardar una copia de la configuración efectiva de Docker Compose:

```bash
cd /srv/apps/Mi-Portafolio
docker compose config > /srv/backups/portfolio-compose-$(date +%F-%H%M).yml
```

## Seguridad

- No subir secretos ni `.env` al repositorio.
- No subir claves, credenciales ni tokens.
- No documentar la IP pública de la VPS.
- No exponer el contenedor directamente a internet.
- Publicar el puerto del contenedor solo en `127.0.0.1`.
- Cloudflare gestiona DNS/proxy delante de Caddy.
- Caddy gestiona el reverse proxy hacia el contenedor local.
- No se necesita `GEMINI_API_KEY`.
