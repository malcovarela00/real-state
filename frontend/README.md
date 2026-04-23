# Frontend — Real State

Interfaz web del proyecto **Real State**: proyectos inmobiliarios, pagos/gastos, panel y flujos de autenticación contra la API FastAPI.

## Stack

- [Vite](https://vitejs.dev/) 7
- [React](https://react.dev/) 19 y [TypeScript](https://www.typescriptlang.org/)
- [TanStack Router](https://tanstack.com/router) (rutas en `src/routes/`, árbol generado)
- [TanStack Query](https://tanstack.com/query) para datos del servidor
- [TanStack Table](https://tanstack.com/table) en tablas de listados
- [Tailwind CSS](https://tailwindcss.com/) 4 (`@tailwindcss/vite`)
- [Radix UI](https://www.radix-ui.com/), [react-hook-form](https://react-hook-form.com/) y [Zod](https://zod.dev/)
- Cliente API generado con [@hey-api/openapi-ts](https://heyapi.dev/) (Axios) en `src/client/`
- [Biome](https://biomejs.dev/) para lint/formato del frontend
- [Playwright](https://playwright.dev/) para pruebas E2E

## Requisitos

- [Bun](https://bun.sh/) (recomendado; el monorepo en la raíz usa workspaces de Bun).

## Instalación y desarrollo

Desde la **raíz del repositorio** (instala el workspace que incluye `frontend/`):

```bash
bun install
bun run dev
```

Equivale a `bun run --filter frontend dev`. La app queda en [http://localhost:5173](http://localhost:5173).

También puedes trabajar solo dentro de `frontend/`:

```bash
cd frontend
bun install
bun run dev
```

En desarrollo, la API debe estar disponible en la misma URL que `VITE_API_URL` (por defecto `http://localhost:8000`). Opciones: [Docker Compose](../README.md) o backend local (ver [backend/README.md](../backend/README.md)).

Con Docker, `compose.override.yml` construye el frontend con `VITE_API_URL=http://localhost:8000` para que el navegador hable con el backend expuesto en el host.

## Variables de entorno

| Variable | Descripción |
|----------|-------------|
| `VITE_API_URL` | URL base de la API (sin barra final). Se usa en `src/main.tsx` para `OpenAPI.BASE`. |

El archivo de ejemplo local es `frontend/.env` (p. ej. `VITE_API_URL=http://localhost:8000`). Para apuntar a otro entorno:

```env
VITE_API_URL=https://api.tu-dominio.example.com
```

Tras cambiar variables que empiezan por `VITE_`, reinicia Vite.

## Scripts (`package.json`)

| Comando | Acción |
|---------|--------|
| `bun run dev` | Servidor de desarrollo Vite (puerto 5173). |
| `bun run build` | `tsc` (tsconfig de build) + `vite build`. |
| `bun run preview` | Sirve el build (Vite preview). |
| `bun run lint` | Biome check con escritura (`--write`). |
| `bun run generate-client` | Regenera `src/client/` desde `openapi.json` (ver abajo). |
| `bun run test` | Playwright (`bunx playwright test`). |
| `bun run test:ui` | Playwright en modo UI. |

Desde la raíz del repo, `bun run lint`, `bun run test` y `bun run test:ui` delegan en el paquete `frontend`.

## Estructura del código

| Ruta | Contenido |
|------|-----------|
| `src/main.tsx` | Entrada React, QueryClient, tema, `OpenAPI.BASE` desde `VITE_API_URL`. |
| `src/routes/` | Rutas y páginas (TanStack Router: login, proyectos, pagos, ajustes, admin, etc.). |
| `src/routeTree.gen.ts` | Generado por el plugin del router (no editar a mano). |
| `src/components/` | UI compuesta: `Projects`, `Items`, `ProjectPayments`, `Admin`, `Sidebar`, `ui/` (primitivos estilo shadcn). |
| `src/hooks/` | Hooks (`useAuth`, toasts, etc.). |
| `src/lib/` | Utilidades compartidas (p. ej. `cn` para clases). |
| `src/client/` | Cliente OpenAPI generado; **no editar a mano** salvo regeneración. |
| `src/assets/` | Recursos estáticos. |
| `tests/` | E2E Playwright y utilidades. |
| `openapi.json` | Esquema OpenAPI usado por `openapi-ts.config.ts`. |
| `openapi-ts.config.ts` | Configuración de `@hey-api/openapi-ts` (salida en `src/client`). |
| `playwright.config.ts` | Proyecto Chromium, setup de auth, `webServer: bun run dev`. |

Alias de importación: `@/` → `src/` (ver `vite.config.ts`).

## Regenerar el cliente API

Cuando cambie el contrato OpenAPI del backend, actualiza el cliente TypeScript.

### Recomendado (desde la raíz del repo)

No hace falta tener el servidor levantado: el script exporta el esquema desde la app FastAPI en Python y luego genera el cliente.

```bash
bash ./scripts/generate-client.sh
```

Esto escribe `frontend/openapi.json`, ejecuta `bun run --filter frontend generate-client` y `bun run lint`. Haz commit de los cambios en `frontend/openapi.json` y `frontend/src/client/`.

Requisitos: `uv` en PATH y entorno backend resoluble (el script entra en `backend/` y usa `uv run python`).

### Manual

1. Obtén el JSON OpenAPI (con el backend en marcha):

   - Local típico: [http://localhost:8000/api/v1/openapi.json](http://localhost:8000/api/v1/openapi.json)

   ```bash
   curl -s http://localhost:8000/api/v1/openapi.json -o frontend/openapi.json
   ```

2. Desde `frontend/`:

   ```bash
   bun run generate-client
   ```

3. Revisa el diff y commitea.

## Pruebas E2E (Playwright)

Los tests asumen **base URL** `http://localhost:5173` y llamadas a la API en `VITE_API_URL` (p. ej. `http://localhost:8000`). El `playwright.config.ts` arranca `bun run dev` como `webServer` salvo en CI (`reuseExistingServer` en local si ya hay un dev server).

Antes de ejecutar, asegúrate de que el **backend** responde (Docker o `fastapi dev`).

Desde la raíz:

```bash
bun run test
```

Modo interactivo:

```bash
bun run test:ui
```

En CI suele definirse `CI=true` (reintentos, reporter distinto, etc.). El servicio opcional `playwright` en Compose expone reportes HTML en el puerto **9323** (ver [README principal](../README.md)).

Más detalle: [documentación de Playwright](https://playwright.dev/docs/intro).

## Build de producción

```bash
cd frontend
bun run build
```

La salida queda en `frontend/dist/`. En imagen Docker, `VITE_API_URL` se inyecta en **build time** como `ARG` (ver `frontend/Dockerfile`).

## Calidad de código

```bash
cd frontend
bun run lint
```

Reglas y formato unificados con Biome (también puede integrarse con hooks del repo; ver [development.md](../development.md)).

## Documentación relacionada

- [README principal](../README.md) — arranque con Docker, URLs y flujo híbrido.
- [Backend](../backend/README.md) — API, SQLite, regeneración del esquema.
- [Desarrollo](../development.md) — stack local y herramientas del monorepo.

## Quitar solo el frontend (API única)

Si el despliegue no necesita SPA: elimina el directorio `frontend/`, el servicio `frontend` (y el de `playwright` si aplica) en `compose.yml` y `compose.override.yml`, y limpia variables `FRONTEND_*` / scripts que ya no uses.
