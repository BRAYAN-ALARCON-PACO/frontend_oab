"use client";

import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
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
import toast from "react-hot-toast";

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
      toast.error(mensajeDesdeApi(e));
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

  return (
    <div className="space-y-6">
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

          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide">
                  <th className="px-2 py-2">N°</th>
                  <th className="px-2 py-2">Apellidos y nombres</th>
                  <th className="px-2 py-2">RUDE</th>
                  {data.trimestres.map((t) => (
                    <th key={t.idTrimestre} className="px-2 py-2 text-center">
                      {t.numero}T
                    </th>
                  ))}
                  <th className="px-2 py-2 text-center">Anual</th>
                  <th className="px-2 py-2 text-center">Estado</th>
                  <th className="px-2 py-2 text-center text-muted-foreground">OBS</th>
                </tr>
              </thead>
              <tbody>
                {data.filas.map((fila, i) => (
                  <tr key={fila.idInscripcion} className="border-b border-border/50">
                    <td className="px-2 py-1.5">{i + 1}</td>
                    <td className="px-2 py-1.5">{fila.nombre}</td>
                    <td className="px-2 py-1.5 text-xs text-muted-foreground">
                      {fila.rude}
                    </td>
                    {fila.notasTrimestre.map((n, idx) => (
                      <td
                        key={idx}
                        className={cn(
                          "px-2 py-1.5 text-center",
                          notaEsReprobada(n) && "font-semibold text-rose-500",
                        )}
                      >
                        {n != null ? n.toFixed(1) : "—"}
                      </td>
                    ))}
                    <td
                      className={cn(
                        "px-2 py-1.5 text-center font-medium",
                        notaEsReprobada(fila.notaAnual) && "text-rose-500",
                      )}
                    >
                      {fila.notaAnual != null ? fila.notaAnual.toFixed(1) : "—"}
                    </td>
                    <td
                      className={cn(
                        "px-2 py-1.5 text-center text-xs font-semibold uppercase",
                        fila.estadoAnual === "REPROBADO" && "text-rose-500",
                        fila.estadoAnual === "PROMOVIDO" && "text-emerald-600",
                      )}
                    >
                      {fila.estadoAnual ?? "—"}
                    </td>
                    <td className="px-2 py-1.5 text-center text-xs text-muted-foreground">
                      Próximamente
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </div>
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