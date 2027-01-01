"use client";

import { useCallback, useMemo, useState } from "react";
import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { avisos } from "@/lib/avisos";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { AdminCursoFiltros } from "@/features/admin/components/admin-curso-filtros";
import { BadgeEstado } from "@/components/shared/badge-estado";
import { DataTable, type ColumnaTabla } from "@/components/shared/data-table";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { API_ROUTES } from "@/constants/api";
import { api } from "@/services/api";
import { mensajeDesdeApi } from "@/lib/api-error";
import { useAdminStore } from "@/stores/admin.store";

type AlertaItem = {
  idAlerta: number;
  nivel: number;
  fecha: string;
  motivo: string;
  estudiante: string | null;
  curso: string | null;
};

type RiesgoResp = {
  total: number;
  porNivel: Record<string, number>;
  items: AlertaItem[];
};

type AsistenciaResp = {
  totalRegistros: number;
  porEstado: Record<string, number>;
  porcentajeAsistencia: number | null;
};

const asistenciaChartConfig = {
  cantidad: { label: "Registros", color: "hsl(var(--chart-2))" },
} satisfies ChartConfig;

export function AdminReportesPanel({ vista }: { vista?: string }) {
  const gestion = useAdminStore((s) => s.gestion);
  const [riesgo, setRiesgo] = useState<RiesgoResp | null>(null);
  const [asistencia, setAsistencia] = useState<AsistenciaResp | null>(null);
  const [indicadores, setIndicadores] = useState<{
    accesosRegistrados: number;
  } | null>(null);

  const g = gestion ?? undefined;

  const cargarRiesgo = useCallback(async () => {
    try {
      const { data } = await api.get<RiesgoResp>(API_ROUTES.admin.reportes.riesgo(g));
      setRiesgo(data);
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    }
  }, [g]);

  const cargarAsistencia = useCallback(async () => {
    try {
      const { data } = await api.get<AsistenciaResp>(
        API_ROUTES.admin.reportes.asistencia(g),
      );
      setAsistencia(data);
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    }
  }, [g]);

  useCargarDatos(() => {
    if (vista === "indicadores") return;
    void cargarRiesgo();
    void cargarAsistencia();
  }, [vista, cargarRiesgo, cargarAsistencia]);

  const alertas = useMemo(
    () => (riesgo?.items ?? []).slice(0, 50),
    [riesgo?.items],
  );

  const columnasAlertas = useMemo((): ColumnaTabla<AlertaItem>[] => {
    return [
      {
        id: "nivel",
        encabezado: "Nivel",
        ordenable: true,
        valorOrden: (a) => a.nivel,
        celda: (a) => <BadgeEstado tipo="alerta" valor={a.nivel} />,
      },
      {
        id: "estudiante",
        encabezado: "Estudiante",
        principal: true,
        ordenable: true,
        valorOrden: (a) => a.estudiante ?? "",
        celda: (a) => a.estudiante ?? "—",
      },
      {
        id: "curso",
        encabezado: "Curso",
        ordenable: true,
        valorOrden: (a) => a.curso ?? "",
        celda: (a) => a.curso ?? "—",
      },
      {
        id: "motivo",
        encabezado: "Motivo",
        celda: (a) => <span className="block max-w-xs truncate">{a.motivo}</span>,
      },
      {
        id: "fecha",
        encabezado: "Fecha",
        ordenable: true,
        valorOrden: (a) => a.fecha,
        celda: (a) => a.fecha,
      },
    ];
  }, []);

  if (vista === "indicadores") {
    return (
      <div className="space-y-6">
        <SectionHeader title="Indicadores del proyecto" subtitle="OE7 — métricas de tesis" />
        <Button
          type="button"
          onClick={() =>
            void api
              .get<{ accesosRegistrados: number }>(
                API_ROUTES.admin.reportes.indicadores(g),
              )
              .then((r) => setIndicadores(r.data))
              .catch((e) => avisos.error(mensajeDesdeApi(e)))
          }
        >
          Cargar indicadores
        </Button>
        {indicadores ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Accesos registrados</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-semibold tabular-nums">
              {indicadores.accesosRegistrados}
            </CardContent>
          </Card>
        ) : null}
      </div>
    );
  }

  const chartAsistencia = asistencia
    ? Object.entries(asistencia.porEstado).map(([estado, cantidad]) => ({
        estado,
        cantidad,
      }))
    : [];

  return (
    <div className="space-y-6">
      <SectionHeader title="Reportes" subtitle="Riesgo y asistencia de ingreso" />
      <AdminCursoFiltros compact />
      <div className="flex gap-2">
        <Button type="button" variant="secondary" onClick={() => void cargarRiesgo()}>
          Actualizar riesgo
        </Button>
        <Button type="button" variant="secondary" onClick={() => void cargarAsistencia()}>
          Actualizar asistencia
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Alertas activas</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{riesgo?.total ?? "—"}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">% asistencia ingreso</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">
            {asistencia?.porcentajeAsistencia != null
              ? `${asistencia.porcentajeAsistencia}%`
              : "—"}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Registros ingreso</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">
            {asistencia?.totalRegistros ?? "—"}
          </CardContent>
        </Card>
      </div>

      {chartAsistencia.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Asistencia por estado</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={asistenciaChartConfig} className="h-[220px] w-full">
              <BarChart data={chartAsistencia}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                <XAxis dataKey="estado" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="cantidad" fill="var(--color-cantidad)" radius={6} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Detalle de alertas</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columnas={columnasAlertas}
            datos={alertas}
            clave={(a) => a.idAlerta}
            sinPaginacion
            etiquetaFilas="alertas"
            vacio={{
              titulo: "Sin alertas",
              descripcion: "No hay alertas en el detalle para esta consulta.",
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}