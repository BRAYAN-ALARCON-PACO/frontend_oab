"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { DataTable, type ColumnaTabla } from "@/components/shared/data-table";
import { SelectFiltro } from "@/components/shared/select-filtro";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { mensajeDesdeApi } from "@/lib/api-error";
import type {
  MateriaNotaTutor,
  NotasTutor,
} from "@/schemas/tutor-notas.schema";
import { estudianteService } from "@/services/estudiante.service";
import { cn } from "@/lib/utils";

function formatearNota(valor: number | null | undefined): string {
  if (valor == null) return "—";
  return valor.toFixed(2);
}

type ActividadFila = MateriaNotaTutor["categorias"][number]["actividades"][number];

const columnasActividad: ColumnaTabla<ActividadFila>[] = [
  {
    id: "actividad",
    encabezado: "Actividad",
    principal: true,
    celda: (act) => act.descripcion,
  },
  {
    id: "fecha",
    encabezado: "Fecha",
    celda: (act) => <span className="text-muted-foreground">{act.fecha}</span>,
  },
  {
    id: "nota",
    encabezado: "Nota",
    alineacion: "right",
    celda: (act) =>
      act.nota != null ? `${act.nota.toFixed(2)} / ${act.puntajeMax}` : "—",
  },
];

export function EstudianteNotasPanel() {
  const [data, setData] = useState<NotasTutor | null>(null);
  const [idTrimestre, setIdTrimestre] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(
    async (trimestre?: number | null) => {
      setLoading(true);
      setError(null);
      try {
        const respuesta = await estudianteService.misNotas(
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
    [],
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

  const opcionesTrimestre = useMemo(
    () =>
      (data?.trimestres ?? []).map((tri) => ({
        value: String(tri.idTrimestre),
        label: `${tri.numero}° trimestre${tri.estado ? " (vigente)" : ""}`,
      })),
    [data?.trimestres],
  );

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

      <SelectFiltro
        id="trimestre-notas"
        label="Trimestre"
        value={idTrimestre ? String(idTrimestre) : ""}
        onChange={(valor) => {
          const id = Number(valor);
          if (!id) return;
          void cargar(id);
        }}
        options={opcionesTrimestre}
        className="max-w-xs"
      />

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
              <DataTable
                columnas={columnasActividad}
                datos={categoria.actividades}
                clave={(act) => act.idActividad}
                sinPaginacion
                className="space-y-0"
                vacio={{
                  titulo: "Sin actividades",
                  descripcion: "No hay actividades en esta categoría.",
                }}
              />
            </li>
          ))}
        </ul>
      </AccordionContent>
    </AccordionItem>
  );
}