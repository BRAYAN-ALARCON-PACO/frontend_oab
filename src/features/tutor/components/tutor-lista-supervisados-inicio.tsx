"use client";

import { CalendarDays, ChevronRight, Star, UserRound, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AvatarHijo } from "@/features/tutor/components/tutor-inicio-graficos";
import {
  etiquetaCursoEstudiante,
  nombreCompletoEstudiante,
  nombreCompletoPersona,
} from "@/features/tutor/lib/estudiante-display";
import type { EstadisticaHijoPanel } from "@/schemas/tutor-panel-inicio.schema";
import { cn } from "@/lib/utils";

function ordenarHijos(hijos: EstadisticaHijoPanel[]): EstadisticaHijoPanel[] {
  return [...hijos].sort((a, b) => {
    if (a.esPrincipal !== b.esPrincipal) {
      return a.esPrincipal ? -1 : 1;
    }
    return nombreCompletoEstudiante(a).localeCompare(
      nombreCompletoEstudiante(b),
      "es",
    );
  });
}

export function TutorListaSupervisadosInicio({
  hijos,
  gestionActual,
  onElegir,
}: {
  hijos: EstadisticaHijoPanel[];
  gestionActual: number;
  onElegir: (idEstudiante: number) => void;
}) {
  const lista = ordenarHijos(hijos);

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="size-4 text-marino-800 dark:text-celeste-400" />
              Sus hijos o tutelados
            </CardTitle>
            <p className="mt-1 text-sm font-normal text-muted-foreground">
              Vínculo en supervisión: parentesco y tutor principal.
            </p>
          </div>
          <Badge
            variant="default"
            className="inline-flex shrink-0 items-center gap-1.5 px-3 py-1"
          >
            <CalendarDays className="size-3.5" aria-hidden />
            Gestión {gestionActual}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <ul className="divide-y divide-border" role="list">
          {lista.map((hijo) => {
            const curso = etiquetaCursoEstudiante(hijo);
            const asesor = hijo.docenteAsesor;
            return (
              <li key={hijo.idEstudiante}>
                <button
                  type="button"
                  onClick={() => onElegir(hijo.idEstudiante)}
                  className={cn(
                    "flex w-full items-center gap-3 py-4 text-left",
                    "rounded-lg transition-colors hover:bg-muted/50",
                    "first:pt-0 last:pb-0",
                  )}
                  aria-label={`Abrir panel de ${nombreCompletoEstudiante(hijo)}`}
                >
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <AvatarHijo hijo={hijo} />
                    <div className="flex flex-wrap items-center gap-2 sm:pl-14">
                      <Badge variant="muted" className="font-normal">
                        Parentesco: {hijo.parentesco}
                      </Badge>
                      {hijo.esPrincipal ? (
                        <Badge
                          variant="success"
                          className="inline-flex items-center gap-1"
                        >
                          <Star className="size-3 fill-current" aria-hidden />
                          Tutor principal
                        </Badge>
                      ) : (
                        <Badge variant="default" className="font-normal">
                          Co-tutor
                        </Badge>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {curso ?? "Sin curso vigente"}
                      </span>
                    </div>
                    <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground sm:pl-14">
                      <UserRound
                        className="size-3.5 shrink-0 text-marino-700 dark:text-celeste-400"
                        aria-hidden
                      />
                      <span className="font-medium text-foreground/80">
                        Docente asesor del curso:
                      </span>
                      {asesor ? (
                        <span>{nombreCompletoPersona(asesor)}</span>
                      ) : (
                        <span>Sin asignación en esta gestión</span>
                      )}
                    </p>
                  </div>
                  <ChevronRight
                    className="size-5 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}