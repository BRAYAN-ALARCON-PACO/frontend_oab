"use client";

import { Menu } from "lucide-react";
import type { ReactNode } from "react";

import { BarraUtilidades } from "@/components/layout/barra-utilidades";
import { IndicadorPeriodo } from "@/components/layout/indicador-periodo";
import { Migas } from "@/components/layout/migas";
import type { ContextoNav } from "@/config/navegacion";
import type { NombreRol } from "@/constants/roles";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function BarraSuperior({
  rol,
  ctx,
  etiquetaSr,
  slotRol,
  onAbrirMenu,
  className,
}: {
  rol: NombreRol;
  ctx: ContextoNav;
  etiquetaSr: string;
  slotRol?: ReactNode;
  onAbrirMenu: () => void;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "z-10 shrink-0 border-b border-border bg-card px-3 py-3.5 sm:px-5 lg:px-6",
        className,
      )}
    >
      <h1 className="sr-only">{etiquetaSr}</h1>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 lg:gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="shrink-0 lg:hidden"
            aria-label="Abrir menú"
            onClick={onAbrirMenu}
          >
            <Menu className="size-5" />
          </Button>
          <Migas rol={rol} ctx={ctx} className="hidden min-w-0 sm:flex" />
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <IndicadorPeriodo className="hidden sm:inline-flex" />
            <div className="hidden sm:flex">
              <BarraUtilidades />
            </div>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <Migas rol={rol} ctx={ctx} className="sm:hidden" />
          {slotRol ? (
            <div className="min-w-0 flex-1 overflow-x-auto">{slotRol}</div>
          ) : (
            <div className="hidden flex-1 lg:block" />
          )}
          <div className="flex shrink-0 items-center gap-2 overflow-x-auto lg:hidden">
            <IndicadorPeriodo />
            <BarraUtilidades />
          </div>
        </div>
      </div>
    </header>
  );
}