"use client";

import { Fragment } from "react";
import { Input } from "@/components/ui/input";
import { estiloCategoria } from "@/features/docente/components/cursos/categoria-orden.util";
import { notaEsReprobada } from "@/features/docente/components/cursos/cualitativo.util";
import { usePantallaTablaAjustada } from "@/hooks/use-pantalla-tabla-ajustada";
import type { DocenteLibretaTrimestre } from "@/schemas/docente-panel.schema";
import { cn } from "@/lib/utils";

type LibretaData = Pick<DocenteLibretaTrimestre, "categorias" | "filas">;

export function DocenteLibretaTabla({
  data,
  notasEdit,
  onNotaChange,
  ajustada = false,
}: {
  data: LibretaData;
  notasEdit: Record<number, Record<number, number | null>>;
  onNotaChange: (
    idInscripcion: number,
    idActividad: number,
    valor: number | null,
  ) => void;
  ajustada?: boolean;
}) {
  const pantallaAjustada = usePantallaTablaAjustada();
  const ajustadaEfectiva = ajustada && pantallaAjustada;

  const actividades = data.categorias.flatMap((c) =>
    c.actividades.map((a) => ({ ...a, categoria: c.nombre })),
  );

  return (
    <div
      role={ajustadaEfectiva ? "region" : undefined}
      tabIndex={ajustadaEfectiva ? 0 : undefined}
      aria-label={ajustadaEfectiva ? "Planilla de notas del trimestre" : undefined}
      className={cn(
        "libreta-tabla-scroll rounded-xl border border-white/10 bg-slate-950/50",
        ajustadaEfectiva
          ? "min-h-0 flex-1 overflow-auto overscroll-contain"
          : "overflow-x-auto",
      )}
    >
      <table className="min-w-max border-collapse text-sm">
        <thead className="sticky top-0 z-20">
          <tr className="border-b border-white/10 bg-violet-950/30 text-left uppercase tracking-wide text-violet-200/80">
            <th className="libreta-sticky-col sticky left-0 z-30 bg-slate-950 px-2 py-2">
              Estudiante
            </th>
            {data.categorias.map((cat) => {
              const estilo = estiloCategoria(cat.nombre);
              return (
                <th
                  key={cat.idCategoria}
                  colSpan={cat.actividades.length + 1}
                  className={cn(
                    "border-l border-white/10 px-2 py-1 text-center",
                    estilo.cabecera,
                  )}
                >
                  <span
                    className={cn(
                      "rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase",
                      estilo.badge,
                    )}
                  >
                    {cat.nombre}
                  </span>
                </th>
              );
            })}
            <th className="border-l border-white/10 px-2 py-2">Nota trim.</th>
            <th className="px-2 py-2">Cualitativo</th>
          </tr>
          <tr className="border-b border-white/10 bg-slate-950/95 text-muted-foreground">
            <th className="libreta-sticky-col sticky left-0 z-30 bg-slate-950 px-2 py-1" />
            {data.categorias.map((cat) => (
              <Fragment key={`h-act-${cat.idCategoria}`}>
                {cat.actividades.map((act) => (
                  <th
                    key={act.idActividad}
                    className="max-w-[88px] border-l border-white/5 px-1 py-1 font-normal"
                    title={act.descripcion}
                  >
                    <span className="line-clamp-2">{act.descripcion}</span>
                  </th>
                ))}
                <th className="border-l border-white/10 px-1 py-1 font-semibold text-violet-300">
                  ∑
                </th>
              </Fragment>
            ))}
            <th className="border-l border-white/10" colSpan={2} />
          </tr>
        </thead>
        <tbody>
          {data.filas.map((fila) => {
            const edits = notasEdit[fila.idInscripcion] ?? {};
            return (
              <tr key={fila.idInscripcion} className="border-b border-white/5">
                <td className="libreta-sticky-col sticky left-0 z-10 max-w-[160px] bg-slate-950 px-2 py-1.5 font-medium">
                  {fila.nombre}
                </td>
                {data.categorias.map((cat) => (
                  <Fragment key={`row-cat-${cat.idCategoria}-${fila.idInscripcion}`}>
                    {cat.actividades.map((act) => {
                      const clave = String(act.idActividad);
                      const base =
                        edits[act.idActividad] ??
                        (fila.notas[clave] != null
                          ? Number(fila.notas[clave])
                          : null);
                      return (
                        <td
                          key={act.idActividad}
                          className="border-l border-white/5 px-0.5 py-0.5"
                        >
                          <Input
                            type="number"
                            className="h-7 w-14 px-1 text-center text-xs"
                            value={base ?? ""}
                            onChange={(e) => {
                              const v = e.target.value;
                              onNotaChange(
                                fila.idInscripcion,
                                act.idActividad,
                                v === "" ? null : Number(v),
                              );
                            }}
                          />
                        </td>
                      );
                    })}
                    <td className="border-l border-white/10 px-1 text-center font-medium">
                      {fila.aportes[String(cat.idCategoria)]?.toFixed(1) ?? "—"}
                    </td>
                  </Fragment>
                ))}
                <td
                  className={cn(
                    "border-l border-white/10 px-2 text-center font-semibold",
                    notaEsReprobada(fila.notaTrimestre) && "text-rose-400",
                  )}
                >
                  {fila.notaTrimestre.toFixed(1)}
                </td>
                <td
                  className={cn(
                    "px-2 text-center font-semibold",
                    fila.cualitativo === "ED" && "text-rose-400",
                  )}
                >
                  {fila.cualitativo ?? "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {actividades.length === 0 ? (
        <p className="p-4 text-sm text-muted-foreground">
          Crea actividades en los acordeones de arriba para armar la planilla.
        </p>
      ) : null}
    </div>
  );
}