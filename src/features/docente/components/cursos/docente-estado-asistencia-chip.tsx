"use client";

import { cn } from "@/lib/utils";
import type { EstadoAsistenciaDocente } from "@/services/docente.service";

const ESTILOS: Record<
  EstadoAsistenciaDocente,
  { label: string; className: string }
> = {
  PRESENTE: {
    label: "Presente",
    className:
      "border-emerald-400/60 bg-emerald-500/15 text-emerald-200 shadow-[0_0_12px_rgba(52,211,153,0.35)]",
  },
  FALTA: {
    label: "Falta",
    className:
      "border-rose-400/60 bg-rose-500/15 text-rose-200 shadow-[0_0_12px_rgba(244,63,94,0.35)]",
  },
  ATRASO: {
    label: "Atraso",
    className:
      "border-amber-400/60 bg-amber-500/15 text-amber-100 shadow-[0_0_12px_rgba(251,191,36,0.35)]",
  },
  PERMISO: {
    label: "Permiso",
    className:
      "border-sky-400/60 bg-sky-500/15 text-sky-100 shadow-[0_0_12px_rgba(56,189,248,0.35)]",
  },
};

export function DocenteEstadoAsistenciaChip({
  estado,
  className,
}: {
  estado: EstadoAsistenciaDocente;
  className?: string;
}) {
  const cfg = ESTILOS[estado];
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-3 py-0.5 text-xs font-semibold uppercase tracking-wide backdrop-blur-sm",
        cfg.className,
        className,
      )}
    >
      {cfg.label}
    </span>
  );
}