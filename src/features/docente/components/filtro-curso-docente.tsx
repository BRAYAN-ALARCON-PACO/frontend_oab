"use client";

import { useContextoDocente } from "@/hooks/use-contexto-docente";
import { useDocenteStore } from "@/stores/docente.store";
import { cn } from "@/lib/utils";

export function FiltroCursoDocente({
  className,
  permitirTodos = false,
}: {
  className?: string;
  permitirTodos?: boolean;
}) {
  const { cursos } = useContextoDocente();
  const curso = useDocenteStore((s) => s.curso);
  const setCurso = useDocenteStore((s) => s.setCurso);

  if (cursos.length <= 1 && curso && !permitirTodos) {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center rounded-full border border-border/80 bg-muted/40 px-3.5 py-1.5 text-sm font-medium sm:text-base",
          className,
        )}
      >
        {curso.label}
      </span>
    );
  }

  const valorSelect = curso
    ? `${curso.idGrado}:${curso.idParalelo}`
    : permitirTodos
      ? "__todos__"
      : "";

  return (
    <label
      className={cn(
        "flex min-w-0 items-center gap-2 text-sm sm:text-base",
        className,
      )}
    >
      <span className="shrink-0 font-medium text-muted-foreground">Curso</span>
      <select
        className="h-10 max-w-[min(100%,14rem)] truncate rounded-lg border border-border bg-background px-3 text-sm sm:text-base"
        value={valorSelect}
        onChange={(e) => {
          const v = e.target.value;
          if (v === "__todos__") {
            setCurso(null);
            return;
          }
          const [idGrado, idParalelo] = v.split(":").map(Number);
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
        {permitirTodos ? (
          <option value="__todos__">Todos mis cursos</option>
        ) : null}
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