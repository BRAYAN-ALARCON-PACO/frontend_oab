/** Acepta `3-2` o `3:2` en query ?curso= */
export function parsearCursoQuery(raw: string | null): {
  idGrado: number;
  idParalelo: number;
} | null {
  if (!raw?.trim()) return null;
  const sep = raw.includes("-") ? "-" : ":";
  const [g, p] = raw.split(sep).map((x) => Number(x.trim()));
  if (!Number.isFinite(g) || !Number.isFinite(p)) return null;
  return { idGrado: g, idParalelo: p };
}