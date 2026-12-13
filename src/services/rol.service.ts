import { API_ROUTES } from "@/constants/api";
import type { Rol } from "@/types/auth";
import { api } from "./api";

export type CrearRolPayload = {
  nombre: string;
  activo?: boolean;
  descripcion?: string | null;
};

export type ActualizarRolPayload = {
  nombre?: string;
  activo?: boolean;
  descripcion?: string | null;
};

function limpiarRolPayload<T extends CrearRolPayload | ActualizarRolPayload>(
  payload: T,
): T {
  const out = { ...payload } as T & { descripcion?: string | null };
  if (out.descripcion === "") out.descripcion = null;
  return out;
}

export const rolService = {
  listar() {
    return api.get<Rol[]>(API_ROUTES.rol.list).then((r) => r.data);
  },

  obtener(id: number) {
    return api.get<Rol>(API_ROUTES.rol.byId(id)).then((r) => r.data);
  },

  crear(payload: CrearRolPayload) {
    return api
      .post<Rol>(API_ROUTES.rol.list, limpiarRolPayload(payload))
      .then((r) => r.data);
  },

  actualizar(id: number, payload: ActualizarRolPayload) {
    return api
      .patch<Rol>(API_ROUTES.rol.byId(id), limpiarRolPayload(payload))
      .then((r) => r.data);
  },
};