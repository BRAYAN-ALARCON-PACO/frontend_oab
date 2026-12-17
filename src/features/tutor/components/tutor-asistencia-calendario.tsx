"use client";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isWeekend,
  parseISO,
  startOfMonth,
} from "date-fns";
import { es } from "date-fns/locale";
import { useMemo } from "react";

import type {
  EstadoAsistenciaTutor,
  ItemAsistenciaTutor,
  PeriodoGestionAsistencia,
  TrimestreAsistenciaTutor,
} from "@/schemas/tutor-asistencia.schema";
import { cn } from "@/lib/utils";

const DIAS_SEMANA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

function etiquetaCortaEstado(estado: EstadoAsistenciaTutor): string {
  const map: Record<EstadoAsistenciaTutor, string> = {
    PRESENTE: "P",
    ATRASO: "A",
    FALTA: "F",
    PERMISO: "J",
  };
  return map[estado];
}

function clasesCelda(estado: EstadoAsistenciaTutor | null): string {
  if (!estado) return "border-border/80 bg-muted/30 text-muted-foreground";
  if (estado === "PRESENTE")
    return "border-emerald-500/40 bg-emerald-500/15 text-emerald-900 dark:text-emerald-100";
  if (estado === "ATRASO")
    return "border-amber-500/40 bg-amber-500/15 text-amber-900 dark:text-amber-100";
  if (estado === "FALTA")
    return "border-orange-500/50 bg-orange-500/15 text-orange-900 dark:text-orange-100";
  return "border-sky-500/40 bg-sky-500/15 text-sky-900 dark:text-sky-100";
}

function diaEnPeriodoGestion(
  fecha: string,
  periodo: PeriodoGestionAsistencia | null,
): boolean {
  if (!periodo) return true;
  return fecha >= periodo.fechaIni && fecha <= periodo.fechaFin;
}

function diaEnAlgunTrimestre(
  fecha: string,
  trimestres: TrimestreAsistenciaTutor[],
): boolean {
  if (!trimestres.length) return true;
  return trimestres.some(
    (t) => fecha >= t.fechaIni && fecha <= t.fechaFin,
  );
}

function mesesDelPeriodo(periodo: PeriodoGestionAsistencia | null): Date[] {
  if (!periodo) return [];
  const inicio = startOfMonth(parseISO(periodo.fechaIni));
  const fin = endOfMonth(parseISO(periodo.fechaFin));
  const meses: Date[] = [];
  let cursor = inicio;
  while (cursor <= fin) {
    meses.push(cursor);
    cursor = addMonths(cursor, 1);
  }
  return meses;
}

function offsetLunes(dayIndex: number): number {
  return dayIndex === 0 ? 6 : dayIndex - 1;
}

export function TutorAsistenciaCalendario({
  itemsGestion,
  trimestres,
  periodoGestion,
  onPermiso,
}: {
  itemsGestion: ItemAsistenciaTutor[];
  trimestres: TrimestreAsistenciaTutor[];
  periodoGestion: PeriodoGestionAsistencia | null;
  onPermiso?: (item: ItemAsistenciaTutor) => void;
}) {
  const porFecha = useMemo(() => {
    const map = new Map<string, ItemAsistenciaTutor>();
    for (const item of itemsGestion) {
      map.set(item.fecha, item);
    }
    return map;
  }, [itemsGestion]);

  const meses = useMemo(
    () => mesesDelPeriodo(periodoGestion),
    [periodoGestion],
  );

  if (!periodoGestion || !meses.length) {
    return (
      <p className="text-sm text-muted-foreground">
        No hay trimestres configurados para la gestión actual.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded border border-emerald-500/40 bg-emerald-500/15" />
          Presente
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded border border-amber-500/40 bg-amber-500/15" />
          Atraso
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded border border-orange-500/50 bg-orange-500/15" />
          Falta
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded border border-sky-500/40 bg-sky-500/15" />
          Permiso
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded border border-border/80 bg-muted/30" />
          Sin registro
        </span>
      </div>

      {meses.map((mes) => {
        const inicioMes = startOfMonth(mes);
        const finMes = endOfMonth(mes);
        const dias = eachDayOfInterval({ start: inicioMes, end: finMes });
        const padding = offsetLunes(getDay(inicioMes));

        return (
          <section key={format(mes, "yyyy-MM")} className="space-y-2">
            <h3 className="text-sm font-semibold capitalize">
              {format(mes, "MMMM yyyy", { locale: es })}
            </h3>
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium text-muted-foreground sm:text-xs">
              {DIAS_SEMANA.map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: padding }).map((_, i) => (
                <div key={`pad-${i}`} className="min-h-10" aria-hidden />
              ))}
              {dias.map((dia) => {
                const fecha = format(dia, "yyyy-MM-dd");
                const item = porFecha.get(fecha);
                const enGestion =
                  diaEnPeriodoGestion(fecha, periodoGestion) &&
                  diaEnAlgunTrimestre(fecha, trimestres);
                const finDeSemana = isWeekend(dia);
                const estado = item?.estado ?? null;
                const interactivo =
                  item?.estado === "PERMISO" && item.permiso && onPermiso;

                const contenido = (
                  <>
                    <span className="text-[10px] font-medium tabular-nums opacity-80">
                      {format(dia, "d")}
                    </span>
                    {enGestion && estado ? (
                      <span className="text-[10px] font-semibold leading-none sm:text-xs">
                        {etiquetaCortaEstado(estado)}
                      </span>
                    ) : enGestion && !finDeSemana ? (
                      <span className="text-[9px] text-muted-foreground">—</span>
                    ) : null}
                  </>
                );

                const className = cn(
                  "flex min-h-10 flex-col items-center justify-center gap-0.5 rounded-lg border text-xs",
                  !enGestion && "border-transparent bg-transparent opacity-30",
                  enGestion && clasesCelda(estado),
                  enGestion && finDeSemana && !estado && "bg-muted/15 opacity-60",
                );

                if (interactivo) {
                  return (
                    <button
                      key={fecha}
                      type="button"
                      className={cn(className, "cursor-pointer hover:opacity-90")}
                      title={`${fecha}: Permiso`}
                      onClick={() => onPermiso?.(item)}
                    >
                      {contenido}
                    </button>
                  );
                }

                return (
                  <div
                    key={fecha}
                    className={className}
                    title={
                      estado
                        ? `${fecha}: ${estado}`
                        : enGestion
                          ? `${fecha}: sin registro`
                          : fecha
                    }
                  >
                    {contenido}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}