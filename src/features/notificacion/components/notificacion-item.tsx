"use client";

import { motion } from "motion/react";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { memo } from "react";

import { NotificacionFechaRelativa } from "@/features/notificacion/components/notificacion-fecha-relativa";
import { estiloTipoNotificacion } from "@/features/notificacion/lib/tipo-notificacion-ui";
import type { NotificacionMia } from "@/schemas/notificacion.schema";
import { cn } from "@/lib/utils";

type Props = {
  notificacion: NotificacionMia;
  variante: "compacta" | "completa";
  onActivar: (notificacion: NotificacionMia) => void;
  indiceAnimacion?: number;
};

function NotificacionItemInner({
  notificacion,
  variante,
  onActivar,
  indiceAnimacion = 0,
}: Props) {
  const sinLeer = notificacion.esLeida !== true;
  const estilo = estiloTipoNotificacion(notificacion.tipo);
  const Icon = estilo.Icon;
  const mostrarRef =
    notificacion.tipo !== "SISTEMA" &&
    notificacion.idReferencia != null &&
    notificacion.idReferencia > 0;

  const tituloLineas = variante === "compacta" ? "line-clamp-1" : "line-clamp-2";
  const mensajeLineas =
    variante === "compacta" ? "line-clamp-2" : "line-clamp-none";

  const contenido = (
    <div role="listitem" className="relative">
      {sinLeer ? (
        <span
          className={cn(
            "absolute bottom-2 left-0 top-2 w-[3px] rounded-full",
            estilo.accentBar,
          )}
          aria-hidden
        />
      ) : null}
      <button
        type="button"
        className={cn(
          "group flex w-full gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-200",
          sinLeer
            ? "bg-celeste-400/8 hover:bg-celeste-400/12 dark:bg-celeste-400/10 dark:hover:bg-celeste-400/15"
            : "bg-transparent hover:bg-muted/40",
          sinLeer ? "pl-4" : "pl-3",
        )}
        onClick={() => onActivar(notificacion)}
      >
        <span
          className={cn(
            "relative flex size-10 shrink-0 items-center justify-center rounded-xl shadow-sm",
            estilo.medallion,
          )}
        >
          <span
            className="pointer-events-none absolute inset-0 rounded-xl bg-white/25 dark:bg-white/5"
            aria-hidden
          />
          <Icon className={cn("relative size-[18px]", estilo.iconColor)} aria-hidden />
        </span>

        <span className="min-w-0 flex-1">
          <span
            className={cn(
              "font-display text-sm leading-snug",
              tituloLineas,
              sinLeer ? "font-semibold text-foreground" : "font-medium text-muted-foreground",
            )}
          >
            {notificacion.titulo}
          </span>
          <span
            className={cn(
              "mt-0.5 block text-xs text-muted-foreground",
              mensajeLineas,
            )}
          >
            {notificacion.mensaje}
          </span>
          <span className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
            <span className="rounded-md bg-muted/60 px-1.5 py-0.5 font-medium uppercase tracking-wide dark:bg-muted/40">
              {estilo.etiqueta}
            </span>
            <NotificacionFechaRelativa
              fecha={notificacion.fecha}
              className="tabular-nums"
            />
            {mostrarRef ? (
              <span className="inline-flex items-center gap-0.5 rounded-md border border-border/60 bg-card/50 px-1.5 py-0.5 text-[10px] font-medium text-primary dark:border-white/10">
                Ver {estilo.etiqueta} #{notificacion.idReferencia}
                <ArrowUpRight className="size-3" aria-hidden />
              </span>
            ) : null}
          </span>
        </span>

        <span className="flex shrink-0 flex-col items-center justify-center gap-1 self-center">
          {sinLeer ? (
            <span className="relative flex size-2.5 items-center justify-center">
              <span className="absolute size-2.5 rounded-full bg-celeste-500 motion-safe:animate-pulse motion-safe:shadow-[0_0_6px_rgba(56,189,248,0.8)]" />
              <span className="sr-only">No leída</span>
            </span>
          ) : null}
          <ChevronRight
            className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
            aria-hidden
          />
        </span>
      </button>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: indiceAnimacion * 0.02,
        duration: 0.2,
      }}
    >
      {contenido}
    </motion.div>
  );
}

export const NotificacionItem = memo(NotificacionItemInner);