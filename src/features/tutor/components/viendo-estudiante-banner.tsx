"use client";

import { Badge } from "@/components/ui/badge";
import { etiquetaCursoEstudiante, nombreCompletoEstudiante } from "@/features/tutor/lib/estudiante-display";
import type { EstudianteSupervisado } from "@/schemas/tutor.schema";

export function ViendoEstudianteBanner({
  estudiante,
}: {
  estudiante: EstudianteSupervisado;
}) {
  const curso = etiquetaCursoEstudiante(estudiante);
  return (
    <div className="mb-4">
      <Badge
        variant="muted"
        className="w-full justify-start px-3 py-2 text-left text-sm font-normal sm:w-auto"
        aria-label={`Viendo a ${nombreCompletoEstudiante(estudiante)}`}
      >
        <span className="font-medium">Viendo a:</span>{" "}
        {nombreCompletoEstudiante(estudiante)}
        {curso ? (
          <>
            <span className="mx-1 text-muted-foreground" aria-hidden>
              ·
            </span>
            {curso}
          </>
        ) : null}
      </Badge>
    </div>
  );
}