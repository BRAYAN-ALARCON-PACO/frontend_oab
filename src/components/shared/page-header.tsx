import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function PageHeader({
  titulo,
  subtitulo,
  destacado = false,
  eyebrow,
  filtros,
  acciones,
  className,
}: {
  titulo: string;
  subtitulo?: string;
  destacado?: boolean;
  eyebrow?: string;
  filtros?: ReactNode;
  acciones?: ReactNode;
  className?: string;
}) {
  if (destacado) {
    return (
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border border-celeste-400/20 bg-gradient-to-br from-marino-900/[0.04] via-background to-celeste-400/[0.08] p-6 dark:from-marino-900/40 dark:via-card dark:to-celeste-500/10",
          className,
        )}
      >
        <div
          className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-celeste-400/15 blur-3xl dark:bg-celeste-400/10"
          aria-hidden
        />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {eyebrow ? (
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-celeste-600 dark:text-celeste-400">
                {eyebrow}
              </p>
            ) : null}
            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {titulo}
            </h1>
            {subtitulo ? (
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground sm:text-base">
                {subtitulo}
              </p>
            ) : null}
            {filtros ? (
              <div className="mt-4 flex flex-wrap gap-2">{filtros}</div>
            ) : null}
          </div>
          {acciones ? <div className="shrink-0">{acciones}</div> : null}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4",
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-celeste-600 dark:text-celeste-400">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-display text-xl font-bold tracking-tight sm:text-2xl lg:text-3xl">
          {titulo}
        </h1>
        {subtitulo ? (
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            {subtitulo}
          </p>
        ) : null}
        {filtros ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">{filtros}</div>
        ) : null}
      </div>
      {acciones ? <div className="shrink-0">{acciones}</div> : null}
    </div>
  );
}