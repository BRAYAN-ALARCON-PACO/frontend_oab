"use client";

import { useMemo, useState } from "react";

import { Reveal, RevealItem, RevealStagger } from "@/components/ui/motion/reveal";
import { SpotlightCard } from "@/components/ui/motion/spotlight-card";
import type { AnuncioPublico } from "@/features/aviso";
import {
  formatearFechaAnuncio,
  resumenTexto,
} from "@/lib/dates";
import { cn } from "@/lib/utils";

import { SectionHeading } from "./section-heading";

type AvisosViewProps = {
  anuncios: AnuncioPublico[];
  eyebrow: string;
  title: string;
  description: string;
  empty: string;
  error: boolean;
  errorMessage: string;
  categoria: string;
};

function normalizarNivel(nombre: string): string {
  return nombre.trim();
}

export function AvisosView({
  anuncios,
  eyebrow,
  title,
  description,
  empty,
  error,
  errorMessage,
  categoria,
}: AvisosViewProps) {
  const niveles = useMemo(() => {
    const nombres = new Set<string>();
    for (const anuncio of anuncios) {
      const nombre = anuncio.nivel?.nombre;
      if (nombre) nombres.add(normalizarNivel(nombre));
    }
    return Array.from(nombres).sort((a, b) => a.localeCompare(b, "es"));
  }, [anuncios]);

  const [filtro, setFiltro] = useState<string>("todos");

  const visibles = useMemo(() => {
    if (filtro === "todos") return anuncios;
    return anuncios.filter(
      (a) => normalizarNivel(a.nivel?.nombre ?? "") === filtro,
    );
  }, [anuncios, filtro]);

  return (
    <section id="avisos" aria-labelledby="avisos-titulo" className="bg-fondo py-20 sm:py-24">
      <div className="page-wrap">
        <Reveal>
          <SectionHeading
            titleId="avisos-titulo"
            eyebrow={eyebrow}
            title={title}
            description={description}
          />
        </Reveal>

        {error ? (
          <p className="glass-panel mt-10 text-center text-sm text-marino-800/80 dark:text-slate-200">
            {errorMessage}
          </p>
        ) : null}

        {!error && anuncios.length > 0 ? (
          <div
            className="mt-8 flex flex-wrap justify-center gap-2"
            role="tablist"
            aria-label="Filtrar avisos por nivel"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filtro === "todos"}
              onClick={() => setFiltro("todos")}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                filtro === "todos"
                  ? "bg-marino-900 text-white shadow-sm"
                  : "glass-panel text-marino-800 hover:text-marino-950 dark:text-muted-foreground dark:hover:text-foreground",
              )}
            >
              Todos
            </button>
            {niveles.map((nivel) => (
              <button
                key={nivel}
                type="button"
                role="tab"
                aria-selected={filtro === nivel}
                onClick={() => setFiltro(nivel)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                  filtro === nivel
                    ? "bg-marino-900 text-white shadow-sm"
                    : "glass-panel text-marino-800 hover:text-marino-950 dark:text-muted-foreground dark:hover:text-foreground",
                )}
              >
                {nivel}
              </button>
            ))}
          </div>
        ) : null}

        {!error && anuncios.length === 0 ? (
          <p className="glass-panel mt-10 text-center text-sm text-marino-800/80 dark:text-slate-200">{empty}</p>
        ) : null}

        {!error && visibles.length > 0 ? (
          <RevealStagger className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visibles.map((aviso) => (
              <RevealItem key={aviso.idAnuncio}>
                <SpotlightCard className="glass-card glow-border h-full p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-marino-900 px-2.5 py-1 text-[11px] font-semibold text-celeste-300">
                      {aviso.nivel?.nombre ?? "General"}
                    </span>
                    <span className="rounded-full bg-celeste-400/15 px-2.5 py-1 text-[11px] font-semibold text-marino-800 dark:text-celeste-200">
                      {categoria}
                    </span>
                  </div>
                  <h3 className="font-display mt-3 text-lg font-bold text-marino-950">
                    {aviso.titulo}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-marino-800/85">
                    {resumenTexto(aviso.descripcion)}
                  </p>
                  <time
                    dateTime={`${aviso.fecha}T${aviso.hora}`}
                    className="mt-4 block text-xs font-medium text-marino-800/60"
                  >
                    {formatearFechaAnuncio(aviso.fecha, aviso.hora)}
                  </time>
                </SpotlightCard>
              </RevealItem>
            ))}
          </RevealStagger>
        ) : null}

        {!error && anuncios.length > 0 && visibles.length === 0 ? (
          <p className="mt-8 text-center text-sm text-marino-800/70 dark:text-slate-300">
            No hay avisos para este nivel en este momento.
          </p>
        ) : null}
      </div>
    </section>
  );
}