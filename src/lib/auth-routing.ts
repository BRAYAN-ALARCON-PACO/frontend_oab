import {
  ROLES,
  normalizarNombreRol,
  type NombreRol,
} from "@/constants/roles";
import type { UsuarioPublico } from "@/types/auth";

export const RUTAS_AUTH = {
  login: "/login",
  cambiarPassword: "/cambiar-password",
} as const;

const DASHBOARD_POR_ROL: Record<NombreRol, string> = {
  [ROLES.ADMINISTRADOR]: "/admin/dashboard",
  [ROLES.DOCENTE]: "/docente/dashboard",
  [ROLES.ESTUDIANTE]: "/estudiante/dashboard",
  [ROLES.TUTOR]: "/tutor",
  [ROLES.PSICOLOGO]: "/psicologo",
};

export function dashboardPathForRol(rol: NombreRol | string | null | undefined) {
  const normalizado = normalizarNombreRol(
    typeof rol === "string" ? rol : (rol ?? ""),
  );
  if (!normalizado) return RUTAS_AUTH.login;
  return DASHBOARD_POR_ROL[normalizado];
}

export function dashboardPathForUsuario(usuario: UsuarioPublico | null) {
  if (!usuario) return RUTAS_AUTH.login;
  if (usuario.cambioPswd) return RUTAS_AUTH.cambiarPassword;
  return dashboardPathForRol(usuario.rol?.nombre ?? null);
}

export function perfilPathForUsuario(usuario: UsuarioPublico | null) {
  const rol = normalizarNombreRol(usuario?.rol?.nombre ?? null);
  if (rol === ROLES.ADMINISTRADOR) return "/admin/perfil";
  if (rol === ROLES.DOCENTE) return "/docente/perfil";
  if (rol === ROLES.ESTUDIANTE) return "/estudiante/perfil";
  if (rol === ROLES.TUTOR) return "/tutor/perfil";
  if (rol === ROLES.PSICOLOGO) return "/psicologo/perfil";
  return RUTAS_AUTH.login;
}