"use client";

import {
  AlertTriangle,
  BookOpen,
  ChevronRight,
  ClipboardList,
  GraduationCap,
  MessageSquare,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { guardarUltimoEstudiante } from "@/features/tutor/actions";
import {
  AvatarHijo,
  GraficoAsistenciaHijos,
  GraficoObservacionesHijos,
  GraficoPromediosHijos,
  MiniStat,
} from "@/features/tutor/components/tutor-inicio-graficos";
import { mensajeDesdeApi } from "@/lib/api-error";
import type { PanelInicioTutor } from "@/schemas/tutor-panel-inicio.schema";
import { tutorService } from "@/services/tutor.service";
import { cn } from "@/lib/utils";

function promedioFamiliar(hijos: PanelInicioTutor["hijos"]): number | null {
  const notas = hijos
    .map((h) => h.promedioGeneral)
    .filter((n): n is number => n != null);
  if (!notas.length) return null;
  return notas.reduce((a, b) => a + b, 0) / notas.length;
}

function asistenciaPromedio(hijos: PanelInicioTutor["hijos"]): number {
  if (!hijos.length) return 0;
  const suma = hijos.reduce(
    (acc, h) => acc + h.resumenAsistencia.porcentajeAsistencia,
    0,
  );
  return suma / hijos.length;
}

export function TutorInicioPage() {
  const router = useRouter();
  const [panel, setPanel] = useState<PanelInicioTutor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await tutorService.panelInicio();
      setPanel(data);
    } catch (err) {
      setError(mensajeDesdeApi(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void cargar();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [cargar]);

  const hijos = panel?.hijos ?? [];
  const trimestre = panel?.trimestreVigente;

  const totales = useMemo(() => {
    const promFam = promedioFamiliar(hijos);
    return {
      hijos: hijos.length,
      promedioFamiliar: promFam,
      asistenciaMedia: asistenciaPromedio(hijos),
      comunicados: hijos.reduce((a, h) => a + h.comunicados, 0),
      observaciones: hijos.reduce((a, h) => a + h.observaciones.total, 0),
      alertas: hijos.reduce((a, h) => a + h.alertasActivas, 0),
      citaciones: hijos.reduce((a, h) => a + h.citacionesPendientes, 0),
    };
  }, [hijos]);

  const irAHijo = (id: number) => {
    void guardarUltimoEstudiante(id).then(() => {
      router.push(`/tutor/${id}`);
    });
  };

  if (loading && !panel) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-28 w-full rounded-2xl" />
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="space-y-3 py-8">
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button type="button" onClick={() => void cargar()}>
            Reintentar
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!hijos.length) {
    return (
      <Card className="overflow-hidden border-dashed">
        <CardContent className="space-y-3 py-12 text-center">
          <GraduationCap className="mx-auto size-10 text-muted-foreground" />
          <p className="font-medium">Sin estudiantes asignados</p>
          <p className="text-sm text-muted-foreground">
            Comuníquese con la administración del colegio.
          </p>
          <Button asChild variant="secondary" className="mt-2">
            <Link href="/tutor/perfil">Ir a mi perfil</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <section
        className={cn(
          "relative overflow-hidden rounded-2xl border border-marino-700/20 bg-marino-950 px-5 py-6 text-white shadow-md",
          "dark:border-celeste-400/20 dark:bg-[#070d1a]",
        )}
      >
        <div
          className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-celeste-400/10 blur-2xl"
          aria-hidden
        />
        <div className="relative space-y-1">
          <p className="text-sm font-medium text-celeste-200/90">Gestión actual</p>
          <h1 className="text-2xl font-semibold tracking-tight">
            Resumen de sus hijos
          </h1>
          <p className="max-w-xl text-sm text-white/75">
            {trimestre
              ? `Trimestre ${trimestre.numero} · notas y seguimiento consolidado`
              : "Indicadores del año escolar vigente"}
          </p>
        </div>
        <div className="relative mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-white/10 px-3 py-2.5 backdrop-blur-sm">
            <p className="text-2xl font-bold tabular-nums">{totales.hijos}</p>
            <p className="text-xs text-white/70">Estudiantes</p>
          </div>
          <div className="rounded-xl bg-white/10 px-3 py-2.5 backdrop-blur-sm">
            <p className="text-2xl font-bold tabular-nums">
              {totales.promedioFamiliar != null
                ? totales.promedioFamiliar.toFixed(1)
                : "—"}
            </p>
            <p className="text-xs text-white/70">Prom. familiar</p>
          </div>
          <div className="rounded-xl bg-white/10 px-3 py-2.5 backdrop-blur-sm">
            <p className="text-2xl font-bold tabular-nums">
              {totales.asistenciaMedia.toFixed(0)}%
            </p>
            <p className="text-xs text-white/70">Asistencia media</p>
          </div>
          <div className="rounded-xl bg-white/10 px-3 py-2.5 backdrop-blur-sm">
            <p className="text-2xl font-bold tabular-nums">{totales.alertas}</p>
            <p className="text-xs text-white/70">Alertas activas</p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <GraduationCap className="size-4 text-marino-800 dark:text-celeste-400" />
              Promedio general
              {trimestre ? (
                <span className="text-xs font-normal text-muted-foreground">
                  T{trimestre.numero}
                </span>
              ) : null}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <GraficoPromediosHijos hijos={hijos} />
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <ClipboardList className="size-4 text-marino-800 dark:text-celeste-400" />
              Asistencia en la gestión
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <GraficoAsistenciaHijos hijos={hijos} />
            <div className="flex flex-wrap gap-3 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <span className="size-2 rounded-full bg-emerald-500" />
                Presente
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="size-2 rounded-full bg-amber-500" />
                Atraso
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="size-2 rounded-full bg-orange-500" />
                Falta
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="size-2 rounded-full bg-sky-500" />
                Permiso
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageSquare className="size-4 text-marino-800 dark:text-celeste-400" />
              Observaciones registradas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <GraficoObservacionesHijos hijos={hijos} />
            <p className="mt-3 text-xs text-muted-foreground">
              Verde: felicitación · Ámbar: leve · Rosa: grave
            </p>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Detalle por estudiante</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {hijos.map((hijo) => (
            <Card
              key={hijo.idEstudiante}
              className="group overflow-hidden shadow-sm transition-shadow hover:shadow-md"
            >
              <CardContent className="space-y-4 pt-5">
                <AvatarHijo hijo={hijo} />
                <div className="grid grid-cols-3 gap-2">
                  <MiniStat
                    label="Promedio"
                    valor={
                      hijo.promedioGeneral != null
                        ? hijo.promedioGeneral.toFixed(1)
                        : "—"
                    }
                    destacado
                  />
                  <MiniStat
                    label="Asistencia"
                    valor={`${hijo.resumenAsistencia.porcentajeAsistencia.toFixed(0)}%`}
                  />
                  <MiniStat label="Comunicados" valor={hijo.comunicados} />
                  <MiniStat label="Observaciones" valor={hijo.observaciones.total} />
                  <MiniStat label="Citaciones" valor={hijo.citacionesPendientes} />
                  <MiniStat
                    label="Alertas"
                    valor={hijo.alertasActivas}
                    destacado={hijo.alertasActivas > 0}
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    className="flex-1 gap-1"
                    onClick={() => irAHijo(hijo.idEstudiante)}
                  >
                    Ver panel
                    <ChevronRight className="size-4" />
                  </Button>
                  <Button asChild variant="secondary" size="sm">
                    <Link href={`/tutor/${hijo.idEstudiante}/notas`}>Notas</Link>
                  </Button>
                  <Button asChild variant="secondary" size="sm">
                    <Link href={`/tutor/${hijo.idEstudiante}/asistencia`}>
                      Asistencia
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {(totales.citaciones > 0 || totales.comunicados > 0) && (
        <Card className="border-marino-600/25 bg-muted/20">
          <CardContent className="flex flex-wrap items-center gap-4 py-4 text-sm">
            {totales.citaciones > 0 ? (
              <span className="inline-flex items-center gap-2 text-muted-foreground">
                <AlertTriangle className="size-4 text-amber-600" />
                {totales.citaciones} cita
                {totales.citaciones === 1 ? "" : "s"} pendiente
                {totales.citaciones === 1 ? "" : "s"} en el hogar
              </span>
            ) : null}
            {totales.comunicados > 0 ? (
              <span className="inline-flex items-center gap-2 text-muted-foreground">
                <BookOpen className="size-4 text-marino-700 dark:text-celeste-400" />
                {totales.comunicados} comunicado
                {totales.comunicados === 1 ? "" : "s"} del curso este año
              </span>
            ) : null}
            <Button asChild variant="link" className="ml-auto h-auto p-0">
              <Link href="/tutor/notificaciones">Ver notificaciones</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {hijos.length > 1 ? (
        <p className="text-center text-sm text-muted-foreground">
          También puede cambiar de estudiante desde{" "}
          <Link
            href="/tutor/estudiantes"
            className="font-medium text-marino-800 underline-offset-2 hover:underline dark:text-celeste-400"
          >
            Estudiantes a cargo
          </Link>
          .
        </p>
      ) : null}
    </div>
  );
}