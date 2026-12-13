import type { UsuarioPublico } from "@/types/auth";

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
  const q = termino.trim().toLowerCase();
  if (!q) return true;
  const rude = usuario.estudiante?.rude?.toLowerCase() ?? "";
  const haystack = [
    nombreCompleto(usuario),
    usuario.username,
    usuario.ci,
    rude,
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}