"use client";

import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { Button } from "@/components/ui/button";
import { DataTable, type ColumnaTabla } from "@/components/shared/data-table";
import { PaginaAjustada } from "@/components/shared/pagina-ajustada";
import { FiltroCursoDocente } from "@/features/docente/components/filtro-curso-docente";
import { DocenteSectionHeader } from "@/features/docente/components/ui/docente-section-header";
import { useContextoDocente } from "@/hooks/use-contexto-docente";
import {
  buildCursosHref,
} from "@/features/docente/components/cursos/docente-cursos-query";
import { mensajeDesdeApi } from "@/lib/api-error";
import { fetchDocenteContexto } from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import { ClipboardList, UserCheck } from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { avisos } from "@/lib/avisos";

type Fila = {
  idGrado: number;
  idParalelo: number;
  idMateria: number;
  cursoLabel: string;
  materia: string;
  nivel: string;
};

export function DocenteCursosPortada() {
  useContextoDocente();
  const gestion = useDocenteStore((s) => s.gestion);
  const cursoSel = useDocenteStore((s) => s.curso);
  const [loading, setLoading] = useState(true);
  const [trimestres, setTrimestres] = useState<
    { idTrimestre: number; numero: number }[]
  >([]);
  const [filas, setFilas] = useState<Fila[]>([]);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const ctx = await fetchDocenteContexto(gestion ?? undefined);
      setTrimestres(
        ctx.trimestresGestion.map((t) => ({
          idTrimestre: t.idTrimestre,
          numero: t.numero,
        })),
      );
      const rows: Fila[] = [];
      for (const c of ctx.cursos) {
        for (const m of c.materias) {
          rows.push({
            idGrado: c.idGrado,
            idParalelo: c.idParalelo,
            idMateria: m.idMateria,
            cursoLabel: `${c.grado} ${c.paralelo}`,
            materia: m.nombre,
            nivel: c.nivel,
          });
        }
      }
      setFilas(rows);
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    } finally {
      setLoading(false);
    }
  }, [gestion]);

  useCargarDatos(cargar, [cargar]);

  const trimPorNumero = useMemo(() => {
    const map = new Map<number, number>();
    for (const t of trimestres) map.set(t.numero, t.idTrimestre);
    return map;
  }, [trimestres]);

  const filasVisibles = useMemo(() => {
    if (!cursoSel) return filas;
    return filas.filter(
      (f) =>
        f.idGrado === cursoSel.idGrado &&
        f.idParalelo === cursoSel.idParalelo,
    );
  }, [cursoSel, filas]);

  const columnas = useMemo((): ColumnaTabla<Fila>[] => {
    return [
      {
        id: "curso",
        encabezado: "Curso",
        principal: true,
        ordenable: true,
        valorOrden: (f) => f.cursoLabel,
        celda: (f) => <span className="font-medium text-slate-100">{f.cursoLabel}</span>,
        className: "text-slate-100",
      },
      {
        id: "materia",
        encabezado: "Área / materia",
        ordenable: true,
        valorOrden: (f) => f.materia,
        celda: (f) => <span className="text-slate-200">{f.materia}</span>,
      },
      {
        id: "nivel",
        encabezado: "Nivel",
        ordenable: true,
        valorOrden: (f) => f.nivel,
        celda: (f) => <span className="text-muted-foreground">{f.nivel}</span>,
      },
      {
        id: "acciones",
        encabezado: "Acciones",
        celda: (f) => (
          <div className="flex flex-wrap gap-1.5">
            <Button asChild size="sm" variant="secondary" className="h-8 gap-1">
              <Link
                href={buildCursosHref("asistencia", {
                  idGrado: f.idGrado,
                  idParalelo: f.idParalelo,
                })}
              >
                <UserCheck className="size-3.5" />
                Asistencia
              </Link>
            </Button>
            {([1, 2, 3] as const).map((num) => {
              const idTrim = trimPorNumero.get(num);
              if (!idTrim) return null;
              return (
                <Button
                  key={num}
                  asChild
                  size="sm"
                  variant="outline"
                  className="h-8 border-violet-500/40 bg-violet-500/5 text-xs"
                >
                  <Link
                    href={buildCursosHref("trim", {
                      idGrado: f.idGrado,
                      idParalelo: f.idParalelo,
                      idMateria: f.idMateria,
                      idTrimestre: idTrim,
                    })}
                  >
                    {num} TRIM
                  </Link>
                </Button>
              );
            })}
            <Button asChild size="sm" variant="outline" className="h-8 gap-1">
              <Link
                href={buildCursosHref("boletin", {
                  idGrado: f.idGrado,
                  idParalelo: f.idParalelo,
                  idMateria: f.idMateria,
                })}
              >
                <ClipboardList className="size-3.5" />
                Boletín
              </Link>
            </Button>
          </div>
        ),
      },
    ];
  }, [trimPorNumero]);

  return (
    <PaginaAjustada>
      <DocenteSectionHeader
        className="shrink-0"
        eyebrow="Mis cursos"
        title="Planilla por curso y área"
        subtitle="Elige asistencia, libreta trimestral o boletín anual para cada asignación"
        filtros={<FiltroCursoDocente />}
        badge={
          <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-200">
            Gestión {gestion ?? "—"}
          </span>
        }
      />

      <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/80 via-slate-950/90 to-violet-950/40 p-1 shadow-xl backdrop-blur-md">
        <DataTable
          ajustada
          className="min-h-0 flex-1 flex flex-col"
          columnas={columnas}
          datos={filasVisibles}
          clave={(f) => `${f.idGrado}-${f.idParalelo}-${f.idMateria}`}
          cargando={loading}
          sinPaginacion
          etiquetaFilas="asignaciones"
          contenedorClassName="border-0 bg-transparent shadow-none rounded-xl"
          tablaClassName="min-w-[720px] text-sm [&_thead]:border-b [&_thead]:border-white/10 [&_th]:text-xs [&_th]:uppercase [&_th]:tracking-[0.15em] [&_th]:text-violet-300/90 [&_th]:font-semibold [&_tr]:border-b [&_tr]:border-white/5 [&_tr:hover]:bg-white/[0.03] [&_tbody_td]:text-slate-200"
          vacio={{
            titulo: "No hay cursos asignados",
            descripcion: "No hay asignaciones en esta gestión.",
          }}
        />
      </div>
    </PaginaAjustada>
  );
}