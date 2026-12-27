import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

export function EstadoCarga({
  mensaje = "Cargando…",
  className,
}: {
  mensaje?: string;
  className?: string;
}) {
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