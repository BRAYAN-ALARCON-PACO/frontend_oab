"use client";

import { Search, X } from "lucide-react";
import type { ReactNode } from "react";

import { SelectFiltro, type OpcionSelectFiltro } from "@/components/shared/select-filtro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type ChipFiltroActivo = {
  id: string;
  etiqueta: string;
};

type TablaToolbarProps = {
  busqueda?: string;
  onBusquedaChange?: (valor: string) => void;
  placeholderBusqueda?: string;
  selectFiltro?: {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: OpcionSelectFiltro[];
    className?: string;
  };
  chips?: ChipFiltroActivo[];
  onLimpiarFiltros?: () => void;
  totalResultados?: number;
  etiquetaResultados?: string;
  extra?: ReactNode;
  className?: string;
};

export function TablaToolbar({
  busqueda,
  onBusquedaChange,
  placeholderBusqueda = "Buscar en esta lista…",
  selectFiltro,
  chips = [],
  onLimpiarFiltros,
  totalResultados,
  etiquetaResultados = "resultados",
  extra,
  className,
}: TablaToolbarProps) {
  const hayFiltros =
    chips.length > 0 || Boolean(busqueda?.trim()) || Boolean(onLimpiarFiltros);

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        {onBusquedaChange ? (
          <div className="relative min-w-0 flex-1 sm:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              type="search"
              value={busqueda ?? ""}
              onChange={(e) => onBusquedaChange(e.target.value)}
              placeholder={placeholderBusqueda}
              className="h-11 rounded-xl pl-9 pr-9"
              aria-label="Buscar en la tabla"
            />
            {busqueda?.trim() ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute top-1/2 right-1 size-8 -translate-y-1/2"
                aria-label="Limpiar búsqueda"
                onClick={() => onBusquedaChange("")}
              >
                <X className="size-4" />
              </Button>
            ) : null}
          </div>
        ) : null}
        {selectFiltro ? (
          <SelectFiltro
            id={selectFiltro.id}
            label={selectFiltro.label}
            value={selectFiltro.value}
            onChange={selectFiltro.onChange}
            options={selectFiltro.options}
            className={cn("sm:w-52", selectFiltro.className)}
          />
        ) : null}
        {extra}
      </div>
      {(chips.length > 0 ||
        totalResultados != null ||
        (hayFiltros && onLimpiarFiltros)) && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {totalResultados != null ? (
            <span className="text-muted-foreground">
              <span className="font-medium text-foreground tabular-nums">
                {totalResultados}
              </span>{" "}
              {etiquetaResultados}
            </span>
          ) : null}
          {chips.map((chip) => (
            <span
              key={chip.id}
              className="rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-xs font-medium text-foreground"
            >
              {chip.etiqueta}
            </span>
          ))}
          {hayFiltros && onLimpiarFiltros ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 text-xs"
              onClick={onLimpiarFiltros}
            >
              Limpiar filtros
            </Button>
          ) : null}
        </div>
      )}
    </div>
  );
}