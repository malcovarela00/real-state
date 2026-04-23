# Despliegue — Real State

Puedes desplegar la aplicación en un servidor remoto con **Docker Compose**. El diseño actual asume un **Traefik** público que termina TLS (Let’s Encrypt) y enruta por hostname a los contenedores.

También puedes automatizar el despliegue con **GitHub Actions** (runners self-hosted); en `.github/workflows/` ya hay flujos de ejemplo para staging y producción.

Documentación relacionada: [README](./README.md), [desarrollo](./development.md), [backend](./backend/README.md), [seguridad](./SECURITY.md).

## Requisitos previos

- Servidor (VPS u otro) con IP fija o DNS estable.
- **DNS** del dominio apuntando al servidor; conviene un **comodín** (`*.tudominio.com`) para subdominios como `api`, `dashboard`, `traefik` y, si usas staging, `*.staging.tudominio.com` (ajusta a tu convención de nombres).
- **Docker Engine** instalado en el servidor (no hace falta Docker Desktop).
- Red Docker **`traefik-public`** creada una vez (ver más abajo), compartida entre Traefik y este stack.

## Traefik público (una sola vez)

Traefik recibe el tráfico 80/443, obtiene certificados y envía cada host al servicio correcto según las etiquetas del `compose.yml` de la aplicación.

### 1. Directorio en el servidor

```bash
mkdir -p /root/code/traefik-public/
```

### 2. Copiar el manifiesto

Desde tu máquina local (ajusta usuario y host):

```bash
rsync -a compose.traefik.yml root@tudominio.example.com:/root/code/traefik-public/
```

El archivo [compose.traefik.yml](./compose.traefik.yml) define el contenedor Traefik y espera la red externa `traefik-public`.

### 3. Crear la red compartida

En el servidor:

```bash
docker network create traefik-public
```

Así un único Traefik puede exponer varios proyectos que se conecten a la misma red.

### 4. Variables de entorno para Traefik

En el servidor, antes de `docker compose up` del Traefik:

```bash
export USERNAME=admin
export PASSWORD='una-contraseña-segura'
export HASHED_PASSWORD=$(openssl passwd -apr1 "$PASSWORD")
export DOMAIN=tudominio.example.com
export EMAIL=tu-correo@tudominio.example.com
```

Usa un correo real para Let’s Encrypt (no sirve un placeholder tipo `@example.com`).

Comprueba el hash si quieres:

```bash
echo "$HASHED_PASSWORD"
```

### 5. Arrancar Traefik

```bash
cd /root/code/traefik-public/
docker compose -f compose.traefik.yml up -d
```

El dashboard quedará protegido con HTTP Basic y expuesto en `https://traefik.${DOMAIN}` (según las etiquetas del archivo).

## Desplegar la aplicación (Real State)

### Copiar el código

Ejemplo con `rsync` (ignora lo mismo que Git):

```bash
rsync -av --filter=":- .gitignore" ./ root@tudominio.example.com:/root/code/app/
```

### Usar solo `compose.yml` en producción

En producción **no** uses `compose.override.yml` (es para desarrollo local). Indica explícitamente el archivo:

```bash
cd /root/code/app/
docker compose -f compose.yml build
docker compose -f compose.yml up -d
```

Si despliegas varios entornos en el mismo host, usa `--project-name` con un `STACK_NAME` distinto por entorno (como hacen los workflows de GitHub Actions).

### Persistencia de datos (SQLite)

El `compose.yml` actual monta el volumen **`app-sqlite-data`** y fija la base en el contenedor como SQLite en `/app/backend/data/app.db`. Los datos sobreviven a recrear contenedores mientras no borres el volumen.

- Haz **copias de seguridad** del volumen o del archivo si el entorno es importante.
- Si en el futuro migras a PostgreSQL u otro motor, habrá que ampliar el Compose y el flujo de migraciones; esta guía describe el stack tal como está en el repositorio.

## Variables de entorno

### Generar secretos

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

Úsalo para `SECRET_KEY` y contraseñas fuertes. En entornos distintos de `local`, la aplicación **rechaza** valores por defecto tipo `changethis` en secretos críticos (ver `app/core/config.py`).

### Variables que usa `compose.yml` (sustitución en el manifiesto)

Deben existir en el entorno donde ejecutas `docker compose` o en un archivo **`.env`** en el directorio del proyecto (Compose lo lee automáticamente):

| Variable | Descripción |
|----------|-------------|
| `DOMAIN` | Dominio base (sin `https://`). Ej.: `tudominio.example.com`. |
| `STACK_NAME` | Prefijo estable para routers de Traefik y nombre lógico del proyecto; distinto entre staging y producción. Ej.: `real-state-prod`. |
| `DOCKER_IMAGE_BACKEND` / `DOCKER_IMAGE_FRONTEND` | Nombre (y opcionalmente tag vía `TAG`) de las imágenes definidas en Compose. Ej. locales: `backend`, `frontend`. |
| `TAG` | Tag de imagen (por defecto suele usarse `latest` si no se define). |
| `FRONTEND_HOST` | URL pública del SPA, p. ej. `https://dashboard.tudominio.example.com`. Entra en CORS vía settings. |
| `ENVIRONMENT` | `staging` o `production` (no `local` en servidor). |
| `SECRET_KEY` | Firma de tokens JWT. |
| `FIRST_SUPERUSER` / `FIRST_SUPERUSER_PASSWORD` | Usuario inicial administrador. |
| `BACKEND_CORS_ORIGINS` | Orígenes permitidos separados por comas, p. ej. `https://dashboard.tudominio.example.com`. |
| `PROJECT_NAME` | Nombre del proyecto en API y correos (requerido por la app). |

Las claves SMTP y Sentry se pasan a los servicios según tu `.env`; el build del frontend usa `VITE_API_URL=https://api.${DOMAIN}` definido en el `compose.yml`.

Dentro de los contenedores, `DATABASE_URL` para SQLite lo fija el propio Compose (`sqlite:////app/backend/data/app.db`); no hace falta PostgreSQL en este manifiesto.

### Ejemplo de exportación rápida (servidor)

Ajusta valores y dominios:

```bash
export ENVIRONMENT=production
export DOMAIN=tudominio.example.com
export STACK_NAME=real-state-prod
export DOCKER_IMAGE_BACKEND=backend
export DOCKER_IMAGE_FRONTEND=frontend
export FRONTEND_HOST="https://dashboard.tudominio.example.com"
export BACKEND_CORS_ORIGINS="https://dashboard.tudominio.example.com"
export SECRET_KEY="(genera uno seguro)"
export FIRST_SUPERUSER="admin@tudominio.example.com"
export FIRST_SUPERUSER_PASSWORD="(genera uno seguro)"
export PROJECT_NAME="Real State"
# SMTP opcional pero recomendable para recuperación de contraseña, etc.
export SMTP_HOST="..."
export SMTP_USER="..."
export SMTP_PASSWORD="..."
export EMAILS_FROM_EMAIL="noreply@tudominio.example.com"
```

## Despliegue continuo con GitHub Actions

Los workflows [deploy-staging.yml](.github/workflows/deploy-staging.yml) y [deploy-production.yml](.github/workflows/deploy-production.yml) están pensados para **runners self-hosted** con etiquetas `staging` / `production`.

Pasos típicos:

1. Instalar y registrar el runner en el servidor (documentación oficial de GitHub).
2. Dar al usuario del runner permisos para usar Docker (`docker` group).
3. Opcional: instalar el runner como servicio (`svc.sh`).
4. Definir **secrets** en el repositorio.

### Secretos usados por los workflows de despliegue

Los jobs exportan al entorno del runner:

- `DOMAIN_PRODUCTION` / `DOMAIN_STAGING`
- `STACK_NAME_PRODUCTION` / `STACK_NAME_STAGING`
- `SECRET_KEY`
- `FIRST_SUPERUSER`
- `FIRST_SUPERUSER_PASSWORD`
- `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD`
- `EMAILS_FROM_EMAIL`
- `SENTRY_DSN` (opcional; puede estar vacío si no usas Sentry)

El `docker compose` del workflow sigue necesitando que el resto de variables de sustitución (`DOCKER_IMAGE_*`, `FRONTEND_HOST`, `PROJECT_NAME`, `BACKEND_CORS_ORIGINS`, etc.) estén disponibles: suele resolverse con un archivo **`.env`** en el servidor (no commiteado) en el directorio de trabajo del runner, o ampliando el workflow para escribir ese archivo desde más secrets.

### Otros workflows (no despliegue)

En el repo pueden existir secretos adicionales para CI (por ejemplo cobertura o notas de release). Revisa `.github/workflows/` para cada caso.

### Ramas y disparadores

- **Staging**: push a la rama configurada (por defecto `master` en el archivo actual).
- **Producción**: publicación de un **release** en GitHub.

Ajusta ramas y condiciones según tu flujo de trabajo.

## URLs de ejemplo

Sustituye `tudominio.example.com` por tu dominio.

| Recurso | URL |
|---------|-----|
| Dashboard Traefik | `https://traefik.tudominio.example.com` |
| Frontend (SPA) | `https://dashboard.tudominio.example.com` |
| API (base) | `https://api.tudominio.example.com` |
| Swagger | `https://api.tudominio.example.com/docs` |
| ReDoc | `https://api.tudominio.example.com/redoc` |

### Staging (mismo patrón con subdominio de staging)

Si tu DNS y variables usan un dominio tipo `staging.tudominio.example.com`:

| Recurso | URL |
|---------|-----|
| Frontend | `https://dashboard.staging.tudominio.example.com` |
| API | `https://api.staging.tudominio.example.com` |
| Swagger | `https://api.staging.tudominio.example.com/docs` |

La convención exacta depende de cómo definas `DOMAIN` y los registros DNS wildcard.

---

Este proyecto **no** despliega Adminer ni Mailcatcher con el `compose.yml` de aplicación. El frontend se construye con `VITE_API_URL` apuntando al API HTTPS del mismo dominio base.
