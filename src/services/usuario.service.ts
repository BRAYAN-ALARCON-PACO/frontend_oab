import { API_ROUTES } from "@/constants/api";
import type { NombreRol } from "@/constants/roles";
import { sanitizarPayloadEdicion } from "@/lib/payload-sanitize";
import type { UsuarioPublico } from "@/types/auth";
import type {
  PerfilAdministrador,
  PerfilDocente,
  PerfilEstudiante,
  PerfilTutor,
  ResetPasswordResponse,
} from "@/types/usuario";
import { api } from "./api";

export const usuarioService = {
  listar() {
    return api
      .get<UsuarioPublico[]>(API_ROUTES.usuario.list)
      .then((r) => r.data);
  },

  obtener(id: number) {
    return api
      .get<UsuarioPublico>(API_ROUTES.usuario.byId(id))
      .then((r) => r.data);
  },

  resetearPassword(id: number) {
    return api
      .post<ResetPasswordResponse>(API_ROUTES.usuario.resetPassword(id))
      .then((r) => r.data);
  },
};

const patchPorRol = {
  administrador: (id: number, body: Record<string, unknown>) =>
    api
      .patch<PerfilAdministrador>(API_ROUTES.administrador.byId(id), body)
      .then((r) => r.data),
  docente: (id: number, body: Record<string, unknown>) =>
    api
      .patch<PerfilDocente>(API_ROUTES.docente.byId(id), body)
      .then((r) => r.data),
  estudiante: (id: number, body: Record<string, unknown>) =>
    api
      .patch<PerfilEstudiante>(API_ROUTES.estudiante.byId(id), body)
      .then((r) => r.data),
  tutor: (id: number, body: Record<string, unknown>) =>
    api
      .patch<PerfilTutor>(API_ROUTES.tutor.byId(id), body)
      .then((r) => r.data),
} as const;

export function idSubtipoParaPatch(
  usuario: UsuarioPublico,
  tipo: NombreRol,
): number {
  switch (tipo) {
    case "administrador":
      return usuario.administrador?.idUsuarioAdministrador ?? usuario.idUsuario;
    case "docente":
      return usuario.docente?.idUsuarioDocente ?? usuario.idUsuario;
    case "estudiante":
      return usuario.estudiante?.idUsuarioEstudiante ?? usuario.idUsuario;
    case "tutor":
      return usuario.tutor?.idUsuarioTutor ?? usuario.idUsuario;
    default:
      return usuario.idUsuario;
  }
}

export function actualizarUsuarioPorRol(
  usuario: UsuarioPublico,
  tipo: NombreRol,
  values: Record<string, unknown>,
) {
  const body = sanitizarPayloadEdicion(values, tipo);
  const id = idSubtipoParaPatch(usuario, tipo);
  return patchPorRol[tipo](id, body);
}

export const perfilService = {
  listarAdministradores() {
    return api
      .get<PerfilAdministrador[]>(API_ROUTES.administrador.list)
      .then((r) => r.data);
  },
  listarDocentes() {
    return api
      .get<PerfilDocente[]>(API_ROUTES.docente.list)
      .then((r) => r.data);
  },
  listarEstudiantes() {
    return api
      .get<PerfilEstudiante[]>(API_ROUTES.estudiante.list)
      .then((r) => r.data);
  },
  listarTutores() {
    return api.get<PerfilTutor[]>(API_ROUTES.tutor.list).then((r) => r.data);
  },
};