"use client";

import { useEffect, useState } from "react";

import { DocenteFeedCard } from "@/features/docente/components/ui/docente-feed-card";
import { FiltroCursoDocente } from "@/features/docente/components/filtro-curso-docente";
import { DocenteSectionHeader } from "@/features/docente/components/ui/docente-section-header";
import { useContextoDocente } from "@/hooks/use-contexto-docente";
import { EstadisticaNeon } from "@/features/estudiante/components/ui/estadistica-neon";
import { fetchDocenteConsejo } from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import { mensajeDesdeApi } from "@/lib/api-error";
import { avisos } from "@/lib/avisos";

export function DocenteConsejoPanel() {
  useContextoDocente();
  const gestion = useDocenteStore((s) => s.gestion);
  const curso = useDocenteStore((s) => s.curso);
  const [data, setData] = useState<Awaited<ReturnType<typeof fetchDocenteConsejo>> | null>(
    null,
  );

  useEffect(() => {
    void (async () => {
      try {
        setData(await fetchDocenteConsejo(gestion ?? undefined));
      } catch (e) {
        avisos.error(mensajeDesdeApi(e));
      }
    })();
  }, [gestion]);

  const reporte = data?.reportes[0];
  const casos = (data?.casos ?? []).filter((c) => {
    if (!curso || !c.curso) return true;
    const etiqueta = `${c.curso.grado} ${c.curso.paralelo}`.trim();
    return etiqueta === curso.label;
  });

  return (
    <div className="space-y-6">
      <DocenteSectionHeader
        title="Consejo de curso"
        subtitle="Estudiantes con promedio bajo 45 en alguna materia"
        filtros={<FiltroCursoDocente />}
      />
      {!reporte ? (
        <div className="glass-card rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          No hay reporte generado para esta gestión. La administración debe
          ejecutar la generación desde el panel de consejo.
        </div>
      ) : (
        <EstadisticaNeon
          etiqueta={`Reporte trimestre ${reporte.trimestre?.numero ?? "—"}`}
          valor={String(casos.length)}
          detalle={`Generado ${reporte.fechaGeneracion}`}
        />
      )}
      <div className="grid gap-4">
        {casos.map((c) => (
          <article
            key={`${c.idConsejoReporte}-${c.idInscripcion}`}
            className="glass-card glow-border rounded-2xl border p-4"
          >
            <h3 className="text-lg font-semibold">{c.estudiante}</h3>
            {c.curso ? (
              <p className="text-sm text-cyan-700 dark:text-cyan-300">
                {c.curso.grado} · Par. {c.curso.paralelo}
              </p>
            ) : null}
            {c.tutorPrincipal ? (
              <div className="mt-3 rounded-xl bg-muted/40 p-3 text-xs">
                <p className="font-medium">Tutor principal</p>
                <p>{c.tutorPrincipal.nombre}</p>
                <p className="text-muted-foreground">
                  {c.tutorPrincipal.parentesco} · Tel. {c.tutorPrincipal.telefono}
                </p>
                <p className="text-muted-foreground">{c.tutorPrincipal.direccion}</p>
              </div>
            ) : null}
            <div className="mt-4 space-y-2">
              {c.materiasBajas.map((m) => (
                <DocenteFeedCard
                  key={m.materia}
                  title={m.materia}
                  subtitle={`Docente: ${m.docente || "—"}`}
                  chips={[
                    {
                      label: `Nota ${m.promedio.toFixed(1)}`,
                      variant: "warn",
                    },
                  ]}
                />
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}