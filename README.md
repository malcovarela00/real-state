# Real State

Aplicación full stack para gestionar proyectos de inversión inmobiliaria. Permite registrar propiedades, seguir su estado, cargar pagos y gastos asociados, y consultar un dashboard con métricas financieras como inversión total, rentabilidad estimada, rentabilidad real y distribución de gastos por categoría.

## Qué hace el proyecto

- Gestión de proyectos inmobiliarios con estado, dirección, precio de compra y valor de venta esperado o real.
- Registro de pagos y gastos por proyecto, incluyendo categorías como comisiones, viáticos, materiales, remodelación y otros.
- Dashboard financiero con resumen de inversión, ganancia estimada, ganancia real y ROI.
- Autenticación con JWT, usuarios y permisos por propietario o administrador.
- API documentada automáticamente con Swagger/OpenAPI.

## Stack

- `FastAPI` + `SQLModel` para la API backend.
- `React 19` + `TypeScript` + `Vite` para el frontend.
- `TanStack Router` y `TanStack Query` para navegación y manejo de datos.
- `Tailwind CSS` para la interfaz.
- `Docker Compose` para levantar el entorno completo.
- `SQLite` como base de datos local persistida en volumen Docker.

## Levantar el proyecto

### Opción recomendada: Docker Compose

#### Requisitos

- `Docker`
- `Docker Compose`

#### Pasos

1. Clonar el repositorio y entrar al directorio:

```bash
git clone <tu-repo>
cd real-state
```

1. Revisar el archivo `.env` en la raíz y ajustar, como mínimo, estas variables:

- `SECRET_KEY`
- `FIRST_SUPERUSER`
- `FIRST_SUPERUSER_PASSWORD`
- `DOMAIN`

1. Levantar el stack:

```bash
docker compose watch
```

La primera vez puede tardar un poco porque Docker tiene que construir las imágenes e inicializar el backend.

#### URLs locales

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend API: [http://localhost:8000](http://localhost:8000)
- Swagger UI: [http://localhost:8000/docs](http://localhost:8000/docs)
- ReDoc: [http://localhost:8000/redoc](http://localhost:8000/redoc)
- Traefik local: [http://localhost:8091](http://localhost:8091)
- Reportes Playwright: [http://localhost:9323](http://localhost:9323)

#### Comandos útiles

Ver logs:

```bash
docker compose logs -f
```

Parar el entorno:

```bash
docker compose down
```

Parar y borrar volúmenes locales:

```bash
docker compose down -v
```

## Desarrollo local

El proyecto también permite trabajar de forma híbrida: puedes dejar parte del stack en Docker y correr frontend o backend en local usando los mismos puertos.

### Frontend

#### Requisitos frontend

- `Bun`

#### Instalar dependencias frontend

Desde la raíz del proyecto:

```bash
bun install
```

#### Iniciar frontend en desarrollo

```bash
bun run dev
```

Esto levanta Vite en `http://localhost:5173`.

### Backend

#### Requisitos backend

- `uv`
- `Python 3.10+`

#### Instalar dependencias backend

```bash
cd backend
uv sync
source .venv/bin/activate
```

#### Iniciar backend en desarrollo

```bash
fastapi dev app/main.py
```

Esto levanta la API en `http://localhost:8000`.

### Flujo híbrido recomendado

Si ya levantaste el stack con Docker y quieres iterar más rápido sobre un servicio puntual:

- Detener frontend Docker y correr Vite localmente:

```bash
docker compose stop frontend
bun run dev
```

- Detener backend Docker y correr FastAPI localmente:

```bash
docker compose stop backend
cd backend
source .venv/bin/activate
fastapi dev app/main.py
```

## Pruebas

### Pruebas frontend

```bash
bun run test
```

Modo interactivo:

```bash
bun run test:ui
```

### Pruebas backend

Desde `backend/`:

```bash
bash ./scripts/test.sh
```

## Estructura principal

- `frontend/`: aplicación React + Vite.
- `backend/`: API FastAPI, modelos, rutas y migraciones.
- `compose.yml`: stack principal de Docker.
- `compose.override.yml`: configuración de desarrollo local.
- `development.md`: notas adicionales para desarrollo.

## Documentación relacionada

- [Backend](./backend/README.md)
- [Frontend](./frontend/README.md)
- [Desarrollo](./development.md)
- [Deployment](./deployment.md)
- [Release notes](./release-notes.md)
