"use client";

import { Menu } from "lucide-react";
import type { ReactNode } from "react";

import { BarraUtilidades } from "@/components/layout/barra-utilidades";
import { IndicadorPeriodo } from "@/components/layout/indicador-periodo";
import { Migas } from "@/components/layout/migas";
import type { ContextoNav } from "@/config/navegacion";
import { ROLES, type NombreRol } from "@/constants/roles";
import { IndicadorNivel } from "@/features/admin/components/indicador-nivel";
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
        "sticky top-0 z-30 shrink-0 border-b border-border bg-card px-3 py-3.5 sm:px-5 lg:static lg:z-10 lg:px-6",
        className,
      )}
    >
      <h1 className="sr-only">{etiquetaSr}</h1>
      <div
        className={cn(
          "mx-auto grid w-full max-w-7xl gap-2 lg:gap-3",
          "grid-cols-[auto_minmax(0,1fr)_auto]",
          "grid-rows-[auto_auto_auto_auto]",
          "[grid-template-areas:'menu_._utils'_'migas_migas_migas'_'chips_chips_chips'_'slot_slot_slot']",
          "sm:grid-cols-[auto_minmax(0,1fr)_auto_auto]",
          "sm:grid-rows-[auto_auto]",
          "sm:[grid-template-areas:'menu_migas_chips_utils'_'slot_slot_slot_slot']",
          "lg:grid-cols-[minmax(0,1fr)_auto_auto]",
          "lg:[grid-template-areas:'migas_chips_utils'_'slot_slot_slot']",
        )}
      >
        <Button
          type="button"
          variant="secondary"
          size="icon"
          className="shrink-0 max-lg:[grid-area:menu] lg:hidden"
          aria-label="Abrir menú"
          onClick={onAbrirMenu}
        >
          <Menu className="size-5" />
        </Button>

        <Migas
          rol={rol}
          ctx={ctx}
          className="[grid-area:migas] min-w-0 self-center max-sm:pt-0.5"
        />

        <div
          className="[grid-area:chips] flex min-w-0 items-center gap-2 overflow-x-auto sm:justify-end lg:justify-start"
        >
          <IndicadorPeriodo className="shrink-0" />
          {rol === ROLES.ADMINISTRADOR ? (
            <IndicadorNivel className="shrink-0" data-topbar="nivel" />
          ) : null}
        </div>

        <div className="[grid-area:utils] flex shrink-0 items-center justify-end">
          <BarraUtilidades />
        </div>

        {slotRol ? (
          <div className="[grid-area:slot] min-w-0 w-full">{slotRol}</div>
        ) : null}
      </div>
    </header>
  );
}