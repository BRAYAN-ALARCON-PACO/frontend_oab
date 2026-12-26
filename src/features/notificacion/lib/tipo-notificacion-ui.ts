import {
  CalendarClock,
  ClipboardCheck,
  FileCheck2,
  GraduationCap,
  Info,
  Megaphone,
  MessageSquareWarning,
  Newspaper,
  TriangleAlert,
  UserX,
  type LucideIcon,
} from "lucide-react";

import type { TipoNotificacion } from "@/schemas/notificacion.schema";

export type EstiloTipoNotificacion = {
  etiqueta: string;
  Icon: LucideIcon;
  medallion: string;
  iconColor: string;
  accentBar: string;
};

const ESTILOS: Record<TipoNotificacion, EstiloTipoNotificacion> = {
  ALERTA: {
    etiqueta: "Alerta",
    Icon: TriangleAlert,
    medallion:
      "bg-gradient-to-br from-amber-100 to-amber-50 ring-1 ring-amber-200/80 dark:from-amber-500/25 dark:to-amber-600/10 dark:ring-amber-400/30",
    iconColor: "text-amber-600 dark:text-amber-400",
    accentBar: "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.45)]",
  },
  CITACION: {
    etiqueta: "Citación",
    Icon: CalendarClock,
    medallion:
      "bg-gradient-to-br from-sky-100 to-celeste-50 ring-1 ring-sky-200/80 dark:from-sky-500/25 dark:to-celeste-500/10 dark:ring-sky-400/35",
    iconColor: "text-sky-600 dark:text-celeste-400",
    accentBar: "bg-sky-500 shadow-[0_0_8px_rgba(14,165,233,0.4)]",
  },
  COMUNICADO: {
    etiqueta: "Comunicado",
    Icon: Megaphone,
    medallion:
      "bg-gradient-to-br from-blue-100 to-sky-50 ring-1 ring-blue-200/80 dark:from-blue-500/25 dark:to-sky-600/10 dark:ring-blue-400/30",
    iconColor: "text-blue-600 dark:text-blue-300",
    accentBar: "bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]",
  },
  ANUNCIO: {
    etiqueta: "Anuncio",
    Icon: Newspaper,
    medallion:
      "bg-gradient-to-br from-cyan-100 to-teal-50 ring-1 ring-cyan-200/80 dark:from-cyan-500/25 dark:to-teal-500/10 dark:ring-cyan-400/30",
    iconColor: "text-cyan-700 dark:text-cyan-300",
    accentBar: "bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.4)]",
  },
  PERMISO: {
    etiqueta: "Permiso",
    Icon: FileCheck2,
    medallion:
      "bg-gradient-to-br from-teal-100 to-emerald-50 ring-1 ring-teal-200/80 dark:from-teal-500/25 dark:to-emerald-500/10 dark:ring-teal-400/30",
    iconColor: "text-teal-700 dark:text-teal-300",
    accentBar: "bg-teal-500 shadow-[0_0_8px_rgba(20,184,166,0.4)]",
  },
  CALIFICACION: {
    etiqueta: "Calificación",
    Icon: GraduationCap,
    medallion:
      "bg-gradient-to-br from-emerald-100 to-green-50 ring-1 ring-emerald-200/80 dark:from-emerald-500/25 dark:to-green-600/10 dark:ring-emerald-400/30",
    iconColor: "text-emerald-700 dark:text-emerald-300",
    accentBar: "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]",
  },
  OBSERVACION: {
    etiqueta: "Observación",
    Icon: MessageSquareWarning,
    medallion:
      "bg-gradient-to-br from-orange-100 to-amber-50 ring-1 ring-orange-200/80 dark:from-orange-500/25 dark:to-amber-600/10 dark:ring-orange-400/30",
    iconColor: "text-orange-600 dark:text-orange-300",
    accentBar: "bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.4)]",
  },
  ASISTENCIA: {
    etiqueta: "Asistencia",
    Icon: UserX,
    medallion:
      "bg-gradient-to-br from-rose-100 to-pink-50 ring-1 ring-rose-200/80 dark:from-rose-500/25 dark:to-pink-600/10 dark:ring-rose-400/30",
    iconColor: "text-rose-600 dark:text-rose-300",
    accentBar: "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]",
  },
  INFORME: {
    etiqueta: "Informe",
    Icon: ClipboardCheck,
    medallion:
      "bg-gradient-to-br from-indigo-100 to-violet-50 ring-1 ring-indigo-200/80 dark:from-indigo-500/25 dark:to-violet-600/10 dark:ring-indigo-400/30",
    iconColor: "text-indigo-600 dark:text-indigo-300",
    accentBar: "bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.4)]",
  },
  SISTEMA: {
    etiqueta: "Sistema",
    Icon: Info,
    medallion:
      "bg-gradient-to-br from-slate-100 to-slate-50 ring-1 ring-slate-200/80 dark:from-slate-600/30 dark:to-slate-800/40 dark:ring-slate-500/30",
    iconColor: "text-slate-600 dark:text-slate-300",
    accentBar: "bg-slate-500 shadow-[0_0_8px_rgba(100,116,139,0.35)]",
  },
};

export function estiloTipoNotificacion(tipo: TipoNotificacion): EstiloTipoNotificacion {
  return ESTILOS[tipo] ?? ESTILOS.SISTEMA;
}