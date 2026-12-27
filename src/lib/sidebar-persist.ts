import type { NombreRol } from "@/constants/roles";

const EVENTO = "oab-sidebar-storage";

/** Referencia estable para listas vacías (requerido por useSyncExternalStore). */
const CERRADOS_VACIO: readonly string[] = [];

type CacheCerrados = { raw: string | null; value: readonly string[] };
const cacheCerrados = new Map<NombreRol, CacheCerrados>();

function keyColapsado(rol: NombreRol) {
  return `oab-sidebar-collapsed-${rol}`;
}

function keyCerrados(rol: NombreRol) {
  return `oab-sidebar-groups-closed-${rol}`;
}

function emitir() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(EVENTO));
}

function parseCerradosSerializado(raw: string | null): readonly string[] {
  if (!raw || raw === "[]") return CERRADOS_VACIO;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) return CERRADOS_VACIO;
    const filtered = parsed.filter((x): x is string => typeof x === "string");
    return filtered.length === 0 ? CERRADOS_VACIO : filtered;
  } catch {
    return CERRADOS_VACIO;
  }
}

export function leerColapsado(rol: NombreRol): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(keyColapsado(rol)) === "1";
  } catch {
    return false;
  }
}

export function escribirColapsado(rol: NombreRol, valor: boolean) {
  if (typeof window === "undefined") return;
  try {
    const serializado = valor ? "1" : "0";
    if (window.localStorage.getItem(keyColapsado(rol)) === serializado) return;
    window.localStorage.setItem(keyColapsado(rol), serializado);
    emitir();
  } catch {
    /* ignore */
  }
}

export function leerGruposCerrados(rol: NombreRol): readonly string[] {
  if (typeof window === "undefined") return CERRADOS_VACIO;
  try {
    const raw = window.localStorage.getItem(keyCerrados(rol));
    const cached = cacheCerrados.get(rol);
    if (cached && cached.raw === raw) return cached.value;

    const value = parseCerradosSerializado(raw);
    const estable =
      value === CERRADOS_VACIO ? CERRADOS_VACIO : value.slice();
    cacheCerrados.set(rol, { raw, value: estable });
    return estable;
  } catch {
    return CERRADOS_VACIO;
  }
}

export function escribirGruposCerrados(rol: NombreRol, ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    const serializado = JSON.stringify(ids);
    const cached = cacheCerrados.get(rol);
    if (cached?.raw === serializado) return;

    window.localStorage.setItem(keyCerrados(rol), serializado);
    const value =
      ids.length === 0 ? CERRADOS_VACIO : ids.slice();
    cacheCerrados.set(rol, { raw: serializado, value });
    emitir();
  } catch {
    /* ignore */
  }
}

export function suscribirSidebarPersist(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key?.startsWith("oab-sidebar-")) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENTO, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENTO, callback);
  };
}

export function snapshotColapsadoServidor(): boolean {
  return false;
}

export function snapshotGruposCerradosServidor(): readonly string[] {
  return CERRADOS_VACIO;
}