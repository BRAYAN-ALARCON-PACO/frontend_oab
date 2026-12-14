import { API_ROUTES, BFF_AUTH_ROUTES } from "@/constants/api";
import type { NombreRol } from "@/constants/roles";
import { sanitizarPayloadRegistro } from "@/lib/payload-sanitize";
import {
  ApiClientError,
  parsearCuerpoError,
  parsearCuerpoJson,
} from "@/lib/api-error";
import type {
  AuthResponse,
  CambiarPasswordPayload,
  CredencialesLogin,
  MensajeApi,
  UsuarioPublico,
} from "@/types";
import { api } from "./api";

async function bffPost<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : "{}",
  });
  if (response.ok) {
    return (await parsearCuerpoJson<T>(response)) as T;
  }
  throw new ApiClientError(response.status, await parsearCuerpoError(response));
}

async function bffGet<T>(path: string): Promise<T> {
  const response = await fetch(path, {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "include",
    cache: "no-store",
  });
  if (response.ok) {
    return (await parsearCuerpoJson<T>(response)) as T;
  }
  throw new ApiClientError(response.status, await parsearCuerpoError(response));
}

export const authService = {
  login(payload: CredencialesLogin) {
    return bffPost<AuthResponse>(BFF_AUTH_ROUTES.login, {
      username: payload.username.trim(),
      password: payload.password,
    });
  },

  refresh() {
    return bffPost<AuthResponse>(BFF_AUTH_ROUTES.refresh, {});
  },

  logout() {
    return bffPost<MensajeApi>(BFF_AUTH_ROUTES.logout, {});
  },

  me() {
    return bffGet<UsuarioPublico>(BFF_AUTH_ROUTES.me);
  },

  cambiarPassword(payload: CambiarPasswordPayload) {
    return api
      .post<MensajeApi>(API_ROUTES.auth.changePassword, payload)
      .then((res) => res.data);
  },

  register(tipo: NombreRol, values: Record<string, unknown>) {
    const body = sanitizarPayloadRegistro({ ...values, tipo }, tipo);
    return api
      .post<UsuarioPublico>(API_ROUTES.auth.register, body)
      .then((res) => res.data);
  },
};