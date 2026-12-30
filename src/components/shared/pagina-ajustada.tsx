import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Pantalla de tabla ajustada a la ventana (≥ lg y alto ≥ 640 px).
 * Hijos fijos: `shrink-0`. Bloque que crece (p. ej. DataTable): `min-h-0 flex-1 flex flex-col`.
 */
export function PaginaAjustada({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      data-pagina-ajustada
      className={cn("flex min-h-0 flex-col gap-4", className)}
    >
      {children}
    </div>
  );
}