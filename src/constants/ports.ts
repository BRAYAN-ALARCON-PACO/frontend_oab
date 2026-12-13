/**
 * Convención local de desarrollo (evitar choque de puertos):
 * - NestJS (`backend_oab`): PORT=3000 → API en /api/v1
 * - Next.js (`frontend_oab`): npm run dev → :3001
 */
export const BACKEND_DEV_PORT = 3000;
export const FRONTEND_DEV_PORT = 3001;

export const BACKEND_DEV_ORIGIN = `http://localhost:${BACKEND_DEV_PORT}`;
export const FRONTEND_DEV_ORIGIN = `http://localhost:${FRONTEND_DEV_PORT}`;

export const BACKEND_DEV_API_URL = `${BACKEND_DEV_ORIGIN}/api/v1`;