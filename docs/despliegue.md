# Despliegue frontend OAB

## Variables de entorno

| Variable | Dónde | Descripción |
|----------|--------|-------------|
| `NEXT_PUBLIC_API_URL` | Build + runtime browser | Base pública de la API (`/api/v1` mismo origen o URL absoluta). |
| `NEXT_PUBLIC_APP_URL` | Build | URL pública del portal (cookies, redirecciones). |
| `API_INTERNAL_URL` | Solo servidor Next | Origen del Nest o URL con `/api/v1` (equivalentes: `http://host:3000`, `http://host:3000/`, `http://host:3000/api/v1`, `http://host:3000/api/v1/`). Next normaliza a origen y usa `ORIGEN + /api/v1` en rewrite y BFF. |
| `BACKEND_INTERNAL_URL` | Solo servidor | Alias de `API_INTERNAL_URL` (misma regla de normalización). |
| `COOKIE_SECURE` | Servidor BFF | `true`/`false` para cookies httpOnly de sesión (por defecto `production`). |
| `COOKIE_DOMAIN` | Servidor BFF | Dominio compartido opcional. |
| `JWT_ACCESS_EXPIRES_IN` | Servidor BFF | Ej. `15m` (maxAge cookie access). |
| `JWT_REFRESH_EXPIRES_IN` | Servidor BFF | Ej. `7d` (maxAge cookie refresh). |

## Docker

Build con argumentos para URLs del navegador:

```bash
docker build \
  --build-arg NEXT_PUBLIC_API_URL=/api/v1 \
  --build-arg NEXT_PUBLIC_APP_URL=https://portal.ejemplo.bo \
  -t frontend-oab .
```

Runtime:

```env
API_INTERNAL_URL=http://api:3000/api/v1
COOKIE_SECURE=true
```

El `Dockerfile` usa `output: "standalone"` y arranca `node server.js` en el puerto `3001`.

## Sesión (BFF)

- Login/refresh/logout/me: Route Handlers en `/api/auth/*` (prioridad sobre rewrites).
- Datos de negocio: rewrite `/api/v1/:path*` → Nest.