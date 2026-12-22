"use client";

import type { EstadisticaHijoPanel } from "@/schemas/tutor-panel-inicio.schema";
import {
  etiquetaCursoEstudiante,
  nombreCompletoEstudiante,
} from "@/features/tutor/lib/estudiante-display";
import { cn } from "@/lib/utils";

const MAX_NOTA = 100;

function iniciales(hijo: EstadisticaHijoPanel): string {
  const n = hijo.nombre.trim().charAt(0);
  const p = hijo.paterno.trim().charAt(0);
  return (n + p).toUpperCase() || "?";
}

function colorBarraNota(nota: number): string {
  if (nota >= 70) return "bg-emerald-500";
  if (nota >= 51) return "bg-amber-500";
  return "bg-orange-500";
}

export function GraficoPromediosHijos({
  hijos,
}: {
  hijos: EstadisticaHijoPanel[];
}) {
  const conNota = hijos.filter((h) => h.promedioGestionAcumulado != null);
  if (!conNota.length) {
    return (
      <p className="text-sm text-muted-foreground">
        Aún no hay promedios acumulados en la gestión.
      </p>
    );
  }

  return (
    <div className="space-y-4" role="img" aria-label="Promedios acumulados por hijo">
      {conNota.map((hijo) => {
        const nota = hijo.promedioGestionAcumulado ?? 0;
        const pct = Math.min(100, Math.max(0, (nota / MAX_NOTA) * 100));
        return (
          <div key={hijo.idEstudiante} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="flex min-w-0 items-center gap-2 font-medium">
                <span
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-marino-900/10 text-xs font-semibold text-marino-900 dark:bg-celeste-400/15 dark:text-celeste-300"
                  aria-hidden
                >
                  {iniciales(hijo)}
                </span>
                <span className="truncate">{nombreCompletoEstudiante(hijo)}</span>
              </span>
              <span className="shrink-0 tabular-nums font-semibold">
                {nota.toFixed(1)}
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-muted">
              <div
                className={cn(
                  "h-full rounded-full transition-[width] duration-700 ease-out",
                  colorBarraNota(nota),
                )}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function segmentosAsistencia(resumen: {
  presentes: number;
  atrasos: number;
  faltas: number;
  permisos: number;
  total: number;
}) {
  const total = resumen.total || 1;
  return [
    { key: "P", n: resumen.presentes, className: "bg-emerald-500" },
    { key: "A", n: resumen.atrasos, className: "bg-amber-500" },
    { key: "F", n: resumen.faltas, className: "bg-orange-500" },
    { key: "J", n: resumen.permisos, className: "bg-sky-500" },
  ]
    .filter((s) => s.n > 0)
    .map((s) => ({ ...s, pct: (s.n / total) * 100 }));
}

function BarraAsistenciaTrimestres({
  trimestres,
}: {
  trimestres: EstadisticaHijoPanel["asistenciaPorTrimestre"];
}) {
  if (!trimestres.length) {
    return <div className="h-3 rounded-full bg-muted-foreground/15" />;
  }
  const pesos = trimestres.map((t) => Math.max(t.total, 1));
  const pesoTotal = pesos.reduce((a, b) => a + b, 0);

  return (
    <div
      className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-muted"
      role="presentation"
    >
      {trimestres.map((tri, index) => {
        const segmentos = segmentosAsistencia(tri);
        const ancho = (pesos[index] / pesoTotal) * 100;
        return (
          <div
            key={tri.idTrimestre}
            className="flex h-full min-w-0 overflow-hidden rounded-sm first:rounded-l-full last:rounded-r-full"
            style={{ width: `${ancho}%` }}
            title={`Trimestre ${tri.numero}: ${tri.porcentajeAsistencia.toFixed(0)}% (${tri.total} registros)`}
          >
            {segmentos.length ? (
              segmentos.map((s) => (
                <div
                  key={s.key}
                  className={cn("h-full", s.className)}
                  style={{ width: `${s.pct}%` }}
                />
              ))
            ) : (
              <div className="size-full bg-muted-foreground/12" />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function GraficoAsistenciaHijos({
  hijos,
}: {
  hijos: EstadisticaHijoPanel[];
}) {
  return (
    <div className="space-y-4" role="img" aria-label="Asistencia por hijo">
      {hijos.map((hijo) => {
        const r = hijo.resumenAsistencia;
        const trimestres = hijo.asistenciaPorTrimestre.length
          ? hijo.asistenciaPorTrimestre
          : [];

        return (
          <div key={hijo.idEstudiante} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="truncate font-medium">
                {nombreCompletoEstudiante(hijo)}
              </span>
              <span className="shrink-0 tabular-nums text-muted-foreground">
                {r.total > 0
                  ? `${r.porcentajeAsistencia.toFixed(0)}%`
                  : "Sin registros"}
              </span>
            </div>
            <BarraAsistenciaTrimestres trimestres={trimestres} />
            {trimestres.length > 0 ? (
              <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-muted-foreground">
                {trimestres.map((tri) => (
                  <span key={tri.idTrimestre}>
                    T{tri.numero}
                    {tri.estado ? " · vigente" : ""}:{" "}
                    {tri.total > 0
                      ? `${tri.porcentajeAsistencia.toFixed(0)}%`
                      : "—"}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function GraficoObservacionesHijos({
  hijos,
}: {
  hijos: EstadisticaHijoPanel[];
}) {
  const maxTotal = Math.max(1, ...hijos.map((h) => h.observaciones.total));

  return (
    <div className="space-y-4" role="img" aria-label="Observaciones por hijo">
      {hijos.map((hijo) => {
        const o = hijo.observaciones;
        const partes = [
          { n: o.felicitaciones, className: "bg-emerald-500" },
          { n: o.leves, className: "bg-amber-500" },
          { n: o.graves, className: "bg-rose-500" },
        ].filter((p) => p.n > 0);
        const anchoRelativo =
          o.total === 0 ? 0 : Math.max(8, (o.total / maxTotal) * 100);

        return (
          <div key={hijo.idEstudiante} className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="truncate font-medium">
                {nombreCompletoEstudiante(hijo)}
              </span>
              <span className="tabular-nums text-muted-foreground">{o.total}</span>
            </div>
            <div className="flex h-3 items-center">
              <div
                className="flex h-full min-w-0 overflow-hidden rounded-full bg-muted"
                style={{ width: `${anchoRelativo}%` }}
              >
                {partes.length ? (
                  partes.map((p, i) => (
                    <div
                      key={i}
                      className={cn("h-full", p.className)}
                      style={{ width: `${(p.n / o.total) * 100}%` }}
                    />
                  ))
                ) : (
                  <div className="size-full bg-muted-foreground/10" />
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function MiniStat({
  label,
  valor,
  destacado,
}: {
  label: string;
  valor: number | string;
  destacado?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border/80 px-3 py-2 text-center",
        destacado && "border-marino-600/35 bg-marino-900/5 dark:bg-celeste-400/5",
      )}
    >
      <p className="text-lg font-semibold tabular-nums">{valor}</p>
      <p className="text-[11px] leading-tight text-muted-foreground">{label}</p>
    </div>
  );
}

export function AvatarHijo({ hijo }: { hijo: EstadisticaHijoPanel }) {
  const curso = etiquetaCursoEstudiante(hijo);
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-marino-800 to-marino-950 text-sm font-bold text-white shadow-sm dark:from-celeste-500/30 dark:to-marino-900 dark:text-celeste-100">
        {iniciales(hijo)}
      </span>
      <div className="min-w-0">
        <p className="truncate font-semibold">{nombreCompletoEstudiante(hijo)}</p>
        <p className="text-sm text-muted-foreground">
          {curso ?? "Sin curso vigente"}
        </p>
      </div>
    </div>
  );
}