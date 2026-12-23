export type DocenteCursosVista = "portada" | "asistencia" | "trim" | "boletin";

export function buildCursosHref(
  vista: DocenteCursosVista,
  params: {
    idGrado?: number;
    idParalelo?: number;
    idMateria?: number;
    idTrimestre?: number;
    fecha?: string;
  },
): string {
  const q = new URLSearchParams();
  q.set("vista", vista);
  if (params.idGrado != null) q.set("idGrado", String(params.idGrado));
  if (params.idParalelo != null) q.set("idParalelo", String(params.idParalelo));
  if (params.idMateria != null) q.set("idMateria", String(params.idMateria));
  if (params.idTrimestre != null) q.set("idTrimestre", String(params.idTrimestre));
  if (params.fecha) q.set("fecha", params.fecha);
  return `/docente/cursos?${q.toString()}`;
}

export function idsDesdeSearchParams(params: URLSearchParams) {
  return {
    idGrado: paramNum(params.get("idGrado")),
    idParalelo: paramNum(params.get("idParalelo")),
    idMateria: paramNum(params.get("idMateria")),
    idTrimestre: paramNum(params.get("idTrimestre")),
    fecha: params.get("fecha") ?? undefined,
  };
}

function paramNum(v: string | null): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}