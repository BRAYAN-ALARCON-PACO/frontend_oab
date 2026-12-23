/** Umbrales alineados a planilla escolar (nota sobre ~100). */
export const UMBRAL_APROBACION = 51;

export function cualitativoDesdeNota(nota: number | null | undefined): string | null {
  if (nota == null || Number.isNaN(nota)) return null;
  if (nota < UMBRAL_APROBACION) return "ED";
  if (nota <= 70) return "DA";
  if (nota <= 85) return "DO";
  return "DP";
}

export function notaEsReprobada(nota: number | null | undefined): boolean {
  return nota != null && nota < UMBRAL_APROBACION;
}