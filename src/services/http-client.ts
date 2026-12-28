import toast from "react-hot-toast";

import { BFF_AUTH_ROUTES } from "@/constants/api";
import { getApiBaseUrlClient } from "@/lib/api-url";
import { unirBaseApiPath } from "@/lib/normalizar-origen-backend";
import { MENSAJE_CAMBIO_PASSWORD_OBLIGATORIO } from "@/constants/auth";
import { RUTAS_AUTH } from "@/lib/auth-routing";
import {
  ApiClientError,
  parsearCuerpoError,
  parsearCuerpoJson,
} from "@/lib/api-error";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import type { AuthResponse } from "@/types";

type MetodoHttp = "GET" | "POST" | "PATCH" | "DELETE";

type PeticionConfig = {
  path: string;
  method: MetodoHttp;
  body?: unknown;
  formData?: FormData;
  _retry?: boolean;
  signal?: AbortSignal;
};

let refreshEnCurso = false;
let colaFallida: Array<{
  resolve: () => void;
  reject: (error: unknown) => void;
}> = [];

function procesarCola(error: unknown) {
  colaFallida.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });
  colaFallida = [];
}

function esRutaSinRefresh(path: string) {
  return (
    path.includes(BFF_AUTH_ROUTES.login) ||
    path.includes(BFF_AUTH_ROUTES.refresh)
  );
}

function headersJson(json = true): HeadersInit {
  const token = useAuthStore.getState().accessToken;
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (json) {
    headers["Content-Type"] = "application/json";
  }
  return headers;
}

async function peticionSinInterceptores<T>(
  config: PeticionConfig,
): Promise<{ data: T }> {
  const url = unirBaseApiPath(getApiBaseUrlClient(), config.path);
  const response = await fetch(url, {
    method: config.method,
    headers: headersJson(!config.formData),
    credentials: "include",
    signal: config.signal,
    body:
      config.formData ??
      (config.body !== undefined ? JSON.stringify(config.body) : undefined),
  });

  if (response.ok) {
    const data = (await parsearCuerpoJson<T>(response)) as T;
    return { data };
  }

  const errorBody = await parsearCuerpoError(response);
  throw new ApiClientError(response.status, errorBody);
}

async function peticion<T>(config: PeticionConfig): Promise<{ data: T }> {
  try {
    return await peticionSinInterceptores<T>(config);
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    if (!(error instanceof ApiClientError)) {
      throw error;
    }

    if (error.status === 429) {
      toast.error(
        error.message || "Demasiadas solicitudes. Intente más tarde.",
      );
      throw error;
    }

    if (error.status === 403) {
      const message =
        typeof error.data?.message === "string" ? error.data.message : "";
      if (message === MENSAJE_CAMBIO_PASSWORD_OBLIGATORIO) {
        const { usuario, setUsuario } = useAuthStore.getState();
        if (usuario) {
          setUsuario({ ...usuario, cambioPswd: true });
        }
        if (
          typeof window !== "undefined" &&
          !window.location.pathname.startsWith(RUTAS_AUTH.cambiarPassword)
        ) {
          window.location.assign(RUTAS_AUTH.cambiarPassword);
        }
      }
      throw error;
    }

    const debeRefrescar =
      error.status === 401 &&
      !config._retry &&
      !esRutaSinRefresh(config.path);

    if (!debeRefrescar) {
      throw error;
    }

    return reintentarTrasRefresh<T>(config);
  }
}

async function reintentarTrasRefresh<T>(
  config: PeticionConfig,
): Promise<{ data: T }> {
  const { clearSession, setSession } = useAuthStore.getState();

  const cerrarSesion = () => {
    clearSession();
    if (typeof window !== "undefined") {
      toast.error("Su sesión expiró", { id: "session-expired" });
      window.location.assign(RUTAS_AUTH.login);
    }
  };

  if (refreshEnCurso) {
    return new Promise<{ data: T }>((resolve, reject) => {
      colaFallida.push({
        resolve: () => {
          void peticion<T>({ ...config, _retry: true })
            .then(resolve)
            .catch(reject);
        },
        reject,
      });
    });
  }

  refreshEnCurso = true;
  try {
    const data = await authService.refresh();
    setSession(data as AuthResponse);
    procesarCola(null);
    return peticion<T>({ ...config, _retry: true });
  } catch (refreshError) {
    procesarCola(refreshError);
    cerrarSesion();
    throw refreshError;
  } finally {
    refreshEnCurso = false;
  }
}

export const api = {
  get<T>(path: string, init?: { signal?: AbortSignal }) {
    return peticion<T>({ method: "GET", path, signal: init?.signal });
  },
  post<T>(path: string, body?: unknown) {
    return peticion<T>({ method: "POST", path, body });
  },
  patch<T>(path: string, body?: unknown) {
    return peticion<T>({ method: "PATCH", path, body });
  },
  delete<T>(path: string) {
    return peticion<T>({ method: "DELETE", path });
  },
  postFormData<T>(path: string, formData: FormData) {
    return peticion<T>({ method: "POST", path, formData });
  },
};