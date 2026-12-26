/**
 * Origen del Nest (sin path). Usado por `next.config.ts` (rewrite) y `getApiBaseUrlServer`.
 * Acepta `http://host:3000`, `http://host:3000/`, `http://host:3000/api/v1` o `.../api/v1/`.
 */
const ORIGEN_POR_DEFECTO = "http://localhost:3000";

export function normalizarOrigenBackend(raw?: string): string {
  let valor = (raw ?? ORIGEN_POR_DEFECTO).trim();
  if (!valor) valor = ORIGEN_POR_DEFECTO;
  valor = valor.replace(/\/+$/, "");
  if (valor.endsWith("/api/v1")) {
    valor = valor.slice(0, -"/api/v1".length).replace(/\/+$/, "");
  }
  return valor || ORIGEN_POR_DEFECTO;
}

export function baseApiDesdeOrigen(origen: string): string {
  return `${normalizarOrigenBackend(origen)}/api/v1`;
}

/** Evita `/api/v1` duplicado al unir base + path. */
export function normalizarPathApi(path: string): string {
  let p = path.trim();
  if (p.startsWith("/api/v1/")) {
    p = p.slice("/api/v1".length);
  } else if (p === "/api/v1") {
    p = "/";
  }
  if (!p.startsWith("/")) {
    p = `/${p}`;
  }
  return p;
}

export function unirBaseApiPath(base: string, path: string): string {
  const b = base.replace(/\/+$/, "");
  return `${b}${normalizarPathApi(path)}`;
}