"use client";

import { useEffect, useState } from "react";

import { fetchDocenteContexto } from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import { usePeriodoStore } from "@/stores/periodo.store";
import { cn } from "@/lib/utils";

type CursoOpt = {
  idGrado: number;
  idParalelo: number;
  grado: string;
  paralelo: string;
  esAsesor: boolean;
};

export function FiltroCursoDocente({ className }: { className?: string }) {
  const gestion = usePeriodoStore((s) => s.gestion);
  const curso = useDocenteStore((s) => s.curso);
  const setCurso = useDocenteStore((s) => s.setCurso);
  const [cursos, setCursos] = useState<CursoOpt[]>([]);

  useEffect(() => {
    void (async () => {
      const ctx = await fetchDocenteContexto(gestion);
      setCursos(ctx.cursos);
    })();
  }, [gestion]);

  if (cursos.length <= 1 && curso) {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center rounded-full border border-border/80 bg-muted/40 px-2.5 py-1 text-xs font-medium",
          className,
        )}
      >
        {curso.label}
      </span>
    );
  }

  return (
    <label
      className={cn(
        "flex min-w-0 items-center gap-2 text-xs sm:text-sm",
        className,
      )}
    >
      <span className="shrink-0 text-muted-foreground">Curso</span>
      <select
        className="max-w-[min(100%,12rem)] truncate rounded-lg border border-border bg-background px-2 py-1.5 text-xs sm:text-sm"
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
  );
}