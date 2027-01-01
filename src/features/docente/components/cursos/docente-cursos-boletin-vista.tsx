"use client";

import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { DataTable, type ColumnaTabla } from "@/components/shared/data-table";
import { PaginaAjustada } from "@/components/shared/pagina-ajustada";
import { buildCursosHref } from "@/features/docente/components/cursos/docente-cursos-query";
import { notaEsReprobada } from "@/features/docente/components/cursos/cualitativo.util";
import { DocenteSectionHeader } from "@/features/docente/components/ui/docente-section-header";
import { mensajeDesdeApi } from "@/lib/api-error";
import type { DocenteBoletinMateria } from "@/schemas/docente-panel.schema";
import { fetchBoletinMateria } from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import { cn } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { avisos } from "@/lib/avisos";

const chartConfig = {
  aprobados: { label: "Aprobados", color: "hsl(152 76% 45%)" },
  reprobados: { label: "Reprobados", color: "hsl(350 75% 55%)" },
} satisfies ChartConfig;

export function DocenteCursosBoletinVista({
  idGrado,
  idParalelo,
  idMateria,
}: {
  idGrado: number;
  idParalelo: number;
  idMateria: number;
}) {
  const gestion = useDocenteStore((s) => s.gestion);
  const [data, setData] = useState<DocenteBoletinMateria | null>(null);
  const [loading, setLoading] = useState(true);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const resp = await fetchBoletinMateria(
        idGrado,
        idParalelo,
        idMateria,
        gestion ?? undefined,
      );
      setData(resp);
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    } finally {
      setLoading(false);
    }
  }, [gestion, idGrado, idParalelo, idMateria]);

  useCargarDatos(cargar, [cargar]);

  const chartData = useMemo(
    () =>
      data?.estadisticas.map((e) => ({
        trimestre: `${e.numero}T`,
        aprobados: e.aprobados,
        reprobados: e.reprobados,
      })) ?? [],
    [data],
  );

  type BoletinFila = DocenteBoletinMateria["filas"][number];
  type FilaIndice = { fila: BoletinFila; index: number };

  const filasConIndice = useMemo((): FilaIndice[] => {
    if (!data) return [];
    return data.filas.map((fila, index) => ({ fila, index }));
  }, [data]);

  const columnasTabla = useMemo((): ColumnaTabla<FilaIndice>[] => {
    if (!data) return [];

    const trimCols: ColumnaTabla<FilaIndice>[] = data.trimestres.map((t, idx) => ({
      id: `trim-${t.idTrimestre}`,
      encabezado: `${t.numero}T`,
      alineacion: "center",
      celda: ({ fila }) => {
        const n = fila.notasTrimestre[idx];
        return (
          <span className={cn(notaEsReprobada(n) && "font-semibold text-rose-500")}>
            {n != null ? n.toFixed(1) : "—"}
          </span>
        );
      },
    }));

    return [
      {
        id: "num",
        encabezado: "N°",
        alineacion: "center",
        celda: ({ index }) => index + 1,
      },
      {
        id: "nombre",
        encabezado: "Apellidos y nombres",
        principal: true,
        ordenable: true,
        valorOrden: ({ fila }) => fila.nombre,
        celda: ({ fila }) => fila.nombre,
      },
      {
        id: "rude",
        encabezado: "RUDE",
        ordenable: true,
        valorOrden: ({ fila }) => fila.rude,
        celda: ({ fila }) => (
          <span className="text-xs text-muted-foreground">{fila.rude}</span>
        ),
      },
      ...trimCols,
      {
        id: "anual",
        encabezado: "Anual",
        alineacion: "center",
        celda: ({ fila }) => (
          <span
            className={cn(
              "font-medium",
              notaEsReprobada(fila.notaAnual) && "text-rose-500",
            )}
          >
            {fila.notaAnual != null ? fila.notaAnual.toFixed(1) : "—"}
          </span>
        ),
      },
      {
        id: "estado",
        encabezado: "Estado",
        alineacion: "center",
        ordenable: true,
        valorOrden: ({ fila }) => fila.estadoAnual ?? "",
        celda: ({ fila }) => (
          <span
            className={cn(
              "text-xs font-semibold uppercase",
              fila.estadoAnual === "REPROBADO" && "text-rose-500",
              fila.estadoAnual === "PROMOVIDO" && "text-emerald-600",
            )}
          >
            {fila.estadoAnual ?? "—"}
          </span>
        ),
      },
      {
        id: "obs",
        encabezado: "OBS",
        alineacion: "center",
        celda: () => (
          <span className="text-xs text-muted-foreground">Próximamente</span>
        ),
      },
    ];
  }, [data]);

  return (
    <PaginaAjustada>
      <div className="shrink-0 space-y-6">
        <Button asChild variant="ghost" size="sm" className="-ml-2 gap-1 text-muted-foreground">
          <Link href={buildCursosHref("portada", {})}>
            <ArrowLeft className="size-4" />
            Volver a mis cursos
          </Link>
        </Button>

        {loading && !data ? (
          <p className="text-sm text-muted-foreground">Cargando boletín…</p>
        ) : null}

        {data ? (
          <>
            <DocenteSectionHeader
              eyebrow="Boletín anual"
              title={data.encabezado.materia}
              subtitle={`${data.encabezado.docente} · ${data.encabezado.grado} ${data.encabezado.paralelo} · Gestión ${data.gestion}`}
            />

            <BoletinBarrasChart chartData={chartData} />
          </>
        ) : null}
      </div>

      {data ? (
        <DataTable
          ajustada
          className="min-h-0 flex-1 flex flex-col"
          columnas={columnasTabla}
          datos={filasConIndice}
          clave={({ fila }) => fila.idInscripcion}
          cargando={loading}
          sinPaginacion
          etiquetaFilas="estudiantes"
          contenedorClassName="border-white/10"
          vacio={{ titulo: "Sin estudiantes en el boletín" }}
        />
      ) : null}
    </PaginaAjustada>
  );
}

function BoletinBarrasChart({
  chartData,
}: {
  chartData: { trimestre: string; aprobados: number; reprobados: number }[];
}) {
  if (chartData.length === 0) return null;
  return (
    <ChartContainer config={chartConfig} className="h-[240px] w-full">
      <BarChart data={chartData} margin={{ left: 8, right: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="trimestre" tickLine={false} axisLine={false} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={32} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="aprobados" fill="var(--color-aprobados)" radius={4} />
        <Bar dataKey="reprobados" fill="var(--color-reprobados)" radius={4} />
      </BarChart>
    </ChartContainer>
  );
}