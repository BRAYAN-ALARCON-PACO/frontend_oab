import type { NotificacionMia } from "@/schemas/notificacion.schema";

import { diasDesdeHoyLaPaz } from "./fecha-relativa";

export type SeccionNotificacionDia =
  | "Hoy"
  | "Ayer"
  | "Esta semana"
  | "Anteriores";

export type GrupoNotificacionesPorDia = {
  titulo: SeccionNotificacionDia;
  items: NotificacionMia[];
};

const ORDEN: SeccionNotificacionDia[] = [
  "Hoy",
  "Ayer",
  "Esta semana",
  "Anteriores",
];

function seccionParaFecha(fecha: string, ahoraMs: number): SeccionNotificacionDia {
  const dias = diasDesdeHoyLaPaz(fecha, ahoraMs);

  if (dias <= 0) return "Hoy";
  if (dias === 1) return "Ayer";
  if (dias >= 2 && dias < 7) return "Esta semana";
  return "Anteriores";
}

export function agruparPorDia(
  items: NotificacionMia[],
  ahoraMs: number,
): GrupoNotificacionesPorDia[] {
  const map = new Map<SeccionNotificacionDia, NotificacionMia[]>();
  for (const titulo of ORDEN) {
    map.set(titulo, []);
  }

  for (const item of items) {
    const seccion = seccionParaFecha(item.fecha, ahoraMs);
    map.get(seccion)!.push(item);
  }

  return ORDEN.map((titulo) => ({
    titulo,
    items: map.get(titulo)!,
  })).filter((g) => g.items.length > 0);
}