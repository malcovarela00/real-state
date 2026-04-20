---
name: full-stack-fastapi-template
description: Implementa tareas de desarrollo en proyectos basados en fastapi/full-stack-fastapi-template con flujo seguro de Docker Compose, FastAPI, SQLModel, Alembic, cliente OpenAPI generado, frontend React+Vite+Bun y pruebas con Pytest/Playwright. Usar cuando el usuario mencione FastAPI template, Docker Compose, migraciones, generate-client, backend/frontend sync o endpoints API.
---

# Full Stack FastAPI Template

## Objetivo

Aplicar cambios sin romper la coherencia entre backend, base de datos, cliente generado y frontend en proyectos derivados de `fastapi/full-stack-fastapi-template`.

## Stack esperado

- Backend: FastAPI + SQLModel + Pydantic Settings.
- DB: PostgreSQL + Alembic.
- Frontend: React + TypeScript + Vite + Bun.
- Integracion: cliente OpenAPI generado en `frontend/src/client`.
- Entorno: Docker Compose (`compose.yml` + `compose.override.yml`).
- Tests: Pytest (backend) + Playwright (frontend E2E).

## Flujo por defecto (obligatorio)

1. Identificar el area afectada:
   - Solo backend, solo frontend, o ambos.
2. Si hay cambios de modelo/API:
   - Actualizar modelos/rutas backend.
   - Crear/revisar migracion Alembic.
   - Ejecutar migraciones.
   - Regenerar cliente OpenAPI del frontend.
3. Ejecutar pruebas minimas relevantes.
4. Verificar que no se filtren secretos ni valores inseguros.
5. Entregar resumen con comandos de validacion ejecutados y pendientes.

## Comandos recomendados

### Levantar stack local

```bash
docker compose watch
```

### Backend local (sin contenedor backend)

```bash
docker compose stop backend
cd backend
fastapi dev app/main.py
```

### Frontend local (sin contenedor frontend)

```bash
docker compose stop frontend
bun run dev
```

### Migraciones Alembic

```bash
docker compose exec backend bash
alembic revision --autogenerate -m "describe cambio"
alembic upgrade head
```

### Pruebas backend

```bash
bash ./scripts/test.sh
```

o con stack levantado:

```bash
docker compose exec backend bash scripts/tests-start.sh
```

### Regenerar cliente frontend por cambios OpenAPI

```bash
bash ./scripts/generate-client.sh
```

## Reglas de coherencia

- Si cambian endpoints, esquemas o modelos en backend, regenerar cliente OpenAPI y revisar usos en frontend.
- Si cambia SQLModel, crear migracion y aplicar `alembic upgrade head`.
- No asumir que `.env` es seguro para commit; revisar secretos (`SECRET_KEY`, passwords, tokens, DSN).
- Mantener cambios alineados con la estructura del template (`backend/app/api`, `backend/app/models.py`, `frontend/src/routes`, `frontend/src/client`).
- No introducir tooling alternativo sin necesidad (preferir flujo nativo del template: `uv`, `bun`, `docker compose`, `alembic`, scripts del repo).

## Checklist antes de cerrar una tarea

- [ ] Cambios de backend compilan/arrancan.
- [ ] Migraciones creadas/aplicadas si corresponde.
- [ ] Cliente OpenAPI regenerado si hubo cambios de contrato.
- [ ] Pruebas relevantes ejecutadas (Pytest y/o Playwright).
- [ ] Sin secretos nuevos en archivos versionados.
- [ ] Resumen final con riesgos o validaciones pendientes.

## Decisiones rapidas

- **Cambio pequeno de UI sin tocar API**: no regenerar cliente.
- **Cambio de contrato API**: regenerar cliente siempre.
- **Cambio de columnas/tablas**: migracion obligatoria.
- **Problema solo de configuracion**: validar primero `.env`, `compose.override.yml` y variables `VITE_API_URL`.

## Recursos

- Para criterios y referencias externas actuales, leer [reference.md](reference.md).
