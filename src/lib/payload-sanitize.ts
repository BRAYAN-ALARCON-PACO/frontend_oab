import type { NombreRol } from "@/constants/roles";

const CAMPOS_BASE_CREAR = [
  "nombre",
  "paterno",
  "materno",
  "username",
  "ci",
  "tipo",
] as const;

const CAMPOS_BASE_EDITAR = [
  "nombre",
  "paterno",
  "materno",
  "username",
  "ci",
] as const;

const CAMPOS_POR_TIPO: Record<NombreRol, readonly string[]> = {
  administrador: ["cargo", "descripcion"],
  docente: ["titulo", "especialidad"],
  estudiante: ["fecNaci", "direccion", "rude"],
  tutor: ["telefono", "direccion", "contactoAdicional"],
  psicologo: ["especialidad"],
};

function pickAllowed(
  source: Record<string, unknown>,
  allowed: readonly string[],
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of allowed) {
    if (source[key] !== undefined) {
      out[key] = source[key];
    }
  }
  return out;
}

function normalizarOpcionales(payload: Record<string, unknown>) {
  if (payload.materno === "") payload.materno = null;
  if (payload.descripcion === "") payload.descripcion = null;
  if (payload.contactoAdicional === "") payload.contactoAdicional = null;
  return payload;
}

export function sanitizarPayloadRegistro(
  values: Record<string, unknown>,
  tipo: NombreRol,
): Record<string, unknown> {
  const allowed = [...CAMPOS_BASE_CREAR, ...CAMPOS_POR_TIPO[tipo]];
  return normalizarOpcionales(pickAllowed(values, allowed));
}

export function sanitizarPayloadEdicion(
  values: Record<string, unknown>,
  tipo: NombreRol,
): Record<string, unknown> {
  const allowed = [...CAMPOS_BASE_EDITAR, ...CAMPOS_POR_TIPO[tipo]];
  return normalizarOpcionales(pickAllowed(values, allowed));
}