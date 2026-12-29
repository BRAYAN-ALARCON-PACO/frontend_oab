import { ROLES, normalizarNombreRol } from "@/constants/roles";
import { coincideTokensEnHaystack } from "@/lib/texto-busqueda";
import {
  ETIQUETAS_CARGO,
  cargoDe,
} from "@/features/admin/lib/cargos";
import type { UsuarioPublico } from "@/types/auth";

export type EtiquetaRolUsuario = {
  etiqueta: string;
  detalle?: string;
};

export function etiquetaRolUsuario(
  usuario: UsuarioPublico | null,
): EtiquetaRolUsuario {
  if (!usuario) return { etiqueta: "Usuario" };

  const rol = normalizarNombreRol(usuario.rol?.nombre ?? null);

  switch (rol) {
    case ROLES.ADMINISTRADOR: {
      const cargo = cargoDe(usuario);
      return {
        etiqueta: cargo ? ETIQUETAS_CARGO[cargo] : "Administrador",
      };
    }
    case ROLES.DOCENTE: {
      const especialidad = usuario.docente?.especialidad?.trim();
      return {
        etiqueta: "Docente",
        ...(especialidad ? { detalle: especialidad } : {}),
      };
    }
    case ROLES.ESTUDIANTE:
      return { etiqueta: "Estudiante" };
    case ROLES.TUTOR:
      return { etiqueta: "Tutor" };
    case ROLES.PSICOLOGO:
      return { etiqueta: "Psicólogo orientador" };
    default:
      return { etiqueta: "Usuario" };
  }
}

export function nombreCompleto(usuario: Pick<
  UsuarioPublico,
  "nombre" | "paterno" | "materno"
>) {
  return [usuario.nombre, usuario.paterno, usuario.materno]
    .filter(Boolean)
    .join(" ");
}

export function coincideBusquedaUsuario(
  usuario: UsuarioPublico,
  termino: string,
): boolean {
  if (!termino.trim()) return true;
  const rude = usuario.estudiante?.rude ?? "";
  const haystack = [
    nombreCompleto(usuario),
    usuario.username,
    usuario.ci,
    rude,
  ].join(" ");
  return coincideTokensEnHaystack(haystack, termino);
}