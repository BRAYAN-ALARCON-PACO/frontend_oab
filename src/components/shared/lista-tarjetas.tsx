"use client";

import type { ReactNode } from "react";
import { useMemo, useState } from "react";

import { BadgeEstado, type TipoBadgeEstado } from "@/components/shared/badge-estado";
import { EstadoCarga } from "@/components/shared/estado-carga";
import { EstadoError } from "@/components/shared/estado-error";
import { EstadoVacio } from "@/components/shared/estado-vacio";
import { Button } from "@/components/ui/button";
import { useDestacarReferencia } from "@/features/notificacion/lib/referencia-destacada";
import {
  diasDesdeHoyLaPaz,
  diaNotificacionLaPaz,
} from "@/features/notificacion/lib/fecha-relativa";
import { useAhora } from "@/features/notificacion/hooks/use-ahora";
import { etiquetaFecha } from "@/lib/dates";
import { cn } from "@/lib/utils";

export type EstadoItemLista = {
  tipo: TipoBadgeEstado;
  valor: string | number | boolean;
};

type ItemListaProps = {
  icono?: ReactNode;
  titulo: ReactNode;
  descripcion?: ReactNode;
  fecha?: string;
  estado?: EstadoItemLista;
  meta?: ReactNode;
  acciones?: ReactNode;
  destacado?: number | null;
  children?: ReactNode;
  className?: string;
};

export function ItemLista({
  icono,
  titulo,
  descripcion,
  fecha,
  estado,
  meta,
  acciones,
  destacado,
  children,
  className,
}: ItemListaProps) {
  const ahoraMs = useAhora();
  const fechaLabel = fecha ? etiquetaFecha(fecha, ahoraMs) : null;

  return (
    <article
      className={cn(
        "rounded-2xl border border-border bg-card p-4 transition-shadow hover:shadow-md",
        className,
      )}
      {...(destacado != null
        ? { "data-ref-id": String(destacado) }
        : {})}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 gap-3">
          {icono ? (
            <div className="shrink-0 text-muted-foreground">{icono}</div>
          ) : null}
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold leading-snug text-foreground">{titulo}</h3>
            {descripcion ? (
              <p className="mt-1 text-sm text-muted-foreground">{descripcion}</p>
            ) : null}
            {meta ? <div className="mt-2 text-xs text-muted-foreground">{meta}</div> : null}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          {fechaLabel ? (
            <time className="text-xs text-muted-foreground" dateTime={fecha}>
              {fechaLabel}
            </time>
          ) : null}
          {estado ? (
            <BadgeEstado tipo={estado.tipo} valor={estado.valor} />
          ) : null}
        </div>
      </div>
      {children ? <div className="mt-3 text-sm">{children}</div> : null}
      {acciones ? (
        <div className="mt-3 flex flex-wrap gap-2 border-t border-border/60 pt-3">
          {acciones}
        </div>
      ) : null}
    </article>
  );
}

type SeccionDia = "Hoy" | "Ayer" | "Esta semana" | "Anteriores";

function seccionDia(fecha: string, ahoraMs: number): SeccionDia {
  const dias = diasDesdeHoyLaPaz(fecha, ahoraMs);
  if (dias <= 0) return "Hoy";
  if (dias === 1) return "Ayer";
  if (dias >= 2 && dias < 7) return "Esta semana";
  return "Anteriores";
}

type ListaTarjetasProps<T> = {
  items: T[];
  claveDe: (item: T) => string | number;
  renderItem: (item: T) => ReactNode;
  fechaDe?: (item: T) => string;
  agruparPorDia?: boolean;
  mostrarInicialmente?: number;
  referenciaId?: number | null;
  referenciaGetId?: (item: T) => number | null | undefined;
  referenciaCargado?: boolean;
  onReferenciaLimpiar?: () => void;
  vacio: { titulo: string; descripcion?: string };
  cargando?: boolean;
  error?: string | null;
  onReintentar?: () => void;
  className?: string;
};

export function ListaTarjetas<T>({
  items,
  claveDe,
  renderItem,
  fechaDe,
  agruparPorDia,
  mostrarInicialmente = 20,
  referenciaId,
  referenciaGetId,
  referenciaCargado = true,
  onReferenciaLimpiar,
  vacio,
  cargando,
  error,
  onReintentar,
  className,
}: ListaTarjetasProps<T>) {
  const ahoraMs = useAhora();
  const [extra, setExtra] = useState(0);

  const indiceRef = useMemo(() => {
    if (referenciaId == null || !referenciaGetId) return -1;
    return items.findIndex((it) => referenciaGetId(it) === referenciaId);
  }, [items, referenciaGetId, referenciaId]);

  const limiteVisible = useMemo(() => {
    let base = mostrarInicialmente + extra;
    if (indiceRef >= 0 && indiceRef >= base) {
      base = indiceRef + 1;
    }
    return Math.min(base, items.length);
  }, [extra, indiceRef, items.length, mostrarInicialmente]);

  const visibles = useMemo(
    () => items.slice(0, limiteVisible),
    [items, limiteVisible],
  );

  useDestacarReferencia({
    ref: referenciaId ?? null,
    items,
    cargado: referenciaCargado && !cargando,
    getId: referenciaGetId ?? (() => null),
    limpiar: onReferenciaLimpiar ?? (() => undefined),
  });

  const grupos = useMemo(() => {
    if (!agruparPorDia || !fechaDe) {
      return [{ titulo: null as string | null, items: visibles }];
    }
    const orden: SeccionDia[] = ["Hoy", "Ayer", "Esta semana", "Anteriores"];
    const map = new Map<SeccionDia, T[]>();
    for (const t of orden) map.set(t, []);
    for (const item of visibles) {
      const f = fechaDe(item);
      const dia = diaNotificacionLaPaz(f);
      map.get(seccionDia(dia, ahoraMs))!.push(item);
    }
    return orden
      .map((titulo) => ({ titulo, items: map.get(titulo)! }))
      .filter((g) => g.items.length > 0);
  }, [agruparPorDia, ahoraMs, fechaDe, visibles]);

  if (cargando) {
    return <EstadoCarga variante="tarjetas" className={className} />;
  }
  if (error) {
    return (
      <EstadoError
        className={className}
        descripcion={error}
        accion={
          onReintentar ? (
            <Button type="button" onClick={onReintentar}>
              Reintentar
            </Button>
          ) : undefined
        }
      />
    );
  }
  if (items.length === 0) {
    return (
      <EstadoVacio
        className={className}
        titulo={vacio.titulo}
        descripcion={vacio.descripcion}
      />
    );
  }

  return (
    <div className={cn("space-y-6", className)}>
      {grupos.map((grupo) => (
        <section key={grupo.titulo ?? "lista"} className="space-y-3">
          {grupo.titulo ? (
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              {grupo.titulo}
            </h2>
          ) : null}
          <ul className="space-y-3">
            {grupo.items.map((item) => (
              <li key={claveDe(item)}>{renderItem(item)}</li>
            ))}
          </ul>
        </section>
      ))}
      {limiteVisible < items.length ? (
        <Button
          type="button"
          variant="secondary"
          className="w-full sm:w-auto"
          onClick={() => setExtra((e) => e + mostrarInicialmente)}
        >
          Ver más
        </Button>
      ) : null}
    </div>
  );
}