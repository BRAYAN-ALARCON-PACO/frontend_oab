import {
  differenceInCalendarDays,
  differenceInMinutes,
  format,
  parseISO,
} from "date-fns";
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

function parseFechaNotificacionBase(fecha: string): Date | null {
  const t = fecha.trim();
  if (!t) return null;
  if (!tieneComponenteHora(t)) {
    const d = parseISO(`${t.slice(0, 10)}T12:00:00`);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const d = parseISO(t);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function fechaCortaAbsoluta(fecha: string): string {
  const d = parseFechaNotificacionBase(fecha);
  if (!d) return fecha.slice(0, 10);
  return format(d, "d MMM", { locale: es });
}

export function fechaExacta(fecha: string): string {
  const t = fecha.trim();
  const d = parseFechaNotificacionBase(t);
  if (!d) return t;

  if (!tieneComponenteHora(t)) {
    return new Intl.DateTimeFormat("es-BO", {
      timeZone: TZ,
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(d);
  }

  const fechaParte = new Intl.DateTimeFormat("es-BO", {
    timeZone: TZ,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(d);
  const horaParte = new Intl.DateTimeFormat("es-BO", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
  return `${fechaParte}, ${horaParte}`;
}

function fechaRelativaConHora(fecha: string, ahoraMs: number): string {
  const d = parseISO(fecha.trim());
  if (Number.isNaN(d.getTime())) return fechaCortaAbsoluta(fecha);

  const minutos = differenceInMinutes(new Date(ahoraMs), d);
  if (minutos < 1) return "Ahora";
  if (minutos < 60) return `Hace ${minutos} min`;

  const hoy = diaCalendarioLaPaz(ahoraMs);
  const diaNotif = diaCalendarioLaPaz(d.getTime());
  if (hoy === diaNotif) {
    const horas = Math.floor(minutos / 60);
    return `Hace ${horas} h`;
  }

  return fechaRelativaSoloDia(fecha, ahoraMs);
}

export function fechaRelativaSoloDia(fecha: string, ahoraMs: number): string {
  const t = fecha.trim().slice(0, 10);
  const hoy = diaCalendarioLaPaz(ahoraMs);
  if (t === hoy) return "Hoy";

  const d = parseFechaNotificacionBase(fecha);
  if (!d) return fechaCortaAbsoluta(fecha);

  const dias = differenceInCalendarDays(
    parseISO(`${hoy}T12:00:00`),
    parseISO(`${t}T12:00:00`),
  );

  if (dias === 1) return "Ayer";
  if (dias >= 2 && dias < 7) return `Hace ${dias} días`;
  return fechaCortaAbsoluta(fecha);
}

export function fechaRelativa(fecha: string, ahoraMs: number): string {
  if (tieneComponenteHora(fecha)) {
    return fechaRelativaConHora(fecha, ahoraMs);
  }
  return fechaRelativaSoloDia(fecha, ahoraMs);
}