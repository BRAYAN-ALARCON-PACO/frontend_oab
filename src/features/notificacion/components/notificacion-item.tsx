"use client";

import { motion } from "motion/react";
import { memo } from "react";

import { ItemLista } from "@/components/shared/lista-tarjetas";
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
  const tituloLineas = variante === "compacta" ? "line-clamp-1" : "line-clamp-2";
  const mensajeLineas =
    variante === "compacta" ? "line-clamp-2" : "line-clamp-none";
  const mostrarRef =
    notificacion.tipo !== "SISTEMA" &&
    notificacion.idReferencia != null &&
    notificacion.idReferencia > 0;

  return (
    <motion.div
      role="listitem"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: indiceAnimacion * 0.02,
        duration: 0.2,
      }}
    >
      <motion.div
        role="button"
        tabIndex={0}
        className="cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={() => onActivar(notificacion)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onActivar(notificacion);
          }
        }}
      >
        <ItemLista
          icono={
            <span
              className={cn(
                "flex size-10 items-center justify-center rounded-xl shadow-sm",
                estilo.medallion,
              )}
            >
              <Icon className={cn("size-[18px]", estilo.iconColor)} aria-hidden />
            </span>
          }
          titulo={
            <span
              className={cn(
                "font-display text-sm leading-snug",
                tituloLineas,
                sinLeer
                  ? "font-semibold text-foreground"
                  : "font-medium text-muted-foreground",
              )}
            >
              {notificacion.titulo}
            </span>
          }
          descripcion={
            <span className={cn("text-xs text-muted-foreground", mensajeLineas)}>
              {notificacion.mensaje}
            </span>
          }
          fecha={notificacion.fecha}
          meta={
            <span className="inline-flex flex-wrap items-center gap-2 text-[11px]">
              <span className="rounded-md bg-muted/60 px-1.5 py-0.5 font-medium uppercase tracking-wide dark:bg-muted/40">
                {estilo.etiqueta}
              </span>
              {mostrarRef ? (
                <span className="font-medium text-primary">
                  #{notificacion.idReferencia}
                </span>
              ) : null}
            </span>
          }
          className={cn(sinLeer && "border-celeste-400/30 bg-celeste-400/5")}
        />
      </motion.div>
    </motion.div>
  );
}

export const NotificacionItem = memo(NotificacionItemInner);