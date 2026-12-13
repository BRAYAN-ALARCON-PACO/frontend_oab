"use client";

import { Reveal, RevealItem, RevealStagger } from "@/components/ui/motion/reveal";
import type { TrimestrePublico } from "@/features/estructura";
import {
  etiquetaVigencia,
  formatearFechaLegible,
  vigenciaTrimestre,
} from "@/lib/dates";
import { cn } from "@/lib/utils";

import { SectionHeading } from "./section-heading";

type CalendarViewProps = {
  trimestres: TrimestrePublico[];
  eyebrow: string;
  title: string;
  description: string;
  footnote: string;
  empty: string;
  error?: boolean;
};

const badgeTone = {
  en_curso: "bg-marino-900 text-celeste-300 ring-celeste-400/40",
  proximo:
    "bg-card text-marino-900 ring-marino-900/15 dark:text-celeste-100 dark:ring-celeste-400/25",
  finalizado:
    "bg-marino-950/6 text-marino-800 ring-marino-950/10 dark:bg-white/6 dark:text-muted-foreground dark:ring-white/10",
} as const;

function nombreTrimestre(numero: number): string {
  const nombres = ["Primer", "Segundo", "Tercer", "Cuarto"];
  const base = nombres[numero - 1] ?? `${numero}.º`;
  return `${base} trimestre`;
}

export function CalendarView({
  trimestres,
  eyebrow,
  title,
  description,
  footnote,
  empty,
  error = false,
}: CalendarViewProps) {
  return (
    <section
      id="calendario"
      aria-labelledby="calendario-titulo"
      className="relative overflow-hidden bg-card py-20 sm:py-24"
    >
      <div className="pointer-events-none absolute inset-0 grid-fade opacity-40" aria-hidden />
      <div className="page-wrap relative">
        <Reveal>
          <SectionHeading
            titleId="calendario-titulo"
            eyebrow={eyebrow}
            title={title}
            description={description}
          />
        </Reveal>

        {error ? (
          <p className="glass-panel mt-10 text-center text-sm text-marino-800/80">
            {footnote}
          </p>
        ) : trimestres.length === 0 ? (
          <p className="glass-panel mt-10 text-center text-sm text-marino-800/80">{empty}</p>
        ) : (
          <RevealStagger className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {trimestres.map((trimestre) => {
              const vigencia = vigenciaTrimestre(
                trimestre.fechaIni,
                trimestre.fechaFin,
              );
              return (
                <RevealItem key={trimestre.idTrimestre}>
                  <article className="glass-card glow-border group relative h-full overflow-hidden p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold tracking-wide text-marino-700 uppercase">
                          Trimestre {trimestre.numero}
                        </p>
                        <h3 className="font-display mt-1 text-xl font-bold text-marino-950">
                          {nombreTrimestre(trimestre.numero)}
                        </h3>
                      </div>
                      <span
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-semibold ring-1",
                          badgeTone[vigencia],
                        )}
                      >
                        {etiquetaVigencia(vigencia)}
                      </span>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-marino-800/85">
                      <span className="font-medium text-marino-950">Inicio:</span>{" "}
                      {formatearFechaLegible(trimestre.fechaIni)}
                      <br />
                      <span className="font-medium text-marino-950">Fin:</span>{" "}
                      {formatearFechaLegible(trimestre.fechaFin)}
                    </p>
                    {trimestre.observacion ? (
                      <p className="mt-3 text-xs leading-relaxed text-marino-800/70">
                        {trimestre.observacion}
                      </p>
                    ) : null}
                    <span
                      className="pointer-events-none absolute -right-8 -bottom-10 size-28 rounded-full bg-celeste-400/10 blur-2xl transition-opacity group-hover:opacity-100"
                      aria-hidden
                    />
                  </article>
                </RevealItem>
              );
            })}
          </RevealStagger>
        )}

        {!error ? (
          <p className="mx-auto mt-8 max-w-2xl text-center text-xs text-marino-800/70">
            {footnote}
          </p>
        ) : null}
      </div>
    </section>
  );
}