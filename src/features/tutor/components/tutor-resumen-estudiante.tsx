"use client";

import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEstudianteActivo } from "@/features/tutor/hooks/use-estudiante-activo";
import { nombreCompletoEstudiante } from "@/features/tutor/lib/estudiante-display";
import { Skeleton } from "@/components/ui/skeleton";

const SECCIONES = [
  { slug: "notas", label: "Notas" },
  { slug: "asistencia", label: "Asistencia" },
  { slug: "observaciones", label: "Observaciones" },
  { slug: "citaciones", label: "Citaciones" },
  { slug: "permisos", label: "Permisos" },
  { slug: "comunicados", label: "Comunicados" },
] as const;

export function TutorResumenEstudiante() {
  const { estudiante, idRuta } = useEstudianteActivo();

  if (!estudiante || !idRuta) {
    return <Skeleton className="h-48 w-full max-w-2xl" />;
  }

  const curso = estudiante.curso;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{nombreCompletoEstudiante(estudiante)}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 text-sm sm:grid-cols-2">
          <p>
            <span className="text-muted-foreground">Parentesco:</span>{" "}
            {estudiante.parentesco}
          </p>
          <p>
            <span className="text-muted-foreground">Curso:</span>{" "}
            {curso ? `${curso.grado} ${curso.paralelo}` : "Sin curso vigente"}
          </p>
          <p>
            <span className="text-muted-foreground">Nivel:</span>{" "}
            {curso?.nivel ?? "—"}
          </p>
          <p>
            <span className="text-muted-foreground">Turno:</span>{" "}
            {curso?.turno ?? "—"}
          </p>
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Seguimiento</h2>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {SECCIONES.map((sec) => (
            <li key={sec.slug}>
              <Link
                href={`/tutor/${idRuta}/${sec.slug}`}
                className="block rounded-xl border border-border px-4 py-3 text-sm font-medium transition-colors hover:bg-muted"
              >
                {sec.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}