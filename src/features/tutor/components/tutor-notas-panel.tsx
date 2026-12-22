"use client";

import {
  BookOpen,
  CalendarRange,
  ChevronDown,
  GraduationCap,
  Layers,
  ListChecks,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { mensajeDesdeApi } from "@/lib/api-error";
import type {
  ActividadNotaTutor,
  CategoriaNotaTutor,
  MateriaNotaTutor,
  NotasTutor,
  TrimestreNotasTutor,
} from "@/schemas/tutor-notas.schema";
import { tutorService } from "@/services/tutor.service";
import { cn } from "@/lib/utils";

function formatearNota(valor: number | null | undefined): string {
  if (valor == null) return "—";
  return valor.toFixed(2);
}

function varianteNota(
  nota: number | null | undefined,
  max = 100,
): "success" | "warning" | "danger" | "muted" {
  if (nota == null) return "muted";
  const pct = max > 0 ? (nota / max) * 100 : 0;
  if (pct >= 70) return "success";
  if (pct >= 51) return "warning";
  return "danger";
}

function etiquetaPrioridad(prioridad: ActividadNotaTutor["prioridad"]): string {
  const map = { ALTA: "Alta", MEDIA: "Media", BAJA: "Baja" } as const;
  return map[prioridad];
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

  const trimestreActivo = useMemo(() => {
    if (!data || idTrimestre == null) return null;
    return data.trimestres.find((t) => t.idTrimestre === idTrimestre) ?? null;
  }, [data, idTrimestre]);

  if (loading && !data) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-64 w-full rounded-2xl" />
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
          <CardTitle>Notas por trimestre</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          No hay inscripción vigente para la gestión actual.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <EncabezadoNotas
        curso={`${data.curso.grado} ${data.curso.paralelo}`}
        trimestres={data.trimestres}
        idTrimestre={idTrimestre}
        trimestreActivo={trimestreActivo}
        loading={loading}
        onCambiarTrimestre={(id) => void cargar(id)}
      />

      <ResumenNotas
        promedio={data.promedioGeneral}
        materiasEvaluadas={data.materiasEvaluadas}
        totalMaterias={data.materias.length}
      />

      {!data.materias.length ? (
        <Card className="border-dashed">
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No hay materias ni actividades registradas para este trimestre.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <BookOpen className="size-4" aria-hidden />
            Detalle por materia, categoría y actividad
          </p>
          {data.materias.map((materia) => (
            <TarjetaMateriaNotas key={materia.idMateria} materia={materia} />
          ))}
        </div>
      )}
    </div>
  );
}

function EncabezadoNotas({
  curso,
  trimestres,
  idTrimestre,
  trimestreActivo,
  loading,
  onCambiarTrimestre,
}: {
  curso: string;
  trimestres: TrimestreNotasTutor[];
  idTrimestre: number | null;
  trimestreActivo: TrimestreNotasTutor | null;
  loading: boolean;
  onCambiarTrimestre: (id: number) => void;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-marino-700/15 bg-gradient-to-br from-marino-950 to-marino-900 px-5 py-5 text-white shadow-md",
        "dark:border-celeste-400/15 dark:from-[#070d1a] dark:to-marino-950",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="flex items-center gap-2 text-sm text-celeste-200/90">
            <GraduationCap className="size-4" aria-hidden />
            {curso}
          </p>
          <h1 className="text-xl font-semibold tracking-tight">
            Notas por materia y trimestre
          </h1>
          {trimestreActivo ? (
            <p className="flex items-center gap-1.5 text-xs text-white/70">
              <CalendarRange className="size-3.5" aria-hidden />
              {trimestreActivo.fechaIni} — {trimestreActivo.fechaFin}
            </p>
          ) : null}
        </div>
      </div>

      <div
        className="mt-4 flex flex-wrap gap-2"
        role="tablist"
        aria-label="Seleccionar trimestre"
      >
        {trimestres.map((tri) => {
          const activo = tri.idTrimestre === idTrimestre;
          return (
            <button
              key={tri.idTrimestre}
              type="button"
              role="tab"
              aria-selected={activo}
              disabled={loading}
              onClick={() => onCambiarTrimestre(tri.idTrimestre)}
              className={cn(
                "rounded-xl px-4 py-2 text-sm font-medium transition-colors",
                "disabled:opacity-60",
                activo
                  ? "bg-white text-marino-950 shadow-sm dark:bg-celeste-400 dark:text-marino-950"
                  : "bg-white/10 text-white hover:bg-white/20",
              )}
            >
              {tri.numero}° trimestre
              {tri.estado ? (
                <span className="ml-1.5 text-xs opacity-80">· vigente</span>
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function ResumenNotas({
  promedio,
  materiasEvaluadas,
  totalMaterias,
}: {
  promedio: number | null;
  materiasEvaluadas: number;
  totalMaterias: number;
}) {
  const variante = varianteNota(promedio ?? null);

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Card className="overflow-hidden shadow-sm">
        <CardContent className="flex items-center gap-4 pt-5 pb-5">
          <div
            className={cn(
              "flex size-16 shrink-0 items-center justify-center rounded-2xl text-2xl font-bold tabular-nums",
              variante === "success" &&
                "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200",
              variante === "warning" &&
                "bg-amber-500/15 text-amber-900 dark:text-amber-100",
              variante === "danger" &&
                "bg-orange-500/15 text-orange-900 dark:text-orange-100",
              variante === "muted" && "bg-muted text-muted-foreground",
            )}
          >
            {formatearNota(promedio)}
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Promedio general</p>
            <p className="text-xs text-muted-foreground">
              Consolidado del trimestre seleccionado
            </p>
          </div>
        </CardContent>
      </Card>
      <Card className="shadow-sm">
        <CardContent className="flex items-center gap-4 pt-5 pb-5">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-marino-900/10 text-2xl font-bold tabular-nums text-marino-900 dark:bg-celeste-400/10 dark:text-celeste-200">
            {materiasEvaluadas}
            <span className="text-base font-normal text-muted-foreground">
              /{totalMaterias}
            </span>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Materias evaluadas</p>
            <p className="text-xs text-muted-foreground">
              Con al menos una nota registrada
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TarjetaMateriaNotas({ materia }: { materia: MateriaNotaTutor }) {
  const [abierto, setAbierto] = useState(true);
  const tieneNotas = materia.categorias.some((cat) =>
    cat.actividades.some((act) => act.nota != null),
  );
  const variante = varianteNota(
    tieneNotas ? materia.notaTrimestre : null,
  );

  const totalActividades = materia.categorias.reduce(
    (acc, c) => acc + c.actividades.length,
    0,
  );

  return (
    <Card className="overflow-hidden shadow-sm">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        className="flex w-full items-start gap-3 px-5 py-4 text-left transition-colors hover:bg-muted/30"
        aria-expanded={abierto}
      >
        <div
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-xl text-lg font-bold tabular-nums",
            variante === "success" &&
              "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200",
            variante === "warning" &&
              "bg-amber-500/15 text-amber-900 dark:text-amber-100",
            variante === "danger" &&
              "bg-orange-500/15 text-orange-900 dark:text-orange-100",
            variante === "muted" && "bg-muted text-muted-foreground",
          )}
        >
          {tieneNotas ? materia.notaTrimestre.toFixed(1) : "—"}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-foreground">{materia.nombre}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {materia.categorias.length} categoría
            {materia.categorias.length === 1 ? "" : "s"} · {totalActividades}{" "}
            actividad{totalActividades === 1 ? "" : "es"}
          </p>
        </div>
        <ChevronDown
          className={cn(
            "size-5 shrink-0 text-muted-foreground transition-transform",
            abierto && "rotate-180",
          )}
          aria-hidden
        />
      </button>

      {abierto ? (
        <CardContent className="space-y-4 border-t border-border/80 pt-4 pb-5">
          {materia.categorias.map((categoria) => (
            <BloqueCategoria key={categoria.idCategoria} categoria={categoria} />
          ))}
        </CardContent>
      ) : null}
    </Card>
  );
}

function BloqueCategoria({ categoria }: { categoria: CategoriaNotaTutor }) {
  const pctAporte =
    categoria.puntajeMax > 0
      ? Math.min(100, (categoria.aporte / categoria.puntajeMax) * 100)
      : 0;

  return (
    <div className="rounded-xl border border-border/80 bg-muted/20 p-4">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div className="flex items-center gap-2">
          <Layers className="size-4 text-marino-800 dark:text-celeste-400" />
          <p className="font-medium">{categoria.nombre}</p>
        </div>
        <p className="text-xs text-muted-foreground">
          Aporte{" "}
          <span className="font-semibold tabular-nums text-foreground">
            {formatearNota(categoria.aporte)}
          </span>
          <span className="tabular-nums"> / {categoria.puntajeMax}</span>
        </p>
      </div>
      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-marino-800 transition-[width] dark:bg-celeste-400"
          style={{ width: `${pctAporte}%` }}
        />
      </div>

      <ul className="space-y-2">
        {categoria.actividades.map((actividad) => (
          <li key={actividad.idActividad}>
            <FilaActividadNota actividad={actividad} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function FilaActividadNota({ actividad }: { actividad: ActividadNotaTutor }) {
  const tieneNota = actividad.nota != null;
  const pct =
    tieneNota && actividad.puntajeMax > 0
      ? (actividad.nota! / actividad.puntajeMax) * 100
      : 0;
  const variante = varianteNota(actividad.nota, actividad.puntajeMax);

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border/60 bg-card px-3 py-3 sm:flex-row sm:items-center sm:gap-4">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <ListChecks className="size-3.5 shrink-0 text-muted-foreground" />
          <p className="text-sm font-medium leading-snug">
            {actividad.descripcion}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="tabular-nums">{actividad.fecha}</span>
          <span aria-hidden>·</span>
          <span className="tabular-nums">
            Peso {actividad.pesoPorcentaje.toFixed(0)}%
          </span>
          <Badge
            variant={
              actividad.prioridad === "ALTA"
                ? "warning"
                : actividad.prioridad === "BAJA"
                  ? "muted"
                  : "default"
            }
            className="font-normal"
          >
            Prioridad {etiquetaPrioridad(actividad.prioridad)}
          </Badge>
        </div>
      </div>

      <div className="flex w-full shrink-0 flex-col gap-1.5 sm:w-36">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Nota</span>
          <span
            className={cn(
              "font-semibold tabular-nums",
              !tieneNota && "text-muted-foreground",
            )}
          >
            {tieneNota
              ? `${actividad.nota!.toFixed(2)} / ${actividad.puntajeMax}`
              : "Sin registro"}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full transition-[width]",
              variante === "success" && "bg-emerald-500",
              variante === "warning" && "bg-amber-500",
              variante === "danger" && "bg-orange-500",
              variante === "muted" && "bg-muted-foreground/25",
            )}
            style={{ width: tieneNota ? `${pct}%` : "0%" }}
          />
        </div>
      </div>
    </div>
  );
}