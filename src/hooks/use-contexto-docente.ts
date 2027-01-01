"use client";

import { useEffect } from "react";
import { avisos } from "@/lib/avisos";

import { mensajeDesdeApi } from "@/lib/api-error";
import { fetchDocenteContexto } from "@/services/docente.service";
import {
  useDocenteStore,
  type CursoDocenteOpcion,
} from "@/stores/docente.store";
import { usePeriodoStore } from "@/stores/periodo.store";

export function useContextoDocente(): {
  cursos: CursoDocenteOpcion[];
  cargandoCursos: boolean;
} {
  const gestionPeriodo = usePeriodoStore((s) => s.gestion);
  const curso = useDocenteStore((s) => s.curso);
  const cursos = useDocenteStore((s) => s.cursos);
  const esAsesorAlgunCurso = useDocenteStore((s) => s.esAsesorAlgunCurso);
  const setGestion = useDocenteStore((s) => s.setGestion);
  const setCurso = useDocenteStore((s) => s.setCurso);
  const setCursos = useDocenteStore((s) => s.setCursos);
  const setEsAsesorAlgunCurso = useDocenteStore((s) => s.setEsAsesorAlgunCurso);

  useEffect(() => {
    setGestion(gestionPeriodo);
  }, [gestionPeriodo, setGestion]);

  useEffect(() => {
    void (async () => {
      try {
        const ctx = await fetchDocenteContexto(gestionPeriodo);
        setCursos(ctx.cursos);
        setEsAsesorAlgunCurso(
          ctx.cursos.length > 0 && ctx.cursos.some((c) => c.esAsesor),
        );
        if (curso != null) {
          const sigue = ctx.cursos.some(
            (c) =>
              c.idGrado === curso.idGrado && c.idParalelo === curso.idParalelo,
          );
          if (sigue) return;
        }
        const c = ctx.cursos[0];
        if (!c) {
          setCurso(null);
          return;
        }
        setCurso({
          idGrado: c.idGrado,
          idParalelo: c.idParalelo,
          label: `${c.grado} ${c.paralelo}`,
          esAsesor: c.esAsesor,
        });
      } catch (e) {
        avisos.error(mensajeDesdeApi(e));
      }
    })();
    // curso omitido a propósito: no re-fetch al cambiar selección manual
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gestionPeriodo, setCurso, setCursos, setEsAsesorAlgunCurso]);

  return {
    cursos,
    cargandoCursos: esAsesorAlgunCurso === null && cursos.length === 0,
  };
}