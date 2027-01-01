"use client";

import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const estilos = {
  info: {
    icon: Info,
    box: "border-celeste-500/30 bg-celeste-500/5 text-foreground",
    iconClass: "text-celeste-600 dark:text-celeste-400",
  },
  exito: {
    icon: CheckCircle2,
    box: "border-emerald-500/30 bg-emerald-500/5 text-foreground",
    iconClass: "text-emerald-600 dark:text-emerald-400",
  },
  advertencia: {
    icon: AlertTriangle,
    box: "border-amber-500/30 bg-amber-500/5 text-foreground",
    iconClass: "text-amber-600 dark:text-amber-400",
  },
  error: {
    icon: AlertCircle,
    box: "border-destructive/30 bg-destructive/5 text-foreground",
    iconClass: "text-destructive",
  },
} as const;

export function Aviso({
  variante,
  titulo,
  descripcion,
  accion,
  onCerrar,
  className,
}: {
  variante: keyof typeof estilos;
  titulo?: string;
  descripcion: ReactNode;
  accion?: ReactNode;
  onCerrar?: () => void;
  className?: string;
}) {
  const { icon: Icon, box, iconClass } = estilos[variante];

  return (
    <div
      role={variante === "error" ? "alert" : "status"}
      className={cn(
        "relative flex gap-3 rounded-xl border px-4 py-3 text-sm",
        box,
        className,
      )}
    >
      <Icon className={cn("mt-0.5 size-5 shrink-0", iconClass)} aria-hidden />
      <div className="min-w-0 flex-1 space-y-1">
        {titulo ? <p className="font-semibold">{titulo}</p> : null}
        <div className="text-muted-foreground [&_p]:text-foreground">{descripcion}</div>
        {accion ? <div className="pt-2">{accion}</div> : null}
      </div>
      {onCerrar ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute top-1 right-1 size-9 shrink-0"
          aria-label="Cerrar aviso"
          onClick={onCerrar}
        >
          <X className="size-4" />
        </Button>
      ) : null}
    </div>
  );
}