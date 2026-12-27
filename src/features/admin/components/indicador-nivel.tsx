"use client";

import { useAuthStore } from "@/stores/auth.store";
import { cn } from "@/lib/utils";

export function IndicadorNivel({ className }: { className?: string }) {
  const admin = useAuthStore((s) => s.usuario?.administrador);
  const nivel = admin?.nivel;

  if (!nivel) {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center rounded-full border border-destructive/30 bg-destructive/5 px-2.5 py-1 text-xs font-medium text-destructive",
          className,
        )}
      >
        Sin nivel asignado
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex max-w-[min(100%,14rem)] shrink-0 items-center truncate rounded-full border border-border/80 bg-muted/40 px-2.5 py-1 text-xs font-medium",
        className,
      )}
      title={nivel.nombre}
    >
      {nivel.nombre}
    </span>
  );
}