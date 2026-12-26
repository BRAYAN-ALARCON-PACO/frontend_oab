"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  Briefcase,
  ClipboardCheck,
  FileText,
} from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { TarjetaModulo } from "@/features/estudiante/components/ui/tarjeta-modulo";
import { mensajeDesdeApi } from "@/lib/api-error";
import type { ResultadosOrientacion } from "@/schemas/orientacion-estudiante.schema";
import { orientacionEstudianteService } from "@/services/orientacion-estudiante.service";

function BarraProgreso({ porcentaje }: { porcentaje: number }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-muted">
      <div
        className="h-full rounded-full bg-gradient-to-r from-celeste-400 to-marino-600 transition-all"
        style={{ width: `${Math.min(100, Math.max(0, porcentaje))}%` }}
      />
    </div>
  );
}

export function OrientacionHubPanel() {
  const [resultados, setResultados] = useState<ResultadosOrientacion | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [estadoFinalizado, setEstadoFinalizado] = useState(false);
  const [puedeRepetir, setPuedeRepetir] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [data, estado] = await Promise.all([
        orientacionEstudianteService.resultados(),
        orientacionEstudianteService.estado(),
      ]);
      setEstadoFinalizado(estado.finalizado);
      setPuedeRepetir(estado.puedeRepetir === true);
      setResultados(data);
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

  if (loading && !resultados) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-muted-foreground">{error}</p>;
  }

  const progresoGlobal = resultados?.progreso ?? [];
  const totalPreguntas = progresoGlobal.reduce((a, p) => a + p.total, 0);
  const respondidas = progresoGlobal.reduce((a, p) => a + p.respondidas, 0);
  const pctGlobal = totalPreguntas
    ? Math.round((respondidas / totalPreguntas) * 1000) / 10
    : 0;

  return (
    <div className="space-y-8">
      {puedeRepetir ? (
        <p
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-foreground"
          role="status"
        >
          Tu informe fue devuelto. Puedes volver a responder el test y enviarlo
          a revisión.
        </p>
      ) : estadoFinalizado ? (
        <p className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          Test finalizado: tu informe vocacional está en revisión del psicólogo.
          Puedes consultar resultados en modo de solo lectura.
        </p>
      ) : null}
      <section className="glass-card rounded-2xl p-5">
        <p className="text-sm font-medium text-muted-foreground">
          Progreso global del cuestionario
        </p>
        <p className="mt-1 font-display text-3xl font-bold tabular-nums">
          {pctGlobal}%
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {respondidas} de {totalPreguntas} ítems respondidos
        </p>
        <div className="mt-4">
          <BarraProgreso porcentaje={pctGlobal} />
        </div>
        {progresoGlobal.length > 0 ? (
          <ul className="mt-4 space-y-3">
            {progresoGlobal.map((p) => (
              <li key={p.idTest}>
                <div className="flex justify-between text-xs">
                  <span className="font-medium">{p.nombreTest}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {p.porcentaje}%
                  </span>
                </div>
                <div className="mt-1">
                  <BarraProgreso porcentaje={p.porcentaje} />
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        <TarjetaModulo
          href="/estudiante/orientacion/test"
          titulo="Responder tests"
          descripcion={
            estadoFinalizado
              ? "Test cerrado (solo lectura)"
              : puedeRepetir
                ? "Repetir test tras devolución del informe"
                : "RIASEC y HEXACO por dimensión"
          }
          icon={ClipboardCheck}
        />
        <TarjetaModulo
          href="/estudiante/orientacion/resultados"
          titulo="Mis resultados"
          descripcion="Perfil por dimensión y áreas académicas"
          icon={BarChart3}
        />
        <TarjetaModulo
          href="/estudiante/orientacion/carreras"
          titulo="Carreras sugeridas"
          descripcion="Ranking según tu perfil vocacional"
          icon={Briefcase}
        />
        <TarjetaModulo
          href="/estudiante/orientacion/informe"
          titulo="Informe vocacional"
          descripcion="Documento aprobado por orientación"
          icon={FileText}
        />
      </div>
    </div>
  );
}