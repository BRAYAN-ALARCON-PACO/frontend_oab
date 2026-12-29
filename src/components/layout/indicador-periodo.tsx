"use client";

import { Calendar } from "lucide-react";

import { usePeriodo } from "@/hooks/use-periodo";
import { formatearDiaMesCorto } from "@/lib/dates";
import { cn } from "@/lib/utils";

const ORDINALES: Record<number, string> = {
  1: "1.er",
  2: "2.º",
  3: "3.er",
};

function ordinalTrimestre(numero: number) {
  return ORDINALES[numero] ?? `${numero}.º`;
}

export function IndicadorPeriodo({ className }: { className?: string }) {
  const {
    gestion,
    trimestre,
    enFechas,
    ultimoTrimestre,
    cargando,
    error,
    cargadoOk,
  } = usePeriodo();

  const pillBase =
    "inline-flex max-w-full shrink-0 items-stretch overflow-hidden rounded-full border border-border/80 text-sm font-medium sm:text-base";

  if (cargando && !cargadoOk && trimestre == null && ultimoTrimestre == null) {
    return (
      <span
        className={cn(
          pillBase,
          "h-10 w-[min(100%,18rem)] animate-pulse bg-muted/50 px-3.5",
          className,
        )}
        aria-hidden
      />
    );
  }

  let segmento2: string;
  let segmento2Class = "text-foreground";
  let ariaExtra = "";
  let titleExtra: string | undefined;

  if (error && !cargadoOk) {
    segmento2 = "Periodo no disponible";
    segmento2Class = "text-amber-700 dark:text-amber-400";
    ariaExtra = ", periodo no disponible";
    titleExtra =
      "No se pudo obtener el trimestre vigente. Comprueba la conexión o vuelve a intentar.";
  } else if (trimestre != null) {
    const ord = ordinalTrimestre(trimestre.numero);
    segmento2 = `${ord} trimestre`;
    if (!enFechas) {
      segmento2 += " · fuera de fechas";
      segmento2Class = "text-amber-700 dark:text-amber-400";
    }
    ariaExtra = `, ${segmento2}`;
  } else if (cargadoOk) {
    segmento2 = "Fuera de trimestre";
    segmento2Class = "text-muted-foreground";
    if (ultimoTrimestre) {
      const ord = ordinalTrimestre(ultimoTrimestre.numero);
      const cierre = formatearDiaMesCorto(ultimoTrimestre.fechaFin);
      ariaExtra = `. Último: ${ord} trimestre (cerró el ${cierre})`;
    }
  } else {
    segmento2 = "…";
    segmento2Class = "text-muted-foreground";
  }

  const ariaLabel = `Gestión ${gestion}${ariaExtra}`;
  const title =
    titleExtra ??
    (trimestre == null && ultimoTrimestre && cargadoOk
      ? `Último: ${ordinalTrimestre(ultimoTrimestre.numero)} trimestre (cerró el ${formatearDiaMesCorto(ultimoTrimestre.fechaFin)})`
      : undefined);

  return (
    <span
      data-topbar="periodo"
      className={cn(pillBase, className)}
      aria-label={ariaLabel}
      title={title}
    >
      <span className="inline-flex items-center gap-1.5 bg-muted/40 px-3.5 py-1.5 text-foreground">
        <Calendar className="size-4 shrink-0 sm:size-5" aria-hidden />
        <span>
          Gestión{" "}
          <span className="font-semibold tabular-nums">{gestion}</span>
        </span>
      </span>
      <span
        className={cn(
          "inline-flex items-center border-l border-border/80 bg-card/80 px-3.5 py-1.5",
          segmento2Class,
        )}
      >
        <span className="truncate">{segmento2}</span>
      </span>
    </span>
  );
}