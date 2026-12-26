import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

import { site } from "@/config/site";

const TZ = site.timezone;

export function tieneComponenteHora(fecha: string): boolean {
  const t = fecha.trim();
  return t.includes("T") || t.length > 10;
}

/** YYYY-MM-DD del instante `ahora` en America/La_Paz. */
export function diaCalendarioLaPaz(ahoraMs: number): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(ahoraMs));
}

/** Día calendario de la notificación en La Paz (solo fecha o ISO con hora). */
export function diaNotificacionLaPaz(fecha: string): string {
  const t = fecha.trim();
  if (!t) return t;
  if (tieneComponenteHora(t)) {
    const d = parseISO(t);
    if (!Number.isNaN(d.getTime())) {
      return diaCalendarioLaPaz(d.getTime());
    }
  }
  return t.slice(0, 10);
}

export function diasDesdeHoyLaPaz(fecha: string, ahoraMs: number): number {
  const hoy = diaCalendarioLaPaz(ahoraMs);
  const dia = diaNotificacionLaPaz(fecha);
  return differenceInCalendarDays(
    parseISO(`${hoy}T12:00:00`),
    parseISO(`${dia}T12:00:00`),
  );
}

export function fechaCortaAbsoluta(fecha: string, ahoraMs: number): string {
  const dia = diaNotificacionLaPaz(fecha);
  const d = parseISO(`${dia}T12:00:00`);
  if (Number.isNaN(d.getTime())) return dia;

  const anioHoy = diaCalendarioLaPaz(ahoraMs).slice(0, 4);
  const anioNotif = dia.slice(0, 4);
  if (anioNotif !== anioHoy) {
    return format(d, "d MMM yyyy", { locale: es });
  }
  return format(d, "d MMM", { locale: es });
}

export function fechaExacta(fecha: string): string {
  const dia = diaNotificacionLaPaz(fecha);
  const d = parseISO(`${dia}T12:00:00`);
  if (Number.isNaN(d.getTime())) return dia;

  return new Intl.DateTimeFormat("es-BO", {
    timeZone: TZ,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(d);
}

export function fechaRelativa(fecha: string, ahoraMs: number): string {
  const dias = diasDesdeHoyLaPaz(fecha, ahoraMs);

  if (dias <= 0) return "Hoy";
  if (dias === 1) return "Ayer";
  if (dias >= 2 && dias <= 6) return `Hace ${dias} días`;
  return fechaCortaAbsoluta(fecha, ahoraMs);
}