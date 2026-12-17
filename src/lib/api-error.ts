import { z } from "zod";

import type { ErrorApi } from "@/types/api";

export class ApiClientError extends Error {
  readonly status: number;
  readonly data?: ErrorApi;

  constructor(status: number, data?: ErrorApi, message?: string) {
    super(message ?? mensajeDesdeDatos(data) ?? `Error HTTP ${status}`);
    this.name = "ApiClientError";
    this.status = status;
    this.data = data;
  }
}

function mensajeDesdeDatos(data?: ErrorApi): string | undefined {
  if (!data) return undefined;
  if (Array.isArray(data.message)) return data.message.join(". ");
  if (typeof data.message === "string") return data.message;
  return undefined;
}

export function mensajeDesdeApi(error: unknown): string {
  if (error instanceof ApiClientError) {
    return error.message;
  }
  if (error instanceof z.ZodError) {
    return "No se pudo interpretar la respuesta del servidor. Recarga la página o intenta más tarde.";
  }
  if (error instanceof Error) {
    const msg = error.message.trim();
    if (msg.startsWith("[") && msg.includes("invalid_value")) {
      return "No se pudo interpretar la respuesta del servidor. Recarga la página o intenta más tarde.";
    }
    return error.message;
  }
  return "Error de conexión";
}

/** @deprecated Use mensajeDesdeApi */
export const mensajeDesdeAxios = mensajeDesdeApi;

export function codigoHttp(error: unknown): number | undefined {
  if (error instanceof ApiClientError) {
    return error.status;
  }
  return undefined;
}

export async function parsearCuerpoError(
  response: Response,
): Promise<ErrorApi | undefined> {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return undefined;
  }
  try {
    return (await response.json()) as ErrorApi;
  } catch {
    return undefined;
  }
}

export async function parsearCuerpoJson<T>(response: Response): Promise<T | undefined> {
  if (response.status === 204 || response.status === 205) {
    return undefined;
  }
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text) as T;
  } catch {
    return undefined;
  }
}