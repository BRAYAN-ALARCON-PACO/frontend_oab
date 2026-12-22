"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { EstadisticaNeon } from "@/features/estudiante/components/ui/estadistica-neon";
import { mensajeDesdeApi } from "@/lib/api-error";
import type { ResultadosOrientacion } from "@/schemas/orientacion-estudiante.schema";
import { orientacionEstudianteService } from "@/services/orientacion-estudiante.service";

function formatearPuntaje(valor: number | null): string {
  if (valor == null) return "—";
  return valor.toFixed(2);
}

export function OrientacionResultadosPanel() {
  const [data, setData] = useState<ResultadosOrientacion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const respuesta = await orientacionEstudianteService.resultados();
      setData(respuesta);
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

  const dimensionesPorTest = useMemo(() => {
    if (!data) return [];
    const mapa = new Map<string, ResultadosOrientacion["dimensiones"]>();
    for (const d of data.dimensiones) {
      const key = d.nombreTest;
      const lista = mapa.get(key) ?? [];
      lista.push(d);
      mapa.set(key, lista);
    }
    return [...mapa.entries()];
  }, [data]);

  if (loading && !data) {
    return <Skeleton className="h-64 w-full" aria-busy="true" />;
  }

  if (error) {
    return <p className="text-sm text-muted-foreground">{error}</p>;
  }

  if (!data) return null;

  return (
    <div className="space-y-10">
      {dimensionesPorTest.map(([nombreTest, dims]) => (
        <section key={nombreTest}>
          <h2 className="mb-4 font-display text-lg font-semibold">
            {nombreTest}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {dims.map((d) => (
              <EstadisticaNeon
                key={d.idDimension}
                etiqueta={d.nombre}
                valor={formatearPuntaje(d.puntaje)}
                detalle={
                  d.completa
                    ? `Código ${d.codigo}`
                    : `${d.preguntasRespondidas}/${d.preguntasActivas} ítems`
                }
                destacado={d.completa}
              />
            ))}
          </div>
        </section>
      ))}

      <section>
        <h2 className="mb-4 font-display text-lg font-semibold">
          Áreas académicas (materias)
        </h2>
        {data.materias.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Completa los tests para ver el ranking por materia.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.materias.map((m, i) => (
              <EstadisticaNeon
                key={m.idMateria}
                etiqueta={m.nombre}
                valor={m.puntaje.toFixed(2)}
                detalle={i === 0 ? "Mayor afinidad" : undefined}
                destacado={i === 0}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}