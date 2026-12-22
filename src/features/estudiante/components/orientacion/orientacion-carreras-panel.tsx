"use client";

import { useCallback, useEffect, useState } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { mensajeDesdeApi } from "@/lib/api-error";
import type { ResultadosOrientacion } from "@/schemas/orientacion-estudiante.schema";
import { orientacionEstudianteService } from "@/services/orientacion-estudiante.service";
import { cn } from "@/lib/utils";

export function OrientacionCarrerasPanel() {
  const [data, setData] = useState<ResultadosOrientacion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seleccionada, setSeleccionada] = useState<number | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const respuesta = await orientacionEstudianteService.resultados();
      setData(respuesta);
      if (respuesta.carreras[0]) {
        setSeleccionada(respuesta.carreras[0].idCarrera);
      }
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

  if (loading && !data) {
    return <Skeleton className="h-64 w-full" aria-busy="true" />;
  }

  if (error) {
    return <p className="text-sm text-muted-foreground">{error}</p>;
  }

  if (!data?.carreras.length) {
    return (
      <p className="text-sm text-muted-foreground">
        Completa los cuestionarios para obtener sugerencias de carrera.
      </p>
    );
  }

  const detalle = data.carreras.find((c) => c.idCarrera === seleccionada);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <ol className="space-y-2">
        {data.carreras.map((c, index) => (
          <li key={c.idCarrera}>
            <button
              type="button"
              className={cn(
                "glass-card flex w-full items-center gap-3 rounded-xl p-3 text-left transition-colors",
                seleccionada === c.idCarrera && "ring-1 ring-celeste-400/50",
              )}
              onClick={() => setSeleccionada(c.idCarrera)}
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted font-display text-sm font-bold tabular-nums">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{c.nombre}</span>
                <span className="text-xs text-muted-foreground">
                  Puntaje {c.puntaje.toFixed(2)}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className="glass-card rounded-2xl p-5">
        {detalle ? (
          <>
            <h3 className="font-display text-xl font-semibold">
              {detalle.nombre}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Compatibilidad: {detalle.puntaje.toFixed(2)}
            </p>
            {detalle.descripcion ? (
              <p className="mt-4 text-sm leading-relaxed">{detalle.descripcion}</p>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                Sin descripción adicional.
              </p>
            )}
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            Selecciona una carrera de la lista.
          </p>
        )}
      </div>
    </div>
  );
}