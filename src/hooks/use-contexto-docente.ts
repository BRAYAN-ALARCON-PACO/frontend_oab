"use client";

import { useEffect } from "react";
import toast from "react-hot-toast";

import { mensajeDesdeApi } from "@/lib/api-error";
import { fetchDocenteContexto } from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import { usePeriodoStore } from "@/stores/periodo.store";

export function useContextoDocente() {
  const gestionPeriodo = usePeriodoStore((s) => s.gestion);
  const curso = useDocenteStore((s) => s.curso);
  const setGestion = useDocenteStore((s) => s.setGestion);
  const setCurso = useDocenteStore((s) => s.setCurso);
  const setEsAsesorAlgunCurso = useDocenteStore((s) => s.setEsAsesorAlgunCurso);

  useEffect(() => {
    setGestion(gestionPeriodo);
  }, [gestionPeriodo, setGestion]);

  useEffect(() => {
    void (async () => {
      try {
        const ctx = await fetchDocenteContexto(gestionPeriodo);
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
        toast.error(mensajeDesdeApi(e));
      }
    })();
  }, [gestionPeriodo, curso, setCurso, setEsAsesorAlgunCurso]);
}