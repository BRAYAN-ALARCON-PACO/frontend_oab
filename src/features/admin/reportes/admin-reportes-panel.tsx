"use client";

import { useCallback, useState } from "react";
import { useCargarDatos } from "@/hooks/use-cargar-datos";
import toast from "react-hot-toast";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { AdminCursoFiltros } from "@/features/admin/components/admin-curso-filtros";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { Badge } from "@/components/ui/badge";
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

type RiesgoResp = {
  total: number;
  porNivel: Record<string, number>;
  items: {
    idAlerta: number;
    nivel: number;
    fecha: string;
    motivo: string;
    estudiante: string | null;
    curso: string | null;
  }[];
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
      toast.error(mensajeDesdeApi(e));
    }
  }, [g]);

  const cargarAsistencia = useCallback(async () => {
    try {
      const { data } = await api.get<AsistenciaResp>(
        API_ROUTES.admin.reportes.asistencia(g),
      );
      setAsistencia(data);
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    }
  }, [g]);

  useCargarDatos(() => {
    if (vista === "indicadores") return;
    void cargarRiesgo();
    void cargarAsistencia();
  }, [vista, cargarRiesgo, cargarAsistencia]);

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
              .catch((e) => toast.error(mensajeDesdeApi(e)))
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
        <CardContent className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-2 py-2">Nivel</th>
                <th className="px-2 py-2">Estudiante</th>
                <th className="px-2 py-2">Curso</th>
                <th className="px-2 py-2">Motivo</th>
                <th className="px-2 py-2">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {(riesgo?.items ?? []).slice(0, 50).map((a) => (
                <tr key={a.idAlerta} className="border-t border-border">
                  <td className="px-2 py-2">
                    <Badge variant={a.nivel >= 3 ? "warning" : "muted"}>
                      {a.nivel}
                    </Badge>
                  </td>
                  <td className="px-2 py-2">{a.estudiante ?? "—"}</td>
                  <td className="px-2 py-2">{a.curso ?? "—"}</td>
                  <td className="max-w-xs truncate px-2 py-2">{a.motivo}</td>
                  <td className="px-2 py-2">{a.fecha}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}