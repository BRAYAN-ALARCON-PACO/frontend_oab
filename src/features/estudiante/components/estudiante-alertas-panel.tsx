"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AvisoReferenciaAusente,
  avisoReferenciaAusenteVisible,
  propsReferencia,
  ReferenciaDestacadaSuspense,
  useDestacarReferencia,
  useReferenciaDestacada,
} from "@/features/notificacion/lib/referencia-destacada";
import type { AlertaEstudianteItem } from "@/schemas/estudiante-alertas.schema";
import { mensajeDesdeApi } from "@/lib/api-error";
import { estudianteService } from "@/services/estudiante.service";
import { cn } from "@/lib/utils";

function varianteNivel(nivel: number): "warning" | "muted" | "default" {
  if (nivel >= 3) return "warning";
  if (nivel >= 2) return "default";
  return "muted";
}

const getIdAlerta = (a: AlertaEstudianteItem) => a.idAlerta;

export function EstudianteAlertasPanel() {
  return (
    <ReferenciaDestacadaSuspense>
      <EstudianteAlertasPanelInner />
    </ReferenciaDestacadaSuspense>
  );
}

function EstudianteAlertasPanelInner() {
  const { ref, limpiar } = useReferenciaDestacada();
  const [items, setItems] = useState<AlertaEstudianteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [soloActivas, setSoloActivas] = useState(true);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await estudianteService.misAlertas());
    } catch (err) {
      setError(mensajeDesdeApi(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void cargar();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [cargar]);

  const visibles = useMemo(() => {
    const ordenadas = [...items].sort((a, b) => b.fecha.localeCompare(a.fecha));
    if (!soloActivas) return ordenadas;
    return ordenadas.filter((a) => a.estado);
  }, [items, soloActivas]);

  const cargado = !loading && error == null;
  useDestacarReferencia({
    ref,
    items: visibles,
    cargado,
    getId: getIdAlerta,
    limpiar,
  });
  const avisoAusente = avisoReferenciaAusenteVisible(
    ref,
    cargado,
    visibles,
    getIdAlerta,
  );

  if (loading) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <p>{error}</p>
        <Button type="button" size="sm" onClick={() => void cargar()}>
          Reintentar
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <AvisoReferenciaAusente visible={avisoAusente} onDescartar={limpiar} />
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          className="size-4 rounded border-border"
          checked={soloActivas}
          onChange={(e) => setSoloActivas(e.target.checked)}
        />
        Solo alertas activas
      </label>

      {!visibles.length ? (
        <p className="rounded-xl border border-dashed border-border/80 py-12 text-center text-sm text-muted-foreground">
          No hay alertas para mostrar.
        </p>
      ) : (
        <ul className="space-y-3">
          {visibles.map((alerta) => (
            <li
              key={alerta.idAlerta}
              {...propsReferencia(alerta.idAlerta)}
              className={cn(
                "rounded-xl border border-border/70 bg-card/60 p-4 transition-colors hover:border-celeste-400/30",
                !alerta.estado && "opacity-70",
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <Badge variant={varianteNivel(alerta.nivel)}>
                  Nivel {alerta.nivel}
                </Badge>
                <span className="text-xs tabular-nums text-muted-foreground">
                  {alerta.fecha}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed">{alerta.motivo}</p>
              {!alerta.estado ? (
                <p className="mt-2 text-xs text-muted-foreground">Cerrada</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}