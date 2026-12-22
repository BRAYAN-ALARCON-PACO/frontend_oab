"use client";

import { useCallback, useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EstudiantePageHero } from "@/features/estudiante/components/ui/estudiante-page-hero";
import { EstadisticaNeon } from "@/features/estudiante/components/ui/estadistica-neon";
import { TarjetaModulo } from "@/features/estudiante/components/ui/tarjeta-modulo";
import {
  formatearRangoHora,
  nombreDocenteCorto,
} from "@/features/tutor/lib/horario-display";
import { SECCIONES_ESTUDIANTE } from "@/features/estudiante/lib/secciones";
import { mensajeDesdeApi } from "@/lib/api-error";
import { nombreCompleto } from "@/lib/usuario-display";
import type { ResumenDashboardTutor } from "@/schemas/tutor-dashboard.schema";
import { estudianteService } from "@/services/estudiante.service";
import { useAuthStore } from "@/stores/auth.store";

export function EstudianteInicioPage() {
  const usuario = useAuthStore((s) => s.usuario);
  const [resumen, setResumen] = useState<ResumenDashboardTutor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setResumen(await estudianteService.miResumen());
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

  const curso = resumen?.curso;
  const cursoLabel = curso ? `${curso.grado} ${curso.paralelo}` : null;

  return (
    <div className="space-y-8">
      <EstudiantePageHero
        titulo={usuario ? `Hola, ${nombreCompleto(usuario).split(" ")[0]}` : "Tu espacio"}
        subtitulo="Consulta notas, asistencia, observaciones y todo lo que pasa en tu curso."
        chips={
          <>
            {cursoLabel ? (
              <Badge variant="muted" className="border border-celeste-400/25">
                {cursoLabel}
              </Badge>
            ) : null}
            {resumen?.trimestreVigente ? (
              <Badge variant="muted" className="border border-celeste-400/25">
                {resumen.trimestreVigente.numero}° trimestre
              </Badge>
            ) : null}
          </>
        }
      />

      {loading && !resumen ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
      ) : error ? (
        <div className="glass-panel flex flex-wrap items-center gap-3 rounded-2xl p-6">
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button type="button" size="sm" onClick={() => void cargar()}>
            Reintentar
          </Button>
        </div>
      ) : resumen ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <EstadisticaNeon
              etiqueta="Promedio trimestre"
              valor={
                resumen.promedioGeneral != null
                  ? resumen.promedioGeneral.toFixed(1)
                  : "—"
              }
              detalle="sobre 100"
            />
            <EstadisticaNeon
              etiqueta="Asistencia"
              valor={`${resumen.resumenAsistencia.porcentajeAsistencia.toFixed(1)}%`}
              detalle={`${resumen.resumenAsistencia.presentes} presentes`}
            />
            <EstadisticaNeon
              etiqueta="Alertas activas"
              valor={String(resumen.alertasActivas.length)}
              destacado={resumen.alertasActivas.length > 0}
            />
            <EstadisticaNeon
              etiqueta="Próxima citación"
              valor={resumen.proximaCitacion ? "Programada" : "—"}
              detalle={
                resumen.proximaCitacion?.fechaCita?.slice(0, 10) ?? "Sin citas"
              }
            />
          </div>

          {resumen.horarioHoy.length > 0 ? (
            <section className="glass-panel space-y-3 rounded-2xl p-5">
              <h3 className="font-display text-lg font-semibold">
                Hoy en clase
              </h3>
              <ul className="grid gap-2 sm:grid-cols-2">
                {resumen.horarioHoy.map((bloque) => (
                  <li
                    key={`${bloque.idDia}-${bloque.horaIni}-${bloque.materia.idMateria}`}
                    className="rounded-xl border border-border/60 bg-card/50 p-3 text-sm"
                  >
                    <p className="font-medium">{bloque.materia.nombre}</p>
                    <p className="text-muted-foreground">
                      {formatearRangoHora(bloque.horaIni, bloque.horaFin)} ·{" "}
                      {nombreDocenteCorto(bloque.docente)}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section>
            <h3 className="mb-3 font-display text-lg font-semibold">
              Accesos rápidos
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {SECCIONES_ESTUDIANTE.filter(
                (s) => s.href !== "/estudiante/dashboard",
              ).map((seccion) => (
                <TarjetaModulo
                  key={seccion.href}
                  href={seccion.href}
                  titulo={seccion.label}
                  descripcion={seccion.descripcion ?? ""}
                  icon={seccion.icon}
                />
              ))}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}