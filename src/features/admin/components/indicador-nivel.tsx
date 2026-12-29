"use client";

import type { HTMLAttributes } from "react";

import { useAuthStore } from "@/stores/auth.store";
import { cn } from "@/lib/utils";

export function IndicadorNivel({
  className,
  ...rest
}: { className?: string } & HTMLAttributes<HTMLSpanElement>) {
  const admin = useAuthStore((s) => s.usuario?.administrador);
  const nivel = admin?.nivel;

  if (!nivel) {
    return (
      <span
        {...rest}
        className={cn(
          "inline-flex shrink-0 items-center rounded-full border border-destructive/30 bg-destructive/5 px-3.5 py-1.5 text-sm font-medium text-destructive sm:text-base",
          className,
        )}
      >
        Sin nivel asignado
      </span>
    );
  }

  return (
    <span
      {...rest}
      className={cn(
        "inline-flex max-w-[min(100%,14rem)] shrink-0 items-center truncate rounded-full border border-border/80 bg-muted/40 px-3.5 py-1.5 text-sm font-semibold text-foreground sm:text-base",
        className,
      )}
      title={nivel.nombre}
    >
      {nivel.nombre}
    </span>
  );
}