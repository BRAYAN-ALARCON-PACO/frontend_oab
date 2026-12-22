"use client";

import { cn } from "@/lib/utils";

export const ETIQUETAS_ESCALA_LIKERT: Record<number, string> = {
  1: "Totalmente en desacuerdo",
  2: "En desacuerdo",
  3: "Neutral",
  4: "De acuerdo",
  5: "Totalmente de acuerdo",
};

export const CARITAS_ESCALA_LIKERT: Record<number, string> = {
  1: "😞",
  2: "😕",
  3: "😐",
  4: "🙂",
  5: "😄",
};

const VALORES = [1, 2, 3, 4, 5] as const;

export function LikertCaritas({
  valorSeleccionado,
  onSeleccionar,
  nombreAccesible,
}: {
  valorSeleccionado?: number;
  onSeleccionar: (valor: number) => void;
  nombreAccesible: string;
}) {
  const etiquetaActiva =
    valorSeleccionado != null
      ? ETIQUETAS_ESCALA_LIKERT[valorSeleccionado]
      : null;

  return (
    <div className="mt-4 space-y-3">
      <div
        role="radiogroup"
        aria-label={`Escala de acuerdo: ${nombreAccesible}`}
        className="grid grid-cols-5 gap-1.5 sm:gap-2"
      >
        {VALORES.map((valor) => {
          const activo = valorSeleccionado === valor;
          return (
            <button
              key={valor}
              type="button"
              role="radio"
              aria-checked={activo}
              aria-label={`${valor} — ${ETIQUETAS_ESCALA_LIKERT[valor]}`}
              title={ETIQUETAS_ESCALA_LIKERT[valor]}
              className={cn(
                "group flex flex-col items-center gap-1 rounded-xl border px-1 py-2.5 transition-all sm:px-2 sm:py-3",
                activo
                  ? "border-celeste-400 bg-celeste-400/15 shadow-[0_0_20px_rgba(56,189,248,0.2)] ring-1 ring-celeste-400/50"
                  : "border-border/80 bg-background/40 hover:border-celeste-400/40 hover:bg-celeste-400/5",
              )}
              onClick={() => onSeleccionar(valor)}
            >
              <span
                className={cn(
                  "text-2xl leading-none transition-transform sm:text-3xl",
                  activo ? "scale-110" : "opacity-80 group-hover:scale-105",
                )}
                aria-hidden
              >
                {CARITAS_ESCALA_LIKERT[valor]}
              </span>
              <span
                className={cn(
                  "text-[10px] font-semibold tabular-nums sm:text-xs",
                  activo
                    ? "text-celeste-600 dark:text-celeste-300"
                    : "text-muted-foreground",
                )}
              >
                {valor}
              </span>
            </button>
          );
        })}
      </div>
      <p className="min-h-[1.25rem] text-center text-xs text-muted-foreground">
        {etiquetaActiva ?? "Elige la carita que mejor describe tu acuerdo"}
      </p>
    </div>
  );
}