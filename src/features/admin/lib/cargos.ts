import type { UsuarioPublico } from "@/types/auth";

export const CARGOS = {
  DIRECCION: "DIRECCION",
  SECRETARIA: "SECRETARIA",
} as const;

export type Cargo = (typeof CARGOS)[keyof typeof CARGOS];

export const ETIQUETAS_CARGO: Record<Cargo, string> = {
  DIRECCION: "Dirección",
  SECRETARIA: "Secretaría",
};

export function cargoDe(usuario: UsuarioPublico | null | undefined): Cargo | null {
  const raw = usuario?.administrador?.cargo;
  if (!raw) return null;
  if (raw === CARGOS.DIRECCION || raw === CARGOS.SECRETARIA) {
    return raw;
  }
  return null;
}

export function puedeVer(
  cargos: Cargo[] | undefined,
  usuario: UsuarioPublico | null | undefined,
): boolean {
  if (!cargos) return true;
  const c = cargoDe(usuario);
  return !!c && cargos.includes(c);
}