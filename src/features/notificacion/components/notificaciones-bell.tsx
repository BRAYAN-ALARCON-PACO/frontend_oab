"use client";

export const instant = false;

import { Bell } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { normalizarNombreRol } from "@/constants/roles";
import {
  paginaNotificacionesPorRol,
  rutaDesdeNotificacion,
} from "@/features/notificacion/lib/ruta-notificacion";
import { formatearFechaCorta } from "@/lib/dates";
import { mensajeDesdeApi } from "@/lib/api-error";
import type { NotificacionMia } from "@/schemas/notificacion.schema";
import { notificacionService } from "@/services/notificacion.service";
import { useAuthStore } from "@/stores/auth.store";
import { useNotificacionStore } from "@/stores/notificacion.store";
import { cn } from "@/lib/utils";

const INTERVALO_MS = 45_000;

function truncar(texto: string, max = 120): string {
  if (texto.length <= max) return texto;
  return `${texto.slice(0, max - 1)}…`;
}

export function NotificacionesBell() {
  const router = useRouter();
  const usuario = useAuthStore((s) => s.usuario);
  const rol = normalizarNombreRol(usuario?.rol?.nombre ?? null);
  const noLeidas = useNotificacionStore((s) => s.noLeidas);
  const sincronizarContador = useNotificacionStore((s) => s.sincronizarContador);
  const ajustarNoLeidas = useNotificacionStore((s) => s.ajustarNoLeidas);
  const setNoLeidas = useNotificacionStore((s) => s.setNoLeidas);

  const [abierto, setAbierto] = useState(false);
  const [items, setItems] = useState<NotificacionMia[]>([]);
  const [cargandoLista, setCargandoLista] = useState(false);
  const [errorLista, setErrorLista] = useState<string | null>(null);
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
    const id = window.setInterval(() => {
      if (document.hidden) return;
      cargarContador();
    }, INTERVALO_MS);

    const onVisibilidad = () => {
      if (!document.hidden) cargarContador();
    };
    document.addEventListener("visibilitychange", onVisibilidad);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibilidad);
    };
  }, [cargarContador]);

  const cargarLista = useCallback(async () => {
    setCargandoLista(true);
    setErrorLista(null);
    try {
      const lista = await notificacionService.listarMias({
        limit: 10,
      });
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
    if (!abierto) {
      noLeidasAnteriorRef.current = noLeidas;
      return;
    }
    if (noLeidas > noLeidasAnteriorRef.current) {
      const timer = window.setTimeout(() => {
        void cargarLista();
      }, 0);
      noLeidasAnteriorRef.current = noLeidas;
      return () => window.clearTimeout(timer);
    }
    noLeidasAnteriorRef.current = noLeidas;
  }, [abierto, noLeidas, cargarLista]);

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
      toast.error(mensajeDesdeApi(err));
    }
  };

  const alClicItem = async (notificacion: NotificacionMia) => {
    if (!rol) return;
    const destino = rutaDesdeNotificacion(notificacion, rol);
    const leida = notificacion.esLeida === true;

    if (!leida) {
      ajustarNoLeidas(-1);
      setItems((prev) =>
        prev.map((n) =>
          n.idNotificacion === notificacion.idNotificacion
            ? { ...n, esLeida: true }
            : n,
        ),
      );
      void notificacionService.marcarLeida(notificacion.idNotificacion).catch(() => {
        ajustarNoLeidas(1);
        void sincronizarContador();
      });
    }

    setAbierto(false);
    router.push(destino);
  };

  if (!rol) return null;

  const hrefTodas = paginaNotificacionesPorRol(rol);

  return (
    <DropdownMenu open={abierto} onOpenChange={setAbierto}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="relative shrink-0"
          aria-label={etiquetaContador}
        >
          <Bell className="h-5 w-5" aria-hidden />
          {noLeidas > 0 ? (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">
              {noLeidas > 9 ? "9+" : noLeidas}
            </span>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 sm:w-96">
        <DropdownMenuLabel className="flex items-center justify-between gap-2">
          <span>Notificaciones</span>
          {noLeidas > 0 ? (
            <button
              type="button"
              className="text-xs font-normal text-primary hover:underline"
              onClick={() => void marcarTodas()}
            >
              Marcar todas como leídas
            </button>
          ) : null}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {cargandoLista ? (
          <div className="space-y-2 p-2">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : errorLista ? (
          <p className="px-3 py-4 text-sm text-muted-foreground">{errorLista}</p>
        ) : items.length === 0 ? (
          <p className="px-3 py-4 text-sm text-muted-foreground">
            No hay notificaciones recientes.
          </p>
        ) : (
          <div className="max-h-80 overflow-y-auto">
            {items.map((n) => {
              const fechaLabel = formatearFechaCorta(n.fecha);
              const sinLeer = n.esLeida !== true;
              return (
                <DropdownMenuItem
                  key={n.idNotificacion}
                  className="cursor-pointer flex-col items-start gap-0.5 py-2.5"
                  onSelect={(e) => {
                    e.preventDefault();
                    void alClicItem(n);
                  }}
                >
                  <div className="flex w-full gap-2">
                    <span
                      className={cn(
                        "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                        sinLeer ? "bg-primary" : "bg-transparent",
                      )}
                      aria-hidden
                    />
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-1 text-sm font-medium">
                        {n.titulo}
                      </span>
                      <span className="line-clamp-2 text-xs text-muted-foreground">
                        {truncar(n.mensaje)}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {fechaLabel}
                      </span>
                    </span>
                  </div>
                </DropdownMenuItem>
              );
            })}
          </div>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={hrefTodas} className="w-full justify-center text-sm">
            Ver todas
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}