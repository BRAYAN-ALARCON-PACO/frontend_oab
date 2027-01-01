"use client";

export const instant = false;

import { Bell, CheckCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { avisos } from "@/lib/avisos";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { normalizarNombreRol } from "@/constants/roles";
import { NotificacionItem } from "@/features/notificacion/components/notificacion-item";
import { useAhora } from "@/features/notificacion/hooks/use-ahora";
import { activarNotificacion } from "@/features/notificacion/lib/activar-notificacion";
import { agruparPorDia } from "@/features/notificacion/lib/agrupar-por-dia";
import { paginaNotificacionesPorRol } from "@/features/notificacion/lib/ruta-notificacion";
import { mensajeDesdeApi } from "@/lib/api-error";
import type { NotificacionMia } from "@/schemas/notificacion.schema";
import { notificacionService } from "@/services/notificacion.service";
import { useAuthStore } from "@/stores/auth.store";
import { useNotificacionStore } from "@/stores/notificacion.store";
import { cn } from "@/lib/utils";

const INTERVALO_BASE_MS = 45_000;
const INTERVALO_JITTER_MS = 10_000;

function intervaloContadorMs(): number {
  const jitter =
    (Math.random() * 2 - 1) * INTERVALO_JITTER_MS;
  return Math.max(5_000, INTERVALO_BASE_MS + jitter);
}

type FiltroBell = "todas" | "no-leidas";

export function NotificacionesBell() {
  const router = useRouter();
  const usuario = useAuthStore((s) => s.usuario);
  const rol = normalizarNombreRol(usuario?.rol?.nombre ?? null);
  const noLeidas = useNotificacionStore((s) => s.noLeidas);
  const sincronizarContador = useNotificacionStore((s) => s.sincronizarContador);
  const ajustarNoLeidas = useNotificacionStore((s) => s.ajustarNoLeidas);
  const setNoLeidas = useNotificacionStore((s) => s.setNoLeidas);
  const ahoraMs = useAhora();

  const [abierto, setAbierto] = useState(false);
  const [items, setItems] = useState<NotificacionMia[]>([]);
  const [cargandoLista, setCargandoLista] = useState(false);
  const [errorLista, setErrorLista] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<FiltroBell>("todas");
  const [pingBadge, setPingBadge] = useState(false);
  const noLeidasAnteriorRef = useRef(noLeidas);

  const etiquetaContador =
    noLeidas === 0
      ? "Notificaciones, ninguna sin leer"
      : `Notificaciones, ${noLeidas > 9 ? "más de 9" : noLeidas} sin leer`;

  const cargarContador = useCallback(() => {
    void sincronizarContador();
  }, [sincronizarContador]);

  useEffect(() => {
    cargarContador();
    let timeoutId = 0;
    let cancelado = false;

    const programar = () => {
      timeoutId = window.setTimeout(() => {
        if (cancelado) return;
        if (!document.hidden) {
          cargarContador();
        }
        programar();
      }, intervaloContadorMs());
    };
    programar();

    const onVisibilidad = () => {
      if (!document.hidden) cargarContador();
    };
    document.addEventListener("visibilitychange", onVisibilidad);
    return () => {
      cancelado = true;
      window.clearTimeout(timeoutId);
      document.removeEventListener("visibilitychange", onVisibilidad);
    };
  }, [cargarContador]);

  useEffect(() => {
    if (noLeidas > noLeidasAnteriorRef.current) {
      setPingBadge(true);
      const t = window.setTimeout(() => setPingBadge(false), 1000);
      noLeidasAnteriorRef.current = noLeidas;
      return () => window.clearTimeout(t);
    }
    noLeidasAnteriorRef.current = noLeidas;
  }, [noLeidas]);

  const cargarLista = useCallback(async () => {
    setCargandoLista(true);
    setErrorLista(null);
    try {
      const lista = await notificacionService.listarMias({ limit: 10 });
      setItems(lista);
    } catch (err) {
      setErrorLista(mensajeDesdeApi(err));
    } finally {
      setCargandoLista(false);
    }
  }, []);

  useEffect(() => {
    if (!abierto) return;
    const timer = window.setTimeout(() => {
      void cargarLista();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [abierto, cargarLista]);

  useEffect(() => {
    if (!abierto) return;
    if (noLeidas > noLeidasAnteriorRef.current) {
      const timer = window.setTimeout(() => {
        void cargarLista();
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [abierto, noLeidas, cargarLista]);

  const itemsFiltrados = useMemo(() => {
    if (filtro === "no-leidas") {
      return items.filter((n) => n.esLeida !== true);
    }
    return items;
  }, [filtro, items]);

  const grupos = useMemo(
    () => agruparPorDia(itemsFiltrados, ahoraMs),
    [itemsFiltrados, ahoraMs],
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
      if (actualizadas > 0) {
        setNoLeidas(0);
      } else {
        void sincronizarContador();
      }
      setItems((prev) => prev.map((n) => ({ ...n, esLeida: true })));
    } catch (err) {
      avisos.error(mensajeDesdeApi(err));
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
      onCerrarPanel: () => setAbierto(false),
    });
  };

  if (!rol) return null;

  const hrefTodas = paginaNotificacionesPorRol(rol);

  return (
    <DropdownMenu open={abierto} onOpenChange={setAbierto}>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {noLeidas === 0
          ? "Sin notificaciones nuevas"
          : `${noLeidas > 9 ? "Más de 9" : noLeidas} notificaciones sin leer`}
      </span>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="relative size-10 shrink-0"
          data-topbar="campana"
          aria-label={etiquetaContador}
        >
          <Bell className="h-5 w-5" aria-hidden />
          {noLeidas > 0 ? (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center">
              {pingBadge ? (
                <span
                  className="absolute inline-flex h-full w-full motion-safe:animate-ping rounded-full bg-celeste-400/70"
                  aria-hidden
                />
              ) : null}
              <span className="relative flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-to-br from-celeste-400 to-sky-600 px-1 text-[10px] font-semibold text-white shadow-sm">
                {noLeidas > 9 ? "9+" : noLeidas}
              </span>
            </span>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className={cn(
          "glass-panel glow-border w-[min(26rem,calc(100vw-1.5rem))] max-w-none border-0 p-0 shadow-[var(--shadow-glass)] backdrop-blur-md",
        )}
      >
        <div className="border-b border-white/10 px-4 py-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold">
                Centro de notificaciones
              </h2>
              {noLeidas > 0 ? (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  <span className="rounded-full bg-celeste-400/15 px-2 py-0.5 font-medium text-celeste-700 dark:text-celeste-300">
                    {noLeidas > 9 ? "9+" : noLeidas} nuevas
                  </span>
                </p>
              ) : null}
            </div>
            {noLeidas > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 gap-1 text-xs"
                onClick={() => void marcarTodas()}
              >
                <CheckCheck className="size-3.5" />
                Marcar todas
              </Button>
            ) : null}
          </div>
          <div
            className="mt-3 flex rounded-lg border border-border/60 bg-muted/40 p-0.5 text-xs"
            role="group"
            aria-label="Filtrar notificaciones"
          >
            {(
              [
                ["todas", "Todas"],
                ["no-leidas", "No leídas"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={cn(
                  "flex-1 rounded-md px-2 py-1.5 font-medium transition-colors",
                  filtro === value
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
                aria-pressed={filtro === value}
                onClick={() => setFiltro(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-[70vh] overflow-y-auto px-2 py-2">
          {cargandoLista ? (
            <div className="space-y-2 p-2" aria-busy="true">
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
          ) : errorLista ? (
            <div className="space-y-3 px-3 py-6 text-center">
              <p className="text-sm text-muted-foreground">{errorLista}</p>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => void cargarLista()}
              >
                Reintentar
              </Button>
            </div>
          ) : itemsFiltrados.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
              <Sparkles className="size-8 text-celeste-400/60" aria-hidden />
              <p className="font-display text-sm font-medium">Todo al día</p>
              <p className="text-xs text-muted-foreground">
                No hay notificaciones que mostrar.
              </p>
            </div>
          ) : (
            <div role="list" className="space-y-3">
              {grupos.map((grupo) => (
                <section key={grupo.titulo}>
                  <h3 className="sticky top-0 z-10 mb-1 bg-popover/95 px-2 py-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground backdrop-blur-sm">
                    {grupo.titulo}
                  </h3>
                  <div className="space-y-1">
                    {grupo.items.map((n, idxEnSeccion) => (
                      <NotificacionItem
                        key={n.idNotificacion}
                        notificacion={n}
                        variante="compacta"
                        indiceAnimacion={idxEnSeccion}
                        onActivar={onActivar}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-white/10 px-4 py-3">
          <Button asChild variant="ghost" className="h-9 w-full text-sm">
            <Link href={hrefTodas}>Ver todas las notificaciones</Link>
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}