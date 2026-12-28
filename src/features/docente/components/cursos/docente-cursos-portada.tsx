"use client";

import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { Button } from "@/components/ui/button";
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
import toast from "react-hot-toast";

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
      toast.error(mensajeDesdeApi(e));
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

  return (
    <div className="space-y-6">
      <DocenteSectionHeader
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

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/80 via-slate-950/90 to-violet-950/40 p-1 shadow-xl backdrop-blur-md">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-xs uppercase tracking-[0.15em] text-violet-300/90">
              <th className="px-4 py-3 font-semibold">Curso</th>
              <th className="px-4 py-3 font-semibold">Área / materia</th>
              <th className="px-4 py-3 font-semibold">Nivel</th>
              <th className="px-4 py-3 font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-muted-foreground">
                  Cargando asignaciones…
                </td>
              </tr>
            ) : filasVisibles.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-muted-foreground">
                  No hay cursos asignados en esta gestión.
                </td>
              </tr>
            ) : (
              filasVisibles.map((f) => (
                <tr
                  key={`${f.idGrado}-${f.idParalelo}-${f.idMateria}`}
                  className="border-b border-white/5 transition-colors hover:bg-white/[0.03]"
                >
                  <td className="px-4 py-3 font-medium text-slate-100">
                    {f.cursoLabel}
                  </td>
                  <td className="px-4 py-3 text-slate-200">{f.materia}</td>
                  <td className="px-4 py-3 text-muted-foreground">{f.nivel}</td>
                  <td className="px-4 py-3">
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
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}