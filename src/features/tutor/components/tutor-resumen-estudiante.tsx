"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useEstudianteActivo } from "@/features/tutor/hooks/use-estudiante-activo";
import {
  formatearRangoHora,
  nombreDocenteCorto,
} from "@/features/tutor/lib/horario-display";
import { nombreCompletoEstudiante } from "@/features/tutor/lib/estudiante-display";
import { mensajeDesdeApi } from "@/lib/api-error";
import type { ResumenDashboardTutor } from "@/schemas/tutor-dashboard.schema";
import { tutorService } from "@/services/tutor.service";

const SECCIONES = [
  { slug: "notas", label: "Notas" },
  { slug: "horario", label: "Horario" },
  { slug: "asistencia", label: "Asistencia" },
  { slug: "observaciones", label: "Observaciones" },
  { slug: "citaciones", label: "Citaciones" },
  { slug: "permisos", label: "Permisos" },
  { slug: "comunicados", label: "Comunicados" },
] as const;

export function TutorResumenEstudiante() {
  const { estudiante, idRuta } = useEstudianteActivo();
  const [resumen, setResumen] = useState<ResumenDashboardTutor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    if (!idRuta) return;
    setLoading(true);
    setError(null);
    try {
      setResumen(await tutorService.resumenEstudiante(idRuta));
    } catch (err) {
      setError(mensajeDesdeApi(err));
    } finally {
      setLoading(false);
    }
  }, [idRuta]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void cargar();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [cargar]);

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

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : error ? (
        <Card>
          <CardContent className="flex flex-wrap items-center gap-3 py-6">
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button type="button" size="sm" onClick={() => void cargar()}>
              Reintentar
            </Button>
          </CardContent>
        </Card>
      ) : resumen ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <KpiCard
              titulo="Promedio trimestre"
              valor={
                resumen.promedioGeneral != null
                  ? `${resumen.promedioGeneral.toFixed(1)} / 100`
                  : "Sin notas"
              }
              detalle={
                resumen.trimestreVigente
                  ? `${resumen.trimestreVigente.numero}° trimestre`
                  : undefined
              }
            />
            <KpiCard
              titulo="Asistencia"
              valor={`${resumen.resumenAsistencia.porcentajeAsistencia.toFixed(0)}%`}
              detalle={`${resumen.resumenAsistencia.presentes} presentes · ${resumen.resumenAsistencia.faltas} faltas · ${resumen.resumenAsistencia.permisos} permisos`}
            />
            <KpiCard
              titulo="Alertas activas"
              valor={String(resumen.alertasActivas.length)}
              detalle={
                resumen.alertasActivas.length
                  ? resumen.alertasActivas
                      .map((a) => `Nivel ${a.nivel}`)
                      .join(", ")
                  : "Sin alertas"
              }
            />
            <KpiCard
              titulo="Próxima citación"
              valor={
                resumen.proximaCitacion
                  ? resumen.proximaCitacion.fechaCita
                  : "Sin citación"
              }
              detalle={
                resumen.proximaCitacion
                  ? nombreDocenteCorto(resumen.proximaCitacion.docente)
                  : undefined
              }
            />
            <KpiCard
              titulo="Última observación"
              valor={
                resumen.ultimaObservacion
                  ? resumen.ultimaObservacion.fecha
                  : "Sin registros"
              }
              detalle={resumen.ultimaObservacion?.motivo}
            />
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Horario de hoy
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {resumen.horarioHoy.length === 0 ? (
                  <p className="text-muted-foreground">Sin clases hoy</p>
                ) : (
                  resumen.horarioHoy.map((bloque) => (
                    <p key={`${bloque.horaIni}-${bloque.materia.idMateria}`}>
                      <span className="font-medium">{bloque.materia.nombre}</span>
                      <br />
                      <span className="text-muted-foreground">
                        {formatearRangoHora(bloque.horaIni, bloque.horaFin)}
                      </span>
                    </p>
                  ))
                )}
                <Button asChild variant="link" className="h-auto px-0 text-sm">
                  <Link href={`/tutor/${idRuta}/horario`}>Ver horario completo</Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          {resumen.alertasActivas.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {resumen.alertasActivas.map((alerta) => (
                <Badge key={alerta.idAlerta} variant="warning">
                  Alerta nivel {alerta.nivel}: {alerta.motivo.slice(0, 60)}
                </Badge>
              ))}
            </div>
          ) : null}
        </>
      ) : null}

      <div>
        <h2 className="mb-3 text-lg font-semibold">Accesos rápidos</h2>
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

function KpiCard({
  titulo,
  valor,
  detalle,
}: {
  titulo: string;
  valor: string;
  detalle?: string;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {titulo}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-xl font-semibold tracking-tight">{valor}</p>
        {detalle ? (
          <p className="mt-1 text-xs text-muted-foreground">{detalle}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}