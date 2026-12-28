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
  return destinoTrasLogin(usuario, null);
}

const PREFIJO_POR_ROL: Record<NombreRol, string> = {
  [ROLES.ADMINISTRADOR]: "/admin",
  [ROLES.DOCENTE]: "/docente",
  [ROLES.ESTUDIANTE]: "/estudiante",
  [ROLES.TUTOR]: "/tutor",
  [ROLES.PSICOLOGO]: "/psicologo",
};

function rutaPerteneceAlRol(pathname: string, rol: NombreRol): boolean {
  const base = PREFIJO_POR_ROL[rol];
  return pathname === base || pathname.startsWith(`${base}/`);
}

function esNextInternoSeguro(next: string): string | null {
  const raw = next.trim();
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  if (raw.includes("\\")) return null;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw)) return null;

  try {
    const parsed = new URL(raw, "http://localhost");
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (parsed.hostname !== "localhost") return null;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return null;
  }
}

/** Tras login exitoso: cambio de contraseña, `next` válido del rol, o panel por defecto. */
export function destinoTrasLogin(
  usuario: UsuarioPublico,
  next?: string | null,
): string {
  if (usuario.cambioPswd) return RUTAS_AUTH.cambiarPassword;

  const rol = normalizarNombreRol(usuario.rol?.nombre ?? null);
  if (!rol) return RUTAS_AUTH.login;

  const panel = dashboardPathForRol(rol);
  if (!next?.trim()) return panel;

  const ruta = esNextInternoSeguro(next);
  if (!ruta) return panel;

  const pathname = ruta.split("?")[0]?.split("#")[0] ?? ruta;
  if (!rutaPerteneceAlRol(pathname, rol)) return panel;

  return ruta;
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