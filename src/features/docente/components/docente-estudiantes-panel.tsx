"use client";

import { useCallback, useState } from "react";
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
  const { ref, limpiar } = useReferenciaDestacada();
  const gestion = useDocenteStore((s) => s.gestion);
  const curso = useDocenteStore((s) => s.curso);
  const [estudiantes, setEstudiantes] = useState<
    {
      idInscripcion: number;
      idUsuarioEstudiante: number;
      nombre: string;
      rude: string;
    }[]
  >([]);
  const [listo, setListo] = useState(false);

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

  useDestacarReferencia({
    ref,
    items: estudiantes,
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
        <table className="w-full text-left text-sm sm:text-base">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th className="py-2 pr-4">Estudiante</th>
              <th className="py-2">RUDE</th>
            </tr>
          </thead>
          <tbody>
            {estudiantes.map((e) => (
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
      )}
    </div>
  );
}