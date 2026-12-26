import { differenceInCalendarDays, parseISO } from "date-fns";

import type { NotificacionMia } from "@/schemas/notificacion.schema";

import { diaCalendarioLaPaz } from "./fecha-relativa";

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
  const t = fecha.trim().slice(0, 10);
  const hoy = diaCalendarioLaPaz(ahoraMs);
  if (t === hoy) return "Hoy";

  const dias = differenceInCalendarDays(
    parseISO(`${hoy}T12:00:00`),
    parseISO(`${t}T12:00:00`),
  );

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