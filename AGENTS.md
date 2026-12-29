# Frontend OAB — guía para agentes

Portal web del sistema de seguimiento académico de la **Unidad Educativa Oscar Alfaro "B"** (El Alto, Bolivia). Este repositorio es **`frontend_oab`** (Next.js). La API vive en el repo hermano **`../backend_oab`**; su guía está en `backend_oab/AGENTS.md`.

**Regla de oro:** no romper pantallas que ya funcionan, no añadir **Axios** ni **TanStack Query**, y mantener el cliente HTTP basado en **`fetch`** (`src/services/http-client.ts`). Los contratos con la API deben seguir alineados con `src/constants/api.ts`.

---

## 1. Stack y dependencias

| Capa | Tecnología | Uso en el proyecto |
|------|------------|-------------------|
| Framework | **Next.js 16.5** (App Router) | Rutas, SSR/RSC, Route Handlers |
| UI | **React 19** | Componentes servidor y cliente |
| Lenguaje | **TypeScript 5** | `npm run typecheck` |
| Estilos | **Tailwind CSS v4** | `src/styles/globals.css`, Turbopack en dev |
| Componentes | **radix-ui**, **CVA**, **clsx**, **tailwind-merge** | `src/components/ui/` |
| Iconos / motion | **lucide-react**, **motion** | Landing y microinteracciones |
| Formularios | **react-hook-form** + **@hookform/resolvers** | Paneles admin y auth |
| Validación | **Zod 4** | `src/schemas/` |
| Estado global | **Zustand 5** | Auth, contexto tutor; `persist` con criterio |
| Feedback | **react-hot-toast** | Errores de sesión y API |
| Tema | **next-themes** | Claro/oscuro |
| Fechas | **date-fns** | Utilidades en `src/lib/dates.ts` |

Config Next relevante: `cacheComponents`, `partialPrefetching`, `experimental.agentFeedback` — ver `next.config.ts`.

---

## 2. Entorno de desarrollo

### Puertos y URLs (local)

| Servicio | Puerto | URL |
|----------|--------|-----|
| Esta app | **3001** | `http://localhost:3001` |
| API NestJS | **3000** | `http://localhost:3000/api/v1` |

Constantes compartidas: **`src/constants/ports.ts`**.

Plantilla: **`.env.example`**. Copia a **`.env.local`**.

**Navegador (`NEXT_PUBLIC_API_URL`):** en local suele bastar **`/api/v1`** (mismo origen; `next.config.ts` reescribe hacia Nest en `:3000`). Alternativa: URL absoluta `http://localhost:3000/api/v1` sin pasar por el rewrite.

**Servidor Next (`API_INTERNAL_URL` / `BACKEND_INTERNAL_URL`):** aceptan indistintamente origen o URL con path (`http://localhost:3000`, `http://localhost:3000/`, `http://localhost:3000/api/v1`, `http://localhost:3000/api/v1/`). La normalización vive en `src/lib/normalizar-origen-backend.ts` (rewrite + `getApiBaseUrlServer` → siempre `ORIGEN + /api/v1`).

```env
NEXT_PUBLIC_APP_URL=http://localhost:3001
# NEXT_PUBLIC_API_URL=/api/v1
# API_INTERNAL_URL=http://localhost:3000
```

Tipos: `src/types/env.d.ts` (`NEXT_PUBLIC_*`, `API_INTERNAL_URL`, `BACKEND_INTERNAL_URL`).

### Comandos

```bash
npm run dev          # Next en :3001 (Turbopack)
npm run build
npm run start        # producción local :3001
npm run lint
npm run typecheck
```

Levantar el backend por separado en `../backend_oab` con `npm run start:dev`.

### Git

Repositorio **independiente** del backend. En Windows, si `git` no está en PATH: `"C:\Program Files\Git\bin\git.exe"`.

---

## 3. Arquitectura de la aplicación

### Vista general

```
Navegador
   │
   ▼
Next.js (:3001) ── middleware (rutas privadas)
   │
   ├─► Route Handlers /api/auth/*  (BFF sesión, cookies httpOnly)
   │         │
   │         └─► NestJS /api/v1 (backend :3000)
   │
   └─► fetch API (Bearer + credentials) ──► NestJS /api/v1
```

### Autenticación y sesión

| Pieza | Ruta / archivo | Rol |
|-------|----------------|-----|
| BFF login / refresh / logout / me | `src/app/api/auth/*` | Proxy al backend; fija cookies en dominio de la app |
| Lógica cookies BFF | `src/lib/auth-bff.ts`, `src/lib/auth-cookies.ts` | httpOnly, `SameSite=Lax`, `Secure` en producción |
| Cliente auth (UI) | `src/services/auth.service.ts` | Llama al **BFF**, no directamente al Nest para login/refresh |
| Estado sesión | `src/stores/auth.store.ts` | **Persiste solo `usuario`**; `accessToken` **en memoria** |
| Hidratación | `src/components/auth/AuthHydration.tsx` | Tras reload, `syncSession()` (me → refresh) con deduplicación |
| API autenticada | `src/services/http-client.ts` | `Authorization: Bearer` + `credentials: 'include'`; 401 → refresh BFF |
| Rutas API backend | `src/constants/api.ts` | `API_BASE_URL`, `API_ROUTES`, `BFF_AUTH_ROUTES` |
| Middleware | `src/middleware.ts` | Protege `/admin`, `/docente`, `/estudiante`, `/tutor`, `/psicologo`, `/cambiar-password` |
| SSR con token | `src/lib/auth-server.ts` | Lee `accessToken` de cookies en Server Components / layouts |
| Enrutado por rol | `src/lib/auth-routing.ts` | Dashboard y cambio de contraseña obligatorio |

**Prohibido:** guardar `accessToken` o `refreshToken` en `localStorage` o en cookies legibles desde JavaScript.

Detalle del lado servidor (JWT, rotación refresh, guards): **`backend_oab/AGENTS.md`**.

### Cliente HTTP

- Punto de entrada: **`src/services/api.ts`** → reexporta **`http-client.ts`**.
- Sin Axios. Errores normalizados: **`src/lib/api-error.ts`** (`ApiClientError`, `mensajeDesdeApi`).
- Llamadas públicas sin sesión: **`src/lib/api-fetch.ts`** cuando aplique (p. ej. landing).

### Roles y protección de UI

- Constantes: **`src/constants/roles.ts`** (`ROLES`, `NombreRol`).
- **`src/components/RoleGuard.tsx`**: espera hidratación del store y comprueba rol.
- Layouts por rol en `src/app/admin/`, `docente/`, `estudiante/`, `tutor/`, `psicologo/` con shell común **`DashboardShell`**.

---

## 4. Estructura del código (`src/`)

### App Router (`src/app/`)

| Ruta | Propósito |
|------|-----------|
| `/` | Landing institucional (features/landing) |
| `/login` | Inicio de sesión (`src/app/(login)/login/`) |
| `/cambiar-password` | Cambio de contraseña (`src/app/(login)/cambiar-password/`) |
| `/admin/*` | Administración (usuarios, roles, supervisión) |
| `/docente/*` | Dashboard docente |
| `/estudiante/*` | Dashboard estudiante |
| `/tutor/*` | Panel tutor y selector de estudiante |
| `/tutor/[idEstudiante]/*` | Acciones sobre un estudiante supervisado |
| `/psicologo/*` | Panel psicólogo |
| `/api/auth/*` | BFF de sesión (no confundir con la API Nest) |

Las **páginas** deben ser delgadas: componen features y poco más.

### Features (`src/features/`)

Organización **por dominio de negocio** (no por tipo técnico):

| Carpeta | Contenido |
|---------|-----------|
| `auth/` | Login, cambio de contraseña |
| `admin/` | Usuarios, roles, supervisión |
| `tutor/` | Estudiantes supervisados, scope, paneles por sección |
| `dashboard/` | Resúmenes por rol |
| `landing/` | Página pública, avisos, calendario |
| `aviso/` | Servicios/types de anuncios y comunicados |
| `perfil/` | Perfil de usuario |
| `estructura/`, `calificacion/`, `comunicacion/`, … | Índices y piezas según avance del producto |

Cada feature puede incluir: `components/`, `hooks/`, `services/`, `actions.ts` (server actions cuando corresponda).

### Capas compartidas

| Carpeta | Uso |
|---------|-----|
| `components/` | Layout, auth, UI reutilizable |
| `services/` | Clientes API transversales (auth, usuario, tutor, supervisa) |
| `stores/` | Zustand (`auth.store`, `tutor.store`) |
| `schemas/` | Zod (formularios y parseo de respuestas, p. ej. tutor) |
| `types/` | Tipos TypeScript compartidos |
| `constants/` | API, auth, roles, puertos |
| `config/site.ts` | SEO, textos institucionales, metadatos |
| `hooks/` | Hooks genéricos |
| `lib/` | Utilidades (auth, errores, fechas, sanitize) |
| `styles/` | CSS global Tailwind v4 |

### Panel tutor (convención)

1. **`/tutor/[idEstudiante]/layout.tsx` (servidor):** valida supervisión con `fetchEstudianteSupervisadoServidor` y redirige si 401/403/404.
2. **`TutorEstudianteScope` (cliente):** fija `estudianteActivo` en `tutor.store`.
3. Servicios: **`tutor.service.ts`**, **`supervisa.service.ts`**; esquemas en **`schemas/tutor.schema.ts`**.
4. API backend: `GET /supervisa/mis-estudiantes`, `GET /supervisa/estudiantes/:id`.

---

## 5. Convenciones de implementación

- **`"use client"`** solo si hay estado React, efectos, hooks de navegación o eventos.
- Formularios: **RHF + Zod**; mensajes de error al usuario con **`mensajeDesdeApi`**.
- Rutas nuevas del backend: añadir primero en **`API_ROUTES`**, luego servicio en `features/` o `services/`.
- **PPR / `cacheComponents`:** evitar `new Date()` u otras fuentes no deterministas en el render inicial del cliente; usar patrones como `CopyrightYear` + `useSyncExternalStore` o datos del servidor. En rutas 100 % cliente (auth, `useRouter`, fetch en `useEffect`), exportar `export const instant = false` en `page.tsx` (o layout) para que Next no intente validar navegación instantánea en ese segmento.
- **Idioma:** UI y copy en español; nombres de dominio escolar (paralelo, RUDE, trimestre) consistentes con el backend.
- Modales y diálogos: componentes en `components/ui/` (p. ej. Radix Dialog).

### Evitar sin acuerdo

- Axios, TanStack Query, Redux.
- Llamar `POST /auth/login` del Nest directamente desde el browser (usar BFF).
- Duplicar lógica de roles distinta a `constants/roles.ts`.
- Fetch de datos sensibles en Server Components sin pasar por cookies/`auth-server`.

---

## 6. Verificación antes de entregar

```bash
npm run typecheck
npm run lint
npm run build
```

Si cambias auth, middleware o layouts servidor del tutor, probar manualmente: login → dashboard por rol → panel tutor con SSR → logout.

---

## 7. Mapa rápido

| Tarea | Dónde |
|-------|--------|
| Nueva página dashboard | `src/app/<rol>/.../page.tsx` + feature |
| Nueva llamada API | `constants/api.ts` + servicio |
| Ajustar sesión | `app/api/auth/*`, `auth.store.ts`, `http-client.ts` |
| Proteger ruta | `middleware.ts` matcher + `RoleGuard` |
| Textos / SEO landing | `config/site.ts` |
| Contrato con backend | Coordinar con `backend_oab/AGENTS.md` |

---

## 8. Relación con el backend

| Frontend | Backend (`/api/v1`) |
|----------|---------------------|
| BFF `/api/auth/login` | `POST /auth/login` |
| BFF `/api/auth/refresh` | `POST /auth/refresh` |
| BFF `/api/auth/me` | `GET /auth/me` |
| `api.get/post/...` | Resto de recursos según `API_ROUTES` |

Documentación de la API: **`../backend_oab/AGENTS.md`**. Migraciones y seed: **`backend_oab/src/database/MIGRATIONS.md`**.

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->