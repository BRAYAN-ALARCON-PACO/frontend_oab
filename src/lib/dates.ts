import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

import { site } from "@/config/site";

export type TrimestreVigencia = "en_curso" | "proximo" | "finalizado";

export function hoyEnLaPaz(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: site.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function formatearFechaLegible(fechaIso: string): string {
  const fecha = parseISO(fechaIso);
  return format(fecha, "d 'de' MMMM yyyy", { locale: es });
}

export function formatearFechaCorta(fechaIso: string): string {
  const fecha = parseISO(fechaIso);
  return format(fecha, "dd/MM/yyyy", { locale: es });
}

/** Ej.: "2 dic" para títulos de periodo */
export function formatearDiaMesCorto(fechaIso: string): string {
  const fecha = parseISO(fechaIso);
  return format(fecha, "d MMM", { locale: es }).replace(/\.$/, "");
}

export function formatearFechaAnuncio(fechaIso: string, hora?: string): string {
  const fecha = formatearFechaCorta(fechaIso);
  if (!hora) return fecha;
  const hhmm = hora.slice(0, 5);
  return `${fecha} · ${hhmm}`;
}

export function vigenciaTrimestre(
  fechaIni: string,
  fechaFin: string,
  hoy: string = hoyEnLaPaz(),
): TrimestreVigencia {
  if (hoy < fechaIni) return "proximo";
  if (hoy > fechaFin) return "finalizado";
  return "en_curso";
}

export { fechaRelativa as etiquetaFecha } from "@/features/notificacion/lib/fecha-relativa";

export function etiquetaVigencia(vigencia: TrimestreVigencia): string {
  switch (vigencia) {
    case "en_curso":
      return "En curso";
    case "proximo":
      return "Próximo";
    case "finalizado":
      return "Finalizado";
  }
}

export function resumenTexto(texto: string, max = 160): string {
  const limpio = texto.replace(/\s+/g, " ").trim();
  if (limpio.length <= max) return limpio;
  return `${limpio.slice(0, max - 1).trimEnd()}…`;
}