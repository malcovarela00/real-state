# Backend — Real State

API del proyecto **Real State**: gestión de proyectos inmobiliarios, pagos/gastos asociados (`Item`), usuarios y autenticación JWT. Documentación interactiva en [Swagger UI](http://localhost:8000/docs) y [ReDoc](http://localhost:8000/redoc) cuando el servidor está en marcha.

## Stack

- **FastAPI** (Python 3.10+)
- **SQLModel** / SQLAlchemy
- **SQLite** en Docker (archivo en volumen; ver [Base de datos](#base-de-datos))
- **Alembic** reservado para despliegues con motor distinto de SQLite (ver `scripts/prestart.sh`)
- **uv** para dependencias y entorno virtual

## Estructura del código

| Ruta | Uso |
|------|-----|
| `app/main.py` | Instancia FastAPI, CORS, prefijo OpenAPI |
| `app/core/` | Configuración (`config.py`), BD (`db.py`), seguridad |
| `app/models.py` | Modelos SQLModel y esquemas Pydantic (usuarios, proyectos, ítems/pagos) |
| `app/crud.py` | Operaciones de persistencia reutilizables |
| `app/api/main.py` | Agregación de routers bajo la versión de API |
| `app/api/routes/` | Endpoints: `login`, `users`, `utils`, `items`, `projects`; en entorno `local` también `private` |
| `app/api/deps.py` | Dependencias (sesión DB, usuario actual) |
| `app/alembic/` | Migraciones (relevantes sobre todo si `DATABASE_URL` no es SQLite) |
| `app/email-templates/` | Plantillas de correo (`src/` MJML, `build/` HTML) |
| `app/create_db.py` | Arranque de esquema SQLite + ajustes de columnas legadas |
| `scripts/` | `prestart.sh`, pruebas, lint, formato |

La API expone el prefijo configurado en `API_V1_STR` (por defecto `/api/v1`).

## Requisitos

- [uv](https://docs.astral.sh/uv/) para instalar dependencias y ejecutar herramientas.
- [Docker](https://www.docker.com/) si trabajas con el stack completo (recomendado según el [README principal](../README.md)).

## Puesta en marcha con Docker

Desde la raíz del repositorio:

```bash
docker compose watch
```

Detalles adicionales: [../development.md](../development.md) y [../README.md](../README.md). El servicio `backend` en desarrollo expone `http://localhost:8000` y sincroniza el código con el contenedor (ver `compose.override.yml`).

## Desarrollo solo del backend (sin contenedor)

Desde el directorio `backend/`:

```bash
uv sync
source .venv/bin/activate
```

Asegúrate de que el archivo `.env` en la **raíz** del repo define al menos `PROJECT_NAME`, `SECRET_KEY`, `FIRST_SUPERUSER`, `FIRST_SUPERUSER_PASSWORD` y, si aplica, `DATABASE_URL` (por defecto en código: SQLite local).

Servidor con recarga:

```bash
fastapi dev app/main.py
```

En el contenedor de producción la imagen usa `WORKDIR /app/backend/`; el código de la aplicación vive en `/app/backend/app`.

## Variables de entorno

La configuración se carga desde `../.env` respecto a `backend/` (ver `app/core/config.py`). Entre otras: `DATABASE_URL`, `SECRET_KEY`, `FIRST_SUPERUSER`, `FIRST_SUPERUSER_PASSWORD`, `FRONTEND_HOST`, `BACKEND_CORS_ORIGINS`, `ENVIRONMENT`, SMTP y `SENTRY_DSN`.

## Base de datos

### SQLite (configuración actual en Docker)

En `compose.yml`, `DATABASE_URL` apunta a `sqlite:////app/backend/data/app.db` y el directorio `data` se persiste en el volumen `app-sqlite-data`.

El script `scripts/prestart.sh`:

1. Espera a que la base esté accesible (`backend_pre_start.py`).
2. Si `DATABASE_URL` comienza por `sqlite`, ejecuta `app/create_db.py` (creación/actualización de tablas desde los modelos y normalización de esquemas antiguos), **no** ejecuta `alembic upgrade head`.
3. Si el motor **no** es SQLite, ejecuta `alembic upgrade head`.
4. Carga datos iniciales (`initial_data.py`).

Para iterar en modelos con SQLite, actualiza `app/models.py` y revisa la lógica en `create_db.py` (añadir columnas, migraciones ligeras). Para bases gestionadas solo con Alembic, mantén el flujo de revisiones bajo `app/alembic/versions/` y el `else` de `prestart.sh`.

### Migraciones Alembic (motores no SQLite)

Dentro del contenedor backend, con sesión interactiva:

```bash
docker compose exec backend bash
cd /app/backend
alembic revision --autogenerate -m "Describe el cambio"
alembic upgrade head
```

Los modelos deben importarse correctamente en `app/alembic/env.py`. Revisa siempre el autogenerate antes de commitear.

## Pruebas

Desde `backend/`:

```bash
bash ./scripts/test.sh
```

Con el stack ya levantado:

```bash
docker compose exec backend bash scripts/tests-start.sh
```

Argumentos extra se reenvían a Pytest, por ejemplo `-x` para parar en el primer fallo.

Tras las pruebas se puede generar cobertura en `htmlcov/index.html` (el override de desarrollo monta `./backend/htmlcov`).

## Calidad de código

En `backend/`:

```bash
bash ./scripts/lint.sh
bash ./scripts/format.sh
```

En el repo raíz, los hooks con **prek** se documentan en [development.md](../development.md).

## Contrato API y cliente frontend

Si cambian rutas o esquemas, regenera el cliente TypeScript desde la raíz del repo:

```bash
./scripts/generate-client.sh
```

## Plantillas de correo

Fuentes MJML en `app/email-templates/src/`; HTML generado en `app/email-templates/build/`. Con VS Code, la extensión [MJML](https://github.com/mjmlio/vscode-mjml) permite exportar MJML a HTML.

## Depuración en contenedor

Si necesitas una shell en el servicio:

```bash
docker compose exec backend bash
```

El directorio de trabajo habitual es `/app/backend/`. Para ejecutar manualmente el servidor con recarga:

```bash
fastapi run --reload app/main.py
```

## VS Code / Cursor

El proyecto puede incluir configuración para depurar el backend y lanzar pruebas desde la interfaz de tests de Python; usa el intérprete `backend/.venv/bin/python`.
