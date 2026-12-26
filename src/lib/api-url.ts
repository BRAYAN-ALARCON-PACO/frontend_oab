import { BACKEND_DEV_API_URL } from "@/constants/ports";
import { normalizarOrigenBackend } from "@/lib/normalizar-origen-backend";

export function getApiBaseUrlClient(): string {
  return process.env.NEXT_PUBLIC_API_URL ?? BACKEND_DEV_API_URL;
}

/** URL del Nest desde el proceso Node de Next (SSR, BFF). Siempre `ORIGEN + /api/v1`. */
export function getApiBaseUrlServer(): string {
  const raw =
    process.env.API_INTERNAL_URL ?? process.env.BACKEND_INTERNAL_URL;
  return `${normalizarOrigenBackend(raw)}/api/v1`;
}