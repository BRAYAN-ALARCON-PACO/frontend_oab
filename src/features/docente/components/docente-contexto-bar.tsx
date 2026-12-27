"use client";

import { useEffect, useState } from "react";

import { fetchDocenteContexto } from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import { mensajeDesdeApi } from "@/lib/api-error";
import toast from "react-hot-toast";

export function DocenteContextoBar() {
  const gestion = useDocenteStore((s) => s.gestion);
  const curso = useDocenteStore((s) => s.curso);
  const setGestion = useDocenteStore((s) => s.setGestion);
  const setCurso = useDocenteStore((s) => s.setCurso);
  const setEsAsesorAlgunCurso = useDocenteStore((s) => s.setEsAsesorAlgunCurso);
  const [gestiones, setGestiones] = useState<number[]>([]);
  const [cursos, setCursos] = useState<
    {
      idGrado: number;
      idParalelo: number;
      grado: string;
      paralelo: string;
      esAsesor: boolean;
    }[]
  >([]);

  useEffect(() => {
    void (async () => {
      try {
        const ctx = await fetchDocenteContexto(gestion ?? undefined);
        setGestiones(ctx.gestionesDisponibles);
        setCursos(ctx.cursos);
        setEsAsesorAlgunCurso(
          ctx.cursos.length > 0 && ctx.cursos.some((c) => c.esAsesor),
        );
        if (gestion == null) {
          setGestion(ctx.gestionConsultada);
        }
        if (curso == null && ctx.cursos[0]) {
          const c = ctx.cursos[0];
          setCurso({
            idGrado: c.idGrado,
            idParalelo: c.idParalelo,
            label: `${c.grado} ${c.paralelo}`,
            esAsesor: c.esAsesor,
          });
        }
      } catch (e) {
        toast.error(mensajeDesdeApi(e));
      }
    })();
  }, [gestion, curso, setGestion, setCurso, setEsAsesorAlgunCurso]);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">Gestión</span>
        <select
          className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm"
          value={gestion ?? ""}
          onChange={(e) => setGestion(Number(e.target.value))}
        >
          {gestiones.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">Curso</span>
        <select
          className="max-w-[200px] rounded-lg border border-border bg-background px-2 py-1.5 text-sm"
          value={curso ? `${curso.idGrado}:${curso.idParalelo}` : ""}
          onChange={(e) => {
            const [idGrado, idParalelo] = e.target.value.split(":").map(Number);
            const c = cursos.find(
              (x) => x.idGrado === idGrado && x.idParalelo === idParalelo,
            );
            if (!c) return;
            setCurso({
              idGrado,
              idParalelo,
              label: `${c.grado} ${c.paralelo}`,
              esAsesor: c.esAsesor,
            });
          }}
        >
          {cursos.map((c) => (
            <option
              key={`${c.idGrado}:${c.idParalelo}`}
              value={`${c.idGrado}:${c.idParalelo}`}
            >
              {c.grado} {c.paralelo}
              {c.esAsesor ? " (asesor)" : ""}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}