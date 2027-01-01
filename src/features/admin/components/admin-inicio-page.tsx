"use client";

import {
  BarChart3,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  Megaphone,
  UserCheck,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { avisos } from "@/lib/avisos";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { EstadisticaNeon } from "@/features/estudiante/components/ui/estadistica-neon";
import { DocenteQuickActionCard } from "@/features/docente/components/ui/docente-quick-action-card";
import { DocenteSectionHeader } from "@/features/docente/components/ui/docente-section-header";
import { AdminCursoFiltros } from "@/features/admin/components/admin-curso-filtros";
import { ETIQUETAS_CARGO, cargoDe } from "@/features/admin/lib/cargos";
import { mensajeDesdeApi } from "@/lib/api-error";
import {
  fetchAdminInicio,
  fetchRendimientoSerie,
} from "@/services/admin.service";
import { useAdminStore } from "@/stores/admin.store";
import { useAuthStore } from "@/stores/auth.store";

const chartConfig = {
  promedio: {
    label: "Promedio del curso",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig;

export function AdminInicioPage() {
  const usuario = useAuthStore((s) => s.usuario);
  const cargo = cargoDe(usuario);
  const gestion = useAdminStore((s) => s.gestion);
  const idGrado = useAdminStore((s) => s.idGrado);
  const idParalelo = useAdminStore((s) => s.idParalelo);

  const [panel, setPanel] = useState<Awaited<
    ReturnType<typeof fetchAdminInicio>
  > | null>(null);
  const [serie, setSerie] = useState<
    Awaited<ReturnType<typeof fetchRendimientoSerie>> | null
  >(null);

  useEffect(() => {
    void fetchAdminInicio()
      .then(setPanel)
      .catch((e) => avisos.error(mensajeDesdeApi(e)));
  }, []);

  useEffect(() => {
    if (idGrado == null || idParalelo == null) return;
    void fetchRendimientoSerie({
      idGrado,
      idParalelo,
      gestion: gestion ?? undefined,
    })
      .then(setSerie)
      .catch(() => setSerie(null));
  }, [gestion, idGrado, idParalelo]);

  const chartData = useMemo(
    () =>
      (serie?.puntos ?? []).map((p) => ({
        trimestre: `T${p.trimestre}`,
        promedio: p.promedio ?? 0,
        tieneDato: p.promedio != null,
      })),
    [serie],
  );

  const gestionLabel = gestion ?? panel?.gestion ?? "—";
  return (
    <div className="space-y-6 sm:space-y-8">
      <DocenteSectionHeader
        eyebrow="Panel institucional"
        title="¿Qué necesitas hacer hoy?"
        subtitle="Accesos rápidos a operaciones de dirección y secretaría"
        badge={
          <span className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium text-foreground">
            Gestión {gestionLabel}
          </span>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <DocenteQuickActionCard
            href="/admin/asistencia"
            title="Pasar asistencia"
            description="Registro de ingreso (todos los estudiantes)"
            icon={UserCheck}
            tone="green"
          />
          <DocenteQuickActionCard
            href="/admin/reportes"
            title="Ver estadísticas por curso"
            description="Riesgo, asistencia y rendimiento"
            icon={BarChart3}
            tone="amber"
          />
          <DocenteQuickActionCard
            href="/admin/comunicacion"
            title="Publicar anuncio"
            description="Avisos por nivel escolar"
            icon={Megaphone}
            tone="violet"
          />
          <DocenteQuickActionCard
            href="/admin/supervision"
            title="Agenda y citaciones"
            description="Supervisión y seguimiento"
            icon={CalendarDays}
            tone="blue"
          />
          <DocenteQuickActionCard
            href="/admin/academico"
            title="Estudiantes por curso"
            description="Paralelo, grado y nivel en Académico"
            icon={GraduationCap}
            tone="cyan"
          />
          <DocenteQuickActionCard
            href="/admin/permisos"
            title="Permisos de asistencia"
            description={`${panel?.permisosPendientes ?? 0} pendientes`}
            icon={ClipboardList}
            tone="rose"
          />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <EstadisticaNeon
          etiqueta="Permisos pendientes"
          valor={String(panel?.permisosPendientes ?? 0)}
          destacado={(panel?.permisosPendientes ?? 0) > 0}
        />
        <EstadisticaNeon
          etiqueta="Informes en revisión"
          valor={String(panel?.informesEnRevision ?? 0)}
          destacado={(panel?.informesEnRevision ?? 0) > 0}
        />
        <EstadisticaNeon
          etiqueta="Alertas activas"
          valor={String(panel?.alertasActivas ?? 0)}
          destacado={(panel?.alertasActivas ?? 0) > 0}
        />
      </div>

      <section className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <BarChart3 className="h-4 w-4" />
          Desempeño general por curso
        </h3>
        <p className="text-sm text-muted-foreground">
          Promedio del paralelo por trimestre en la gestión activa.
        </p>
        <AdminCursoFiltros compact />
        {idGrado == null || idParalelo == null ? (
          <p className="text-sm text-muted-foreground">
            Selecciona grado y paralelo para ver la curva.
          </p>
        ) : chartData.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Sin datos de notas para este curso en la gestión {gestionLabel}.
          </p>
        ) : (
          <ChartContainer config={chartConfig} className="h-[200px] w-full min-w-0 sm:h-[240px]">
            <LineChart data={chartData} margin={{ left: 8, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
              <XAxis dataKey="trimestre" tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                type="monotone"
                dataKey="promedio"
                stroke="var(--color-promedio)"
                strokeWidth={2}
                dot={{ r: 4 }}
                connectNulls
              />
            </LineChart>
          </ChartContainer>
        )}
        {cargo ? (
          <p className="text-xs text-muted-foreground">
            Cargo: {ETIQUETAS_CARGO[cargo]}
            {panel?.trimestreVigente
              ? ` · Trimestre vigente: T${panel.trimestreVigente.numero}`
              : ""}
          </p>
        ) : null}
      </section>
    </div>
  );
}