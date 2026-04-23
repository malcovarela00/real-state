# Desarrollo — Real State

Guía para trabajar en local con el monorepo (FastAPI + React/Vite), Docker Compose y herramientas de calidad. Complementa el [README principal](./README.md), [backend](./backend/README.md) y [frontend](./frontend/README.md).

## Docker Compose

### Arrancar el stack

```bash
docker compose watch
```

Equivale a `make up` (ver [Makefile](./Makefile)). Para levantar en segundo plano sin watch:

```bash
make up-d
```

La primera ejecución puede tardar (build de imágenes, `prestart` del backend, creación de SQLite en volumen). Revisa los logs si algo falla.

### URLs locales (desarrollo)

| Servicio | URL |
|----------|-----|
| Frontend | [http://localhost:5173](http://localhost:5173) |
| Backend API | [http://localhost:8000](http://localhost:8000) |
| Swagger UI | [http://localhost:8000/docs](http://localhost:8000/docs) |
| ReDoc | [http://localhost:8000/redoc](http://localhost:8000/redoc) |
| Traefik (dashboard del proxy local) | [http://localhost:8091](http://localhost:8091) |
| Reportes HTML de Playwright (si usas el servicio) | [http://localhost:9323](http://localhost:9323) |

Este stack **no** incluye Adminer ni Mailcatcher. La base es **SQLite** en volumen Docker (`app-sqlite-data`); para inspeccionar datos puedes usar herramientas externas sobre el archivo `app.db` o ejecutar utilidades en el contenedor. El correo depende de la configuración SMTP en `.env` (ver [backend](./backend/README.md)).

### Logs

Todos los servicios:

```bash
docker compose logs -f
```

Un servicio concreto (por ejemplo backend o el proxy Traefik):

```bash
docker compose logs -f backend
docker compose logs -f proxy
```

## Makefile (atajos)

Desde la raíz del repositorio:

| Objetivo | Descripción |
|----------|-------------|
| `make up` | `docker compose watch` |
| `make up-d` | Stack en segundo plano con build |
| `make down` | Baja el stack y limpia huérfanos |
| `make restart` | `down` + `up-d` |
| `make logs` / `make logs-backend` | Logs en seguimiento |
| `make backend-shell` | Shell dentro del contenedor `backend` |
| `make backend-test` | Pytest dentro del backend |
| `make backend-prestart` | Ejecuta `prestart` manualmente |
| `make clean` | Baja stack y **elimina volúmenes** (pierde datos locales de DB) |

## Desarrollo híbrido (Docker + proceso local)

Los puertos del `compose.override.yml` coinciden con los del desarrollo típico (`8000`, `5173`), así puedes parar un servicio en Docker y levantarlo en la máquina host.

**Frontend** (el contenedor sirve la build en el puerto publicado como 5173):

```bash
docker compose stop frontend
bun run dev
```

**Backend**:

```bash
docker compose stop backend
cd backend
uv sync
source .venv/bin/activate
fastapi dev app/main.py
```

Asegúrate de que `DATABASE_URL` en `.env` sea coherente (por ejemplo SQLite local vs la ruta dentro de Docker).

## Subdominios con `localhost.tiangolo.com`

En producción el tráfico suele ir por subdominios (`api.…`, `dashboard.…`). Para probar algo parecido en local, en `.env`:

```dotenv
DOMAIN=localhost.tiangolo.com
```

Vuelve a levantar el stack (`docker compose watch`). Traefik (servicio `proxy` en desarrollo) enruta entre otros:

- Backend: `http://api.localhost.tiangolo.com`
- Frontend: `http://dashboard.localhost.tiangolo.com`

El dominio `localhost.tiangolo.com` resuelve a `127.0.0.1`. El dashboard de Traefik en tu máquina sigue siendo accesible por el puerto mapeado (**8091**), no hace falta el subdominio `traefik` para el modo desarrollo actual.

En despliegues reales el proxy principal suele estar fuera de estos archivos; detalles en [deployment.md](./deployment.md) y `compose.traefik.yml`.

## Archivos Compose y variables

- **`compose.yml`**: definición base (backend, frontend, prestart, red `traefik-public`, volumen SQLite).
- **`compose.override.yml`**: solo desarrollo (puertos publicados, `fastapi run --reload`, sync de código, proxy Traefik, Playwright). Docker Compose lo fusiona automáticamente.
- **`compose.traefik.yml`**: orientado a escenarios con Traefik dedicado (ver despliegue).

Las variables se inyectan desde **`.env`** en la raíz. Tras cambiar valores relevantes, reinicia el stack.

## Archivo `.env`

Concentra secretos, `DOMAIN`, URLs de CORS, usuario inicial, SMTP, etc. Si el repo es público, no subas `.env` al control de versiones y replica las variables en CI/CD o en un gestor de secretos.

## Hooks y calidad de código

El proyecto usa **[prek](https://prek.j178.dev/)** (flujo compatible con hooks tipo pre-commit) para formatear y validar antes de commitear. La configuración de hooks está en [`.pre-commit-config.yaml`](./.pre-commit-config.yaml).

### Instalar el hook en el repositorio

Desde el directorio `backend/` (donde está el entorno `uv` del proyecto):

```bash
uv run prek install -f
```

El flag `-f` fuerza la instalación si ya existía otro hook. Tras esto, `git commit` ejecutará las comprobaciones; si corrigen archivos, vuelve a hacer `git add` y commit.

### Ejecutar prek a mano

```bash
cd backend
uv run prek run --all-files
```

En CI se usa un flujo similar (ver [.github/workflows/pre-commit.yml](.github/workflows/pre-commit.yml)).

**Lint por parte del repo:**

- Frontend: desde la raíz, `bun run lint` (Biome).
- Backend: scripts en `backend/scripts/` o lo que ejecute prek (Ruff, etc.).

## Pruebas rápidas

- **Backend**: desde `backend/`, `bash ./scripts/test.sh`, o `make backend-test` con el stack arriba.
- **Frontend E2E**: desde la raíz, `bun run test` o `bun run test:ui` (requiere backend accesible según `VITE_API_URL`; ver [frontend](./frontend/README.md)).

## Referencia de URLs

### Solo `localhost`

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend: [http://localhost:8000](http://localhost:8000)
- Swagger: [http://localhost:8000/docs](http://localhost:8000/docs)
- ReDoc: [http://localhost:8000/redoc](http://localhost:8000/redoc)
- Traefik (dev): [http://localhost:8091](http://localhost:8091)
- Playwright (reportes): [http://localhost:9323](http://localhost:9323)

### Con `DOMAIN=localhost.tiangolo.com`

- Frontend: [http://dashboard.localhost.tiangolo.com](http://dashboard.localhost.tiangolo.com)
- Backend: [http://api.localhost.tiangolo.com](http://api.localhost.tiangolo.com)
- Swagger: [http://api.localhost.tiangolo.com/docs](http://api.localhost.tiangolo.com/docs)
- ReDoc: [http://api.localhost.tiangolo.com/redoc](http://api.localhost.tiangolo.com/redoc)
- Traefik dashboard local: [http://localhost:8091](http://localhost:8091) (puerto publicado del servicio `proxy`)

En staging/producción las rutas serán las de tu dominio real; la estructura de paths de la API se mantiene.
