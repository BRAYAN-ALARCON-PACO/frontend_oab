"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { mensajeDesdeApi } from "@/lib/api-error";
import type { MiInformeVocacional } from "@/schemas/orientacion-estudiante.schema";
import { orientacionEstudianteService } from "@/services/orientacion-estudiante.service";

export function OrientacionInformePanel() {
  const [data, setData] = useState<MiInformeVocacional | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const respuesta = await orientacionEstudianteService.miInformeVocacional();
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

  if (loading && !data) {
    return <Skeleton className="h-48 w-full" aria-busy="true" />;
  }

  if (error) {
    return <p className="text-sm text-muted-foreground">{error}</p>;
  }

  if (!data) return null;

  if (data.informe) {
    const { informe } = data;
    return (
      <article className="space-y-6">
        <header className="glass-card rounded-xl p-4">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            Informe aprobado
          </p>
          <p className="font-display text-lg font-semibold">
            Fecha {informe.fecha}
          </p>
          {informe.urlPdf ? (
            <Button asChild className="mt-3" variant="outline" size="sm">
              <Link href={informe.urlPdf} target="_blank" rel="noopener noreferrer">
                Ver PDF
              </Link>
            </Button>
          ) : null}
        </header>
        {informe.contenido ? (
          <section className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap rounded-xl border border-border/60 p-4">
            {informe.contenido}
          </section>
        ) : null}
        {informe.resultados != null ? (
          <section className="glass-card rounded-xl p-4">
            <h3 className="font-display font-semibold">Resultados</h3>
            <pre className="mt-2 overflow-x-auto text-xs text-muted-foreground">
              {JSON.stringify(informe.resultados, null, 2)}
            </pre>
          </section>
        ) : null}
      </article>
    );
  }

  const mensajeInstitucional =
    data.estadoPendiente === "EN_REVISION"
      ? "Tu informe vocacional está en revisión por el equipo de orientación. Te notificaremos cuando esté disponible."
      : data.estadoPendiente === "RECHAZADO"
        ? "El informe no está disponible en este momento. Acércate a orientación vocacional para más información."
        : "Aún no tienes un informe vocacional publicado. Completa los tests y espera la revisión del psicólogo.";

  return (
    <div className="glass-card rounded-2xl p-6 text-center">
      <p className="text-sm leading-relaxed text-muted-foreground">
        {mensajeInstitucional}
      </p>
      <Button asChild variant="link" className="mt-4">
        <Link href="/estudiante/orientacion/test">Ir a responder tests</Link>
      </Button>
    </div>
  );
}