import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SelectFiltro, type OpcionSelectFiltro } from "@/components/shared/select-filtro";
import { cn } from "@/lib/utils";

type PaginacionTablaProps = {
  desde: number;
  hasta: number;
  total: number;
  etiquetaFilas: string;
  pagina: number;
  totalPaginas: number;
  tamanosPagina: number[];
  tamanoPagina: number;
  onPaginaAnterior: () => void;
  onPaginaSiguiente: () => void;
  onTamanoPaginaChange: (tamano: number) => void;
  className?: string;
};

export function PaginacionTabla({
  desde,
  hasta,
  total,
  etiquetaFilas,
  pagina,
  totalPaginas,
  tamanosPagina,
  tamanoPagina,
  onPaginaAnterior,
  onPaginaSiguiente,
  onTamanoPaginaChange,
  className,
}: PaginacionTablaProps) {
  const opcionesTamano: OpcionSelectFiltro[] = tamanosPagina.map((n) => ({
    value: String(n),
    label: `${n} por página`,
  }));

  if (total === 0) return null;

  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <p className="text-sm text-muted-foreground">
        Mostrando{" "}
        <span className="font-medium text-foreground tabular-nums">
          {desde}–{hasta}
        </span>{" "}
        de{" "}
        <span className="font-medium text-foreground tabular-nums">{total}</span>{" "}
        {etiquetaFilas}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <SelectFiltro
          id="paginacion-tamano"
          label="Filas por página"
          ocultarLabel
          value={String(tamanoPagina)}
          onChange={(v) => onTamanoPaginaChange(Number(v))}
          options={opcionesTamano}
          className="w-auto min-w-[9rem]"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onPaginaAnterior}
          disabled={pagina <= 1}
          aria-label="Página anterior"
        >
          <ChevronLeft className="size-4" aria-hidden />
          Anterior
        </Button>
        <span className="px-1 text-sm text-muted-foreground tabular-nums">
          {pagina} / {totalPaginas}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onPaginaSiguiente}
          disabled={pagina >= totalPaginas}
          aria-label="Página siguiente"
        >
          Siguiente
          <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
    </div>
  );
}