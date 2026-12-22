"use client";

import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { useMemo } from "react";

import { GlowArea, type GlowDatum } from "@/features/tutor/charts/glow-area";
import type { EstadisticaHijoPanel } from "@/schemas/tutor-panel-inicio.schema";
import { nombreCompletoEstudiante } from "@/features/tutor/lib/estudiante-display";

const ZONA_LA_PAZ = "America/La_Paz";

function mesCalendarioActualLaPaz(): string {
  const cadena = new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA_LA_PAZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  return cadena.slice(0, 7);
}

function etiquetaMes(mes: string): string {
  const fecha = parseISO(`${mes}-01`);
  const abrev = format(fecha, "MMM", { locale: es }).replace(".", "");
  return abrev.charAt(0).toUpperCase() + abrev.slice(1);
}

function tituloMes(mes: string): string {
  const fecha = parseISO(`${mes}-01`);
  const nombre = format(fecha, "MMMM yyyy", { locale: es });
  return nombre.charAt(0).toUpperCase() + nombre.slice(1);
}

function prepararSerieMensual(hijo: EstadisticaHijoPanel): {
  data: GlowDatum[];
  lastIsPartial: boolean;
} {
  const conNota = hijo.rendimientoPorMes.filter(
    (item) => item.promedioGeneral != null,
  );
  const mesActual = mesCalendarioActualLaPaz();
  const data: GlowDatum[] = conNota.map((item) => ({
    label: etiquetaMes(item.mes),
    title: tituloMes(item.mes),
    value: item.promedioGeneral as number,
  }));
  const ultimo = conNota.at(-1);
  const lastIsPartial =
    ultimo != null &&
    ultimo.mes === mesActual &&
    conNota.length > 1;
  return { data, lastIsPartial };
}

function GraficoPromedioMensual({ hijo }: { hijo: EstadisticaHijoPanel }) {
  const { data, lastIsPartial } = useMemo(
    () => prepararSerieMensual(hijo),
    [hijo],
  );

  if (data.length < 2) {
    return (
      <p className="text-sm text-muted-foreground">
        {data.length === 1
          ? `Solo hay promedio registrado en ${data[0].title ?? data[0].label}; se necesitan al menos dos meses para la curva.`
          : "Aún no hay promedios mensuales con notas en esta gestión."}
      </p>
    );
  }

  return (
    <GlowArea
      data={data}
      className="h-[280px]"
      format={(value) => value.toFixed(1)}
      highlight={data.length - 1}
      highlightLabel="Último mes"
      lastIsPartial={lastIsPartial}
      partialLabel="Mes en curso"
    />
  );
}

export function TarjetasRendimientoGestionInicio({
  hijos,
  gestionActual,
}: {
  hijos: EstadisticaHijoPanel[];
  gestionActual: number;
}) {
  if (!hijos.length) return null;

  return (
    <div className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">
          Rendimiento en la gestión {gestionActual}
        </h2>
        <p className="text-sm text-muted-foreground">
          Promedio mensual de notas registradas; pase el cursor sobre la curva
          para ver cada mes.
        </p>
      </div>
      <div className="grid gap-4">
        {hijos.map((hijo) => {
          const acumulado = hijo.promedioGestionAcumulado;
          return (
            <article
              key={hijo.idEstudiante}
              className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm ring-1 ring-black/[0.03] dark:ring-white/[0.04]"
            >
              <header className="mb-4 flex flex-wrap items-start justify-between gap-2 border-b border-border/50 pb-4">
                <div>
                  <p className="font-semibold text-foreground">
                    {nombreCompletoEstudiante(hijo)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Evolución mensual del promedio
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">
                    Promedio acumulado
                  </p>
                  <p
                    className="font-mono text-2xl font-bold tabular-nums text-teal-700 dark:text-teal-400"
                    aria-label="Promedio acumulado"
                  >
                    {acumulado != null ? acumulado.toFixed(1) : "—"}
                  </p>
                </div>
              </header>
              <GraficoPromedioMensual hijo={hijo} />
            </article>
          );
        })}
      </div>
    </div>
  );
}