"use client";

import { ChevronRight } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { etiquetaCursoEstudiante, nombreCompletoEstudiante } from "@/features/tutor/lib/estudiante-display";
import type { EstudianteSupervisado } from "@/schemas/tutor.schema";
import { cn } from "@/lib/utils";

export function TarjetaEstudiante({
  estudiante,
  onElegir,
  className,
}: {
  estudiante: EstudianteSupervisado;
  onElegir: (id: number) => void;
  className?: string;
}) {
  const curso = etiquetaCursoEstudiante(estudiante);
  const turno = estudiante.curso?.turno;

  return (
    <button
      type="button"
      onClick={() => onElegir(estudiante.idEstudiante)}
      className={cn("w-full text-left", className)}
      aria-label={`Elegir a ${nombreCompletoEstudiante(estudiante)}`}
    >
      <Card className="transition-colors hover:border-marino-700/40 hover:bg-muted/40">
        <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
          <CardTitle className="text-base font-semibold">
            {nombreCompletoEstudiante(estudiante)}
          </CardTitle>
          <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        </CardHeader>
        <CardContent className="space-y-1 text-sm text-muted-foreground">
          <p>{curso ?? "Sin curso vigente"}</p>
          {turno ? <p className="capitalize">Turno {turno}</p> : null}
          <p>Parentesco: {estudiante.parentesco}</p>
        </CardContent>
      </Card>
    </button>
  );
}