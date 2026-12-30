import { Loader2 } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function EstadoCarga({
  mensaje = "Cargando…",
  className,
  variante = "pagina",
  columnas = 4,
  filas = 5,
}: {
  mensaje?: string;
  className?: string;
  variante?: "pagina" | "tabla" | "tarjetas";
  columnas?: number;
  filas?: number;
}) {
  if (variante === "tabla") {
    return (
      <div className={cn("space-y-2 p-4", className)} role="status" aria-label={mensaje}>
        {Array.from({ length: filas }).map((_, i) => (
          <div
            key={i}
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${columnas}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: columnas }).map((__, j) => (
              <Skeleton key={j} className="h-8 w-full" />
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (variante === "tarjetas") {
    return (
      <div className={cn("space-y-3 p-2", className)} role="status" aria-label={mensaje}>
        {Array.from({ length: Math.min(filas, 4) }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-16 text-center text-muted-foreground",
        className,
      )}
      role="status"
    >
      <Loader2 className="size-8 animate-spin text-celeste-600" aria-hidden />
      <p className="text-sm">{mensaje}</p>
    </div>
  );
}