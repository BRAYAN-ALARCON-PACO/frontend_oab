"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { mensajeDesdeApi } from "@/lib/api-error";
import type { MateriaNotaTutor, NotasTutor } from "@/schemas/tutor-notas.schema";
import { tutorService } from "@/services/tutor.service";
import { cn } from "@/lib/utils";

function formatearNota(valor: number | null | undefined): string {
  if (valor == null) return "—";
  return valor.toFixed(2);
}

export function TutorNotasPanel({ idEstudiante }: { idEstudiante: number }) {
  const [data, setData] = useState<NotasTutor | null>(null);
  const [idTrimestre, setIdTrimestre] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(
    async (trimestre?: number | null) => {
      setLoading(true);
      setError(null);
      try {
        const respuesta = await tutorService.notasEstudiante(
          idEstudiante,
          trimestre ?? undefined,
        );
        setData(respuesta);
        setIdTrimestre(respuesta.idTrimestreSeleccionado);
      } catch (err) {
        setError(mensajeDesdeApi(err));
      } finally {
        setLoading(false);
      }
    },
    [idEstudiante],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void cargar(null);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [cargar]);

  const cursoLabel = useMemo(() => {
    if (!data?.curso) return null;
    return `${data.curso.grado} ${data.curso.paralelo}`;
  }, [data?.curso]);

  if (loading && !data) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-8 text-sm text-muted-foreground">
          {error}
        </CardContent>
      </Card>
    );
  }

  if (!data?.curso) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Notas del trimestre</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          No hay inscripción vigente para la gestión actual.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {cursoLabel ? (
        <p className="text-sm text-muted-foreground">Curso: {cursoLabel}</p>
      ) : null}

      <div className="max-w-xs space-y-1.5">
        <Label htmlFor="trimestre-notas">Trimestre</Label>
        <select
          id="trimestre-notas"
          className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm"
          value={idTrimestre ?? ""}
          disabled={loading}
          onChange={(event) => {
            const valor = Number(event.target.value);
            if (!valor) return;
            void cargar(valor);
          }}
        >
          {data.trimestres.map((tri) => (
            <option key={tri.idTrimestre} value={tri.idTrimestre}>
              {tri.numero}° trimestre
              {tri.estado ? " (vigente)" : ""}
            </option>
          ))}
        </select>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Resumen</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-6 text-sm">
          <div>
            <p className="text-muted-foreground">Promedio general</p>
            <p className="text-2xl font-semibold tabular-nums">
              {formatearNota(data.promedioGeneral)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Materias con notas</p>
            <p className="text-2xl font-semibold tabular-nums">
              {data.materiasEvaluadas}
            </p>
          </div>
        </CardContent>
      </Card>

      {!data.materias.length ? (
        <Card>
          <CardContent className="py-8 text-sm text-muted-foreground">
            No hay actividades registradas para este trimestre.
          </CardContent>
        </Card>
      ) : (
        <Accordion type="multiple" className="w-full rounded-xl border px-4">
          {data.materias.map((materia) => (
            <MateriaAccordion key={materia.idMateria} materia={materia} />
          ))}
        </Accordion>
      )}
    </div>
  );
}

function MateriaAccordion({ materia }: { materia: MateriaNotaTutor }) {
  const tieneNotas = materia.categorias.some((cat) =>
    cat.actividades.some((act) => act.nota != null),
  );

  return (
    <AccordionItem value={String(materia.idMateria)}>
      <AccordionTrigger className="hover:no-underline">
        <span className="flex flex-1 items-center justify-between gap-4 pr-2">
          <span>{materia.nombre}</span>
          <span
            className={cn(
              "text-base font-semibold tabular-nums",
              !tieneNotas && "text-muted-foreground",
            )}
          >
            {formatearNota(tieneNotas ? materia.notaTrimestre : null)}
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent>
        <ul className="space-y-4">
          {materia.categorias.map((categoria) => (
            <li key={categoria.idCategoria}>
              <div className="mb-2 flex items-baseline justify-between gap-2">
                <p className="font-medium text-foreground">{categoria.nombre}</p>
                <p className="text-xs text-muted-foreground">
                  Aporte:{" "}
                  <span className="tabular-nums font-medium text-foreground">
                    {formatearNota(categoria.aporte)}
                  </span>{" "}
                  / {categoria.puntajeMax}
                </p>
              </div>
              <div className="overflow-x-auto rounded-lg border border-border/80">
                <table className="w-full min-w-[420px] text-left text-xs">
                  <thead className="bg-muted/50 text-muted-foreground">
                    <tr>
                      <th className="px-2 py-2 font-medium">Actividad</th>
                      <th className="px-2 py-2 font-medium">Fecha</th>
                      <th className="px-2 py-2 font-medium text-right">Nota</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categoria.actividades.map((act) => (
                      <tr
                        key={act.idActividad}
                        className="border-t border-border/60"
                      >
                        <td className="px-2 py-2">{act.descripcion}</td>
                        <td className="px-2 py-2 text-muted-foreground">
                          {act.fecha}
                        </td>
                        <td className="px-2 py-2 text-right tabular-nums">
                          {act.nota != null
                            ? `${act.nota.toFixed(2)} / ${act.puntajeMax}`
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </li>
          ))}
        </ul>
      </AccordionContent>
    </AccordionItem>
  );
}