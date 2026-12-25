/**
 * Convención local de desarrollo (evitar choque de puertos):
 * - NestJS (`backend_oab`): PORT=3000 → API en /api (proxy desde Next en :3001)
 * - Next.js (`frontend_oab`): npm run dev → :3001
 */
export const BACKEND_DEV_PORT = 3000;
export const FRONTEND_DEV_PORT = 3001;

export const BACKEND_DEV_ORIGIN = `http://localhost:${BACKEND_DEV_PORT}`;
export const FRONTEND_DEV_ORIGIN = `http://localhost:${FRONTEND_DEV_PORT}`;

/** Mismo origen que el frontend; Next reescribe `/api/v1` hacia el backend. */
export const BACKEND_DEV_API_URL = "/api/v1";