"use client";

import { usePeriodo } from "@/hooks/use-periodo";
import { cn } from "@/lib/utils";

const ORDINALES: Record<number, string> = {
  1: "1.er",
  2: "2.º",
  3: "3.er",
};

function etiquetaTrimestre(numero: number, fechaIni: string, fechaFin: string) {
  const ord = ORDINALES[numero] ?? `${numero}.º`;
  return {
    corto: `${ord} trimestre`,
    aria: `${ord} trimestre, del ${fechaIni} al ${fechaFin}`,
  };
}

export function IndicadorPeriodo({ className }: { className?: string }) {
  const { gestion, trimestre, cargando } = usePeriodo();

  if (cargando && trimestre == null) {
    return (
      <span
        className={cn(
          "inline-block h-7 w-28 shrink-0 animate-pulse rounded-full bg-muted",
          className,
        )}
        aria-hidden
      />
    );
  }

  const trim =
    trimestre != null
      ? etiquetaTrimestre(
          trimestre.numero,
          trimestre.fechaIni,
          trimestre.fechaFin,
        )
      : null;

  return (
    <span
      className={cn(
        "inline-flex max-w-full shrink-0 items-center gap-1.5 rounded-full border border-border/80 bg-muted/40 px-2.5 py-1 text-xs font-medium text-foreground",
        className,
      )}
      aria-label={
        trim
          ? `Gestión ${gestion}. ${trim.aria}`
          : `Gestión ${gestion}, sin trimestre activo`
      }
    >
      <span className="text-muted-foreground">{gestion}</span>
      {trim ? (
        <>
          <span className="text-muted-foreground" aria-hidden>
            ·
          </span>
          <span className="truncate">{trim.corto}</span>
        </>
      ) : null}
    </span>
  );
}