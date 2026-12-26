"use client";

export const instant = false;

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { normalizarNombreRol } from "@/constants/roles";
import { rutaDesdeNotificacion } from "@/features/notificacion/lib/ruta-notificacion";
import { formatearFechaCorta } from "@/lib/dates";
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

const TIPOS: { value: "" | TipoNotificacion; label: string }[] = [
  { value: "", label: "Todos" },
  ...VALORES_TIPO.map((v: TipoNotificacion) => ({
    value: v,
    label: v.charAt(0) + v.slice(1).toLowerCase().replace(/_/g, " "),
  })),
];

export function NotificacionesPanel() {
  const router = useRouter();
  const usuario = useAuthStore((s) => s.usuario);
  const rol = normalizarNombreRol(usuario?.rol?.nombre ?? null);
  const sincronizarContador = useNotificacionStore((s) => s.sincronizarContador);
  const ajustarNoLeidas = useNotificacionStore((s) => s.ajustarNoLeidas);
  const setNoLeidas = useNotificacionStore((s) => s.setNoLeidas);

  const [items, setItems] = useState<NotificacionMia[]>([]);
  const [tipo, setTipo] = useState<"" | TipoNotificacion>("");
  const [soloNoLeidas, setSoloNoLeidas] = useState(false);
  const [loading, setLoading] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [hayMas, setHayMas] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const PAGE_SIZE = 50;

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const lista = await notificacionService.listarMias({
        limit: PAGE_SIZE,
        tipo: tipo || undefined,
        soloNoLeidas,
      });
      setItems(lista);
      setHayMas(lista.length >= PAGE_SIZE);
    } catch (err) {
      setError(mensajeDesdeApi(err));
    } finally {
      setLoading(false);
    }
  }, [tipo, soloNoLeidas]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void cargar();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [cargar]);

  const cargarMas = async () => {
    const ultimo = items.at(-1);
    if (!ultimo || cargandoMas) return;
    setCargandoMas(true);
    setError(null);
    try {
      const mas = await notificacionService.listarMas({
        limit: PAGE_SIZE,
        tipo: tipo || undefined,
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

  const abrir = async (n: NotificacionMia) => {
    if (!rol) return;
    const sinLeer = n.esLeida !== true;
    if (sinLeer) {
      ajustarNoLeidas(-1);
      setItems((prev) =>
        prev.map((item) =>
          item.idNotificacion === n.idNotificacion
            ? { ...item, esLeida: true }
            : item,
        ),
      );
      void notificacionService.marcarLeida(n.idNotificacion).catch(() => {
        ajustarNoLeidas(1);
        void sincronizarContador();
      });
    }
    router.push(rutaDesdeNotificacion(n, rol));
  };

  const marcarUna = async (n: NotificacionMia) => {
    if (n.esLeida === true) return;
    ajustarNoLeidas(-1);
    setItems((prev) =>
      prev.map((item) =>
        item.idNotificacion === n.idNotificacion
          ? { ...item, esLeida: true }
          : item,
      ),
    );
    try {
      await notificacionService.marcarLeida(n.idNotificacion);
    } catch {
      ajustarNoLeidas(1);
      void sincronizarContador();
    }
  };

  if (loading && !items.length) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="max-w-xs space-y-1.5">
          <Label htmlFor="filtro-tipo-notif">Tipo</Label>
          <select
            id="filtro-tipo-notif"
            className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm"
            value={tipo}
            onChange={(e) =>
              setTipo(e.target.value as "" | TipoNotificacion)
            }
          >
            {TIPOS.map((op) => (
              <option key={op.label} value={op.value}>
                {op.label}
              </option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={soloNoLeidas}
            onChange={(e) => setSoloNoLeidas(e.target.checked)}
          />
          Solo no leídas
        </label>
        <Button type="button" variant="secondary" size="sm" onClick={() => void marcarTodas()}>
          Marcar todas como leídas
        </Button>
      </div>

      {error ? (
        <Card>
          <CardContent className="py-8 text-sm text-muted-foreground">
            {error}
          </CardContent>
        </Card>
      ) : !items.length ? (
        <Card>
          <CardContent className="py-8 text-sm text-muted-foreground">
            No hay notificaciones en la gestión actual.
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-3">
          {items.map((n) => {
            const sinLeer = n.esLeida !== true;
            return (
              <li key={n.idNotificacion}>
                <Card
                  className={cn(
                    "cursor-pointer transition-colors hover:bg-muted/40",
                    sinLeer && "border-primary/30",
                  )}
                  role="button"
                  tabIndex={0}
                  onClick={() => void abrir(n)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      void abrir(n);
                    }
                  }}
                >
                  <CardHeader className="pb-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle className="flex items-center gap-2 text-base">
                        {sinLeer ? (
                          <span
                            className="h-2 w-2 rounded-full bg-primary"
                            aria-hidden
                          />
                        ) : null}
                        {n.titulo}
                      </CardTitle>
                      <div className="flex items-center gap-2">
                        <Badge variant="muted">{n.tipo}</Badge>
                        {sinLeer ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-8 text-xs"
                            onClick={(e) => {
                              e.stopPropagation();
                              void marcarUna(n);
                            }}
                          >
                            Marcar leída
                          </Button>
                        ) : null}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {formatearFechaCorta(n.fecha)}
                    </p>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    {n.mensaje}
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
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