"use client";

import { useEffect, useState } from "react";

import { GlowArea } from "@/features/tutor/charts/glow-area";
import { EstadisticaNeon } from "@/features/estudiante/components/ui/estadistica-neon";
import { fetchConsolidadoNotas, fetchDocenteContexto } from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import { mensajeDesdeApi } from "@/lib/api-error";
import { avisos } from "@/lib/avisos";

export function DocenteNotasPanel() {
  const gestion = useDocenteStore((s) => s.gestion);
  const curso = useDocenteStore((s) => s.curso);
  const idMateria = useDocenteStore((s) => s.idMateria);
  const setMateria = useDocenteStore((s) => s.setMateria);
  const [idTrimestre, setIdTrimestre] = useState<number | null>(null);
  const [materias, setMaterias] = useState<{ idMateria: number; nombre: string }[]>(
    [],
  );
  const [consolidado, setConsolidado] = useState<{
    estudiantes: { nombre: string; notaTrimestre: number | null }[];
    tendenciaMensual: { mes: string; promedioGeneral: number | null }[];
  } | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const ctx = await fetchDocenteContexto(gestion ?? undefined);
        const c = ctx.cursos.find(
          (x) =>
            curso &&
            x.idGrado === curso.idGrado &&
            x.idParalelo === curso.idParalelo,
        );
        setMaterias(c?.materias ?? []);
        const tri =
          ctx.trimestresGestion.find((t) => t.estado) ??
          ctx.trimestresGestion.at(-1);
        setIdTrimestre(tri?.idTrimestre ?? null);
        if (idMateria == null && c?.materias[0]) {
          setMateria(c.materias[0].idMateria);
        }
      } catch (e) {
        avisos.error(mensajeDesdeApi(e));
      }
    })();
  }, [gestion, curso, idMateria, setMateria]);

  useEffect(() => {
    if (!curso || idMateria == null || idTrimestre == null) return;
    void (async () => {
      try {
        const data = await fetchConsolidadoNotas({
          gestion: gestion ?? undefined,
          idGrado: curso.idGrado,
          idParalelo: curso.idParalelo,
          idMateria,
          idTrimestre,
        });
        setConsolidado(data as typeof consolidado);
      } catch (e) {
        avisos.error(mensajeDesdeApi(e));
      }
    })();
  }, [curso, gestion, idMateria, idTrimestre]);

  const chartData =
    consolidado?.tendenciaMensual?.map((t) => ({
      label: t.mes,
      value: t.promedioGeneral ?? 0,
    })) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <select
          className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm"
          value={idMateria ?? ""}
          onChange={(e) => setMateria(Number(e.target.value))}
        >
          {materias.map((m) => (
            <option key={m.idMateria} value={m.idMateria}>
              {m.nombre}
            </option>
          ))}
        </select>
      </div>
      {chartData.length > 0 ? <GlowArea data={chartData} /> : null}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {consolidado?.estudiantes?.map((e, i) => (
          <EstadisticaNeon
            key={i}
            etiqueta={e.nombre}
            valor={
              e.notaTrimestre != null ? e.notaTrimestre.toFixed(1) : "—"
            }
            destacado={
              e.notaTrimestre != null && e.notaTrimestre < 51
            }
          />
        ))}
      </div>
    </div>
  );
}