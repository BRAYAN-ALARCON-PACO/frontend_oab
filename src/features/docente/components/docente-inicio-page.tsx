"use client";

export const instant = false;

import {
  CalendarDays,
  ClipboardList,
  GraduationCap,
  Sparkles,
  Star,
  UserCheck,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";

import { EstadisticaNeon } from "@/features/estudiante/components/ui/estadistica-neon";
import { DocenteQuickActionCard } from "@/features/docente/components/ui/docente-quick-action-card";
import { DocenteSectionHeader } from "@/features/docente/components/ui/docente-section-header";
import { mensajeDesdeApi } from "@/lib/api-error";
import {
  fetchConsolidadoNotas,
  fetchDocenteContexto,
  fetchDocenteInicio,
  fetchMisActividades,
} from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import { avisos } from "@/lib/avisos";

export function DocenteInicioPage() {
  const gestion = useDocenteStore((s) => s.gestion);
  const curso = useDocenteStore((s) => s.curso);
  const idMateria = useDocenteStore((s) => s.idMateria);
  const [data, setData] = useState<Awaited<
    ReturnType<typeof fetchDocenteInicio>
  > | null>(null);
  const [resumenNotas, setResumenNotas] = useState<string | null>(null);
  const [countActividades, setCountActividades] = useState(0);

  useEffect(() => {
    void (async () => {
      try {
        setData(await fetchDocenteInicio(gestion ?? undefined));
      } catch (e) {
        avisos.error(mensajeDesdeApi(e));
      }
    })();
  }, [gestion]);

  useEffect(() => {
    void (async () => {
      if (!curso || idMateria == null) return;
      try {
        const acts = await fetchMisActividades({
          gestion: gestion ?? undefined,
          idGrado: curso.idGrado,
          idParalelo: curso.idParalelo,
          idMateria,
        });
        setCountActividades(Array.isArray(acts) ? acts.length : 0);
        const ctx = await fetchDocenteContexto(gestion ?? undefined);
        const tri =
          ctx.trimestresGestion.find((t) => t.estado) ??
          ctx.trimestresGestion.at(-1);
        if (!tri) return;
        const cons = (await fetchConsolidadoNotas({
          gestion: gestion ?? undefined,
          idGrado: curso.idGrado,
          idParalelo: curso.idParalelo,
          idMateria,
          idTrimestre: tri.idTrimestre,
        })) as {
          estudiantes?: { notaTrimestre: number | null }[];
        };
        const nums =
          cons.estudiantes?.map((e) => e.notaTrimestre).filter((n) => n != null) ??
          [];
        if (nums.length) {
          const prom =
            nums.reduce((a, b) => a + (b as number), 0) / nums.length;
          const bajos = nums.filter((n) => (n as number) < 51).length;
          setResumenNotas(
            `Promedio ${prom.toFixed(1)} · ${bajos} bajo 51 pts`,
          );
        }
      } catch {
        setResumenNotas(null);
      }
    })();
  }, [curso, gestion, idMateria]);

  const clasesHoy = (data?.clasesHoy ?? []) as {
    materia?: { nombre?: string };
    horaIni?: string;
    horaFin?: string;
    curso?: { grado?: string; paralelo?: string };
  }[];

  return (
    <div className="space-y-8">
      <DocenteSectionHeader
        eyebrow="Tu jornada"
        title="¿Qué necesitas hacer hoy?"
        subtitle="Accede directamente a las tareas más frecuentes de tu aula"
        badge={
          <span className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium">
            Gestión {gestion ?? data?.gestionConsultada ?? "—"}
          </span>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <DocenteQuickActionCard
          href="/docente/cursos?vista=portada"
          title="Pasar asistencia"
          description="Registra la asistencia de tu curso"
          icon={UserCheck}
          tone="green"
        />
        <DocenteQuickActionCard
          href="/docente/cursos?vista=portada"
          title="Registrar notas"
          description={`${countActividades} actividades en curso`}
          icon={Star}
          tone="amber"
        />
        <DocenteQuickActionCard
          href="/docente/cursos?vista=portada"
          title="Registrar actividad"
          description="Crea una actividad evaluable"
          icon={Sparkles}
          tone="violet"
        />
        <DocenteQuickActionCard
          href="/docente/citaciones"
          title="Agenda y citaciones"
          description={`${data?.proximasCitaciones?.length ?? 0} en gestión`}
          icon={CalendarDays}
          tone="blue"
        />
        <DocenteQuickActionCard
          href="/docente/cursos?vista=portada"
          title="Mis estudiantes"
          description="Listas por curso"
          icon={GraduationCap}
          tone="cyan"
        />
        <DocenteQuickActionCard
          href="/docente/observaciones"
          title="Reporte rápido"
          description="Observaciones y reconocimientos"
          icon={Zap}
          tone="rose"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <EstadisticaNeon
          etiqueta="Clases hoy"
          valor={String(clasesHoy.length)}
        />
        <EstadisticaNeon
          etiqueta="Citaciones"
          valor={String(data?.proximasCitaciones?.length ?? 0)}
        />
        <EstadisticaNeon
          etiqueta="Alertas"
          valor={String(data?.alertasRecientes?.length ?? 0)}
          destacado={(data?.alertasRecientes?.length ?? 0) > 0}
        />
      </div>

      <section className="space-y-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <ClipboardList className="h-4 w-4" />
          Rendimiento del curso
        </h3>
        {resumenNotas ? (
          <p className="glass-card rounded-xl px-4 py-3 text-sm">{resumenNotas}</p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Elige un curso en Mis cursos o con el filtro de cada pantalla para ver el resumen
            del trimestre.
          </p>
        )}
        {clasesHoy.length > 0 ? (
          <ul className="space-y-2 text-sm">
            {clasesHoy.map((c, i) => (
              <li
                key={i}
                className="rounded-xl border border-border/60 px-3 py-2"
              >
                {c.materia?.nombre ?? "Clase"}{" "}
                <span className="text-muted-foreground">
                  {String(c.horaIni ?? "").slice(0, 5)}–
                  {String(c.horaFin ?? "").slice(0, 5)}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  );
}