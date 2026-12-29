"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useCargarDatos } from "@/hooks/use-cargar-datos";

import { FiltroCursoDocente } from "@/features/docente/components/filtro-curso-docente";
import { DocenteSectionHeader } from "@/features/docente/components/ui/docente-section-header";
import { useContextoDocente } from "@/hooks/use-contexto-docente";
import {
  propsReferencia,
  ReferenciaDestacadaSuspense,
  useDestacarReferencia,
  useReferenciaDestacada,
} from "@/features/notificacion/lib/referencia-destacada";
import { Input } from "@/components/ui/input";
import { coincideTokensEnHaystack } from "@/lib/texto-busqueda";
import { fetchEstudiantesCurso } from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import { mensajeDesdeApi } from "@/lib/api-error";
import toast from "react-hot-toast";

export function DocenteEstudiantesPanel() {
  return (
    <ReferenciaDestacadaSuspense>
      <DocenteEstudiantesPanelInner />
    </ReferenciaDestacadaSuspense>
  );
}

function DocenteEstudiantesPanelInner() {
  useContextoDocente();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { ref, limpiar } = useReferenciaDestacada();
  const gestion = useDocenteStore((s) => s.gestion);
  const curso = useDocenteStore((s) => s.curso);
  const [busqueda, setBusqueda] = useState(
    () => searchParams.get("q") ?? "",
  );
  const [estudiantes, setEstudiantes] = useState<
    {
      idInscripcion: number;
      idUsuarioEstudiante: number;
      nombre: string;
      rude: string;
    }[]
  >([]);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    const q = searchParams.get("q");
    if (!q) return;
    const next = new URLSearchParams(searchParams.toString());
    next.delete("q");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);

  const cargar = useCallback(async () => {
    if (!curso) {
      setEstudiantes([]);
      setListo(true);
      return;
    }
    setListo(false);
    try {
      const res = await fetchEstudiantesCurso(
        curso.idGrado,
        curso.idParalelo,
        gestion ?? undefined,
      );
      setEstudiantes(res.estudiantes);
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    } finally {
      setListo(true);
    }
  }, [curso, gestion]);

  useCargarDatos(cargar, [cargar]);

  const filtrados = useMemo(() => {
    if (!busqueda.trim()) return estudiantes;
    return estudiantes.filter((e) =>
      coincideTokensEnHaystack(`${e.nombre} ${e.rude}`, busqueda),
    );
  }, [estudiantes, busqueda]);

  useDestacarReferencia({
    ref,
    items: filtrados,
    cargado: listo,
    getId: (e) => e.idUsuarioEstudiante,
    limpiar,
  });

  return (
    <div className="space-y-6">
      <DocenteSectionHeader
        title="Estudiantes"
        subtitle="Listado del curso seleccionado"
        filtros={<FiltroCursoDocente />}
      />
      {!curso ? (
        <p className="text-sm text-muted-foreground">
          Selecciona un curso en el filtro de arriba.
        </p>
      ) : (
        <>
          <Input
            placeholder="Filtrar por nombre o RUDE…"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="max-w-md"
          />
          <table className="w-full text-left text-sm sm:text-base">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="py-2 pr-4">Estudiante</th>
                <th className="py-2">RUDE</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((e) => (
                <tr
                  key={e.idInscripcion}
                  className="border-b border-border/60"
                  {...propsReferencia(e.idUsuarioEstudiante)}
                >
                  <td className="py-2 pr-4">{e.nombre}</td>
                  <td className="py-2 font-mono text-xs sm:text-sm">{e.rude}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}