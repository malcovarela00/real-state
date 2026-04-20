# Referencias y criterios (investigacion)

Esta guia resume practicas recomendadas para proyectos basados en el template oficial.

## Fuentes prioritarias

- FastAPI project generation (template oficial): <https://fastapi.tiangolo.com/project-generation/>
- Repositorio oficial del template: <https://github.com/fastapi/full-stack-fastapi-template>
- Guia de desarrollo del template (`development.md`): <https://raw.githubusercontent.com/fastapi/full-stack-fastapi-template/master/development.md>
- Backend README oficial: <https://raw.githubusercontent.com/fastapi/full-stack-fastapi-template/master/backend/README.md>
- Frontend README oficial: <https://raw.githubusercontent.com/fastapi/full-stack-fastapi-template/master/frontend/README.md>
- FastAPI settings con Pydantic Settings: <https://fastapi.tiangolo.com/advanced/settings/>

## Buenas practicas aplicadas en la skill

1. **Flujo de desarrollo estandar**
   - Priorizar `docker compose watch` para entorno integrado.
   - Permitir ciclo hibrido (detener un servicio y correrlo local) para iteracion rapida.

2. **Cambios de datos**
   - Cualquier cambio de SQLModel debe tener migracion Alembic.
   - Revisar migracion autogenerada antes de aplicar `alembic upgrade head`.

3. **Cambios de contrato API**
   - Si cambia OpenAPI, regenerar cliente frontend con `scripts/generate-client.sh`.
   - Verificar impactos en `frontend/src/client` y componentes consumidores.

4. **Calidad**
   - Backend: correr pruebas de `scripts/test.sh` o `scripts/tests-start.sh`.
   - Frontend E2E: Playwright para flujos criticos.

5. **Configuracion y seguridad**
   - Gestionar secretos via variables de entorno y no hardcodear credenciales.
   - Revisar valores sensibles en `.env` antes de publicar cambios.

## Notas de curacion

- Se priorizaron fuentes oficiales del ecosistema FastAPI/template para minimizar recomendaciones desactualizadas.
- Fuentes de blogs/comunidad solo se usan como contexto secundario, no como regla principal.
