import { BACKEND_DEV_API_URL } from "@/constants/ports";

export function getApiBaseUrlClient(): string {
  return process.env.NEXT_PUBLIC_API_URL ?? BACKEND_DEV_API_URL;
}

/** URL del Nest desde el proceso Node de Next (SSR, BFF). */
export function getApiBaseUrlServer(): string {
  const raw =
    process.env.API_INTERNAL_URL ??
    process.env.BACKEND_INTERNAL_URL ??
    "http://localhost:3000/api/v1";
  return raw.replace(/\/$/, "");
}