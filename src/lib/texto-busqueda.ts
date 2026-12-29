/** Espejo cliente de `tokensBusqueda` del backend. */
export function normalizarTextoBusqueda(texto: string): string {
  return texto.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

export function tokensBusqueda(q: string, max = 4): string[] {
  const sinPuntuacion = q.trim().replace(/[,.\-;:!?'"()]+/g, " ");
  const partes = sinPuntuacion.split(/\s+/).filter(Boolean);
  const tokens: string[] = [];
  for (const parte of partes) {
    const token = normalizarTextoBusqueda(parte);
    if (token) tokens.push(token);
    if (tokens.length >= max) break;
  }
  return tokens;
}

export function coincideTokensEnHaystack(haystack: string, termino: string): boolean {
  const tokens = tokensBusqueda(termino);
  if (tokens.length === 0) return true;
  const normalizado = normalizarTextoBusqueda(haystack);
  return tokens.every((t) => normalizado.includes(t));
}