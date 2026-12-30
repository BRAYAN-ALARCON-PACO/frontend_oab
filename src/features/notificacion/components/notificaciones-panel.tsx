"use client";

export const instant = false;

import { CheckCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { ItemLista } from "@/components/shared/lista-tarjetas";
import { EstadoCarga } from "@/components/shared/estado-carga";
import { EstadoError } from "@/components/shared/estado-error";
import { EstadoVacio } from "@/components/shared/estado-vacio";
import { Button } from "@/components/ui/button";
import { normalizarNombreRol } from "@/constants/roles";
import { useAhora } from "@/features/notificacion/hooks/use-ahora";
import { activarNotificacion } from "@/features/notificacion/lib/activar-notificacion";
import { agruparPorDia } from "@/features/notificacion/lib/agrupar-por-dia";
import {
  estiloTipoNotificacion,
} from "@/features/notificacion/lib/tipo-notificacion-ui";
import { mensajeDesdeApi } from "@/lib/api-error";
import {
  tipoNotificacionSchema,
  type NotificacionMia,
  type TipoNotificacion,
} from "@/schemas/notificacion.schema";
import { notificacionService } from "@/services/notificacion.service";
import { useAuthStore } from "@/stores/auth.store";
import { useNotificacionStore } from "@/stores/notificacion.store";
import { cn } from "@/lib/utils";

const VALORES_TIPO = tipoNotificacionSchema.options;
const PAGE_SIZE = 50;

export function NotificacionesPanel() {
  const router = useRouter();
  const usuario = useAuthStore((s) => s.usuario);
  const rol = normalizarNombreRol(usuario?.rol?.nombre ?? null);
  const sincronizarContador = useNotificacionStore((s) => s.sincronizarContador);
  const ajustarNoLeidas = useNotificacionStore((s) => s.ajustarNoLeidas);
  const setNoLeidas = useNotificacionStore((s) => s.setNoLeidas);
  const ahoraMs = useAhora();

  const [items, setItems] = useState<NotificacionMia[]>([]);
  const [tipoFiltro, setTipoFiltro] = useState<TipoNotificacion | null>(null);
  const [soloNoLeidas, setSoloNoLeidas] = useState(false);
  const [loading, setLoading] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [hayMas, setHayMas] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const lista = await notificacionService.listarMias({
        limit: PAGE_SIZE,
        tipo: tipoFiltro ?? undefined,
        soloNoLeidas,
      });
      setItems(lista);
      setHayMas(lista.length >= PAGE_SIZE);
    } catch (err) {
      setError(mensajeDesdeApi(err));
    } finally {
      setLoading(false);
    }
  }, [tipoFiltro, soloNoLeidas]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void cargar();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [cargar]);

  const grupos = useMemo(
    () => agruparPorDia(items, ahoraMs),
    [items, ahoraMs],
  );

  const marcarLeidaOptimista = useCallback((idNotificacion: number) => {
    setItems((prev) =>
      prev.map((n) =>
        n.idNotificacion === idNotificacion ? { ...n, esLeida: true } : n,
      ),
    );
  }, []);

  const revertirLeidaOptimista = useCallback((idNotificacion: number) => {
    setItems((prev) =>
      prev.map((n) =>
        n.idNotificacion === idNotificacion ? { ...n, esLeida: false } : n,
      ),
    );
  }, []);

  const marcarTodas = async () => {
    try {
      const { actualizadas } = await notificacionService.leerTodas();
      if (actualizadas > 0) setNoLeidas(0);
      else void sincronizarContador();
      setItems((prev) => prev.map((n) => ({ ...n, esLeida: true })));
    } catch (err) {
      setError(mensajeDesdeApi(err));
    }
  };

  const cargarMas = async () => {
    const ultimo = items.at(-1);
    if (!ultimo || cargandoMas) return;
    setCargandoMas(true);
    setError(null);
    try {
      const mas = await notificacionService.listarMas({
        limit: PAGE_SIZE,
        tipo: tipoFiltro ?? undefined,
        soloNoLeidas,
        antesDeId: ultimo.idNotificacion,
      });
      setItems((prev) => [...prev, ...mas]);
      setHayMas(mas.length >= PAGE_SIZE);
    } catch (err) {
      setError(mensajeDesdeApi(err));
    } finally {
      setCargandoMas(false);
    }
  };

  const onActivar = (notificacion: NotificacionMia) => {
    if (!rol) return;
    void activarNotificacion(notificacion, {
      rol,
      router,
      ajustarNoLeidas,
      sincronizarContador,
      marcarLeidaOptimista,
      revertirLeidaOptimista,
    });
  };

  return (
    <div className="space-y-6">
      <div className="glass-card space-y-4 rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold">
            Centro de notificaciones
          </h2>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="gap-1.5"
            onClick={() => void marcarTodas()}
          >
            <CheckCheck className="size-4" />
            Marcar todas
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              tipoFiltro === null
                ? "border-celeste-400/50 bg-celeste-400/10 text-foreground"
                : "border-border text-muted-foreground hover:border-border/80",
            )}
            onClick={() => setTipoFiltro(null)}
          >
            Todos los tipos
          </button>
          {VALORES_TIPO.map((t) => {
            const estilo = estiloTipoNotificacion(t);
            const Icon = estilo.Icon;
            const activo = tipoFiltro === t;
            return (
              <button
                key={t}
                type="button"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  activo
                    ? "border-celeste-400/50 bg-celeste-400/10 text-foreground"
                    : "border-border text-muted-foreground hover:border-border/80",
                )}
                onClick={() => setTipoFiltro(activo ? null : t)}
              >
                <Icon className={cn("size-3.5", estilo.iconColor)} aria-hidden />
                {estilo.etiqueta}
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={soloNoLeidas}
            onChange={(e) => setSoloNoLeidas(e.target.checked)}
            className="size-4 rounded border-border"
          />
          Solo no leídas
        </label>
      </div>

      {loading && !items.length ? (
        <EstadoCarga variante="tarjetas" />
      ) : error && !items.length ? (
        <EstadoError
          descripcion={error}
          accion={
            <Button type="button" size="sm" onClick={() => void cargar()}>
              Reintentar
            </Button>
          }
        />
      ) : !items.length ? (
        <EstadoVacio
          titulo="Sin notificaciones"
          descripcion="No hay notificaciones en la gestión actual."
        />
      ) : (
        <div role="list" className="space-y-6">
          {error ? (
            <p className="text-sm text-muted-foreground">{error}</p>
          ) : null}
          {grupos.map((grupo) => (
            <section key={grupo.titulo}>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                {grupo.titulo}
              </h3>
              <ul className="space-y-3">
                {grupo.items.map((n) => (
                  <li key={n.idNotificacion}>
                    <NotificacionListaItem
                      notificacion={n}
                      onActivar={onActivar}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {hayMas && items.length > 0 ? (
        <div className="flex justify-center">
          <Button
            type="button"
            variant="outline"
            disabled={cargandoMas}
            onClick={() => void cargarMas()}
          >
            {cargandoMas ? "Cargando…" : "Cargar más"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function NotificacionListaItem({
  notificacion,
  onActivar,
}: {
  notificacion: NotificacionMia;
  onActivar: (notificacion: NotificacionMia) => void;
}) {
  const sinLeer = notificacion.esLeida !== true;
  const estilo = estiloTipoNotificacion(notificacion.tipo);
  const Icon = estilo.Icon;
  const mostrarRef =
    notificacion.tipo !== "SISTEMA" &&
    notificacion.idReferencia != null &&
    notificacion.idReferencia > 0;

  return (
    <div
      role="button"
      tabIndex={0}
      className="cursor-pointer rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
              sinLeer ? "font-semibold text-foreground" : "font-medium text-muted-foreground",
            )}
          >
            {notificacion.titulo}
          </span>
        }
        descripcion={notificacion.mensaje}
        fecha={notificacion.fecha}
        meta={
          <span className="inline-flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-muted/60 px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wide dark:bg-muted/40">
              {estilo.etiqueta}
            </span>
            {mostrarRef ? (
              <span className="text-[11px] font-medium text-primary">
                Ver {estilo.etiqueta} #{notificacion.idReferencia}
              </span>
            ) : null}
            {sinLeer ? (
              <span className="size-2 rounded-full bg-celeste-500" aria-label="No leída" />
            ) : null}
          </span>
        }
        className={cn(
          sinLeer && "border-celeste-400/30 bg-celeste-400/5",
        )}
      />
    </div>
  );
}