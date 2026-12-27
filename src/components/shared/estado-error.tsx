import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function EstadoError({
  titulo = "No se pudo cargar",
  descripcion,
  accion,
  className,
}: {
  titulo?: string;
  descripcion?: string;
  accion?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 py-16 text-center",
        className,
      )}
      role="alert"
    >
      <TriangleAlert
        className="size-10 text-destructive/80"
        aria-hidden
      />
      <p className="text-base font-medium text-foreground">{titulo}</p>
      {descripcion ? (
        <p className="max-w-md text-sm text-muted-foreground">{descripcion}</p>
      ) : null}
      {accion ? <div className="mt-4">{accion}</div> : null}
    </div>
  );
}