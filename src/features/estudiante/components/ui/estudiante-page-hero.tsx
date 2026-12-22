import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function EstudiantePageHero({
  titulo,
  subtitulo,
  chips,
  className,
}: {
  titulo: string;
  subtitulo?: string;
  chips?: ReactNode;
  className?: string;
}) {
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
      <div
        className="pointer-events-none absolute -bottom-20 left-1/3 size-56 rounded-full bg-marino-700/10 blur-3xl"
        aria-hidden
      />
      <div className="relative">
        <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          {titulo}
        </h2>
        {subtitulo ? (
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground sm:text-base">
            {subtitulo}
          </p>
        ) : null}
        {chips ? (
          <div className="mt-4 flex flex-wrap gap-2">{chips}</div>
        ) : null}
      </div>
    </div>
  );
}