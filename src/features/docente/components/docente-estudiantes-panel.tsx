"use client";

import { useEffect, useState } from "react";

import { fetchEstudiantesCurso } from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import { mensajeDesdeApi } from "@/lib/api-error";
import toast from "react-hot-toast";

export function DocenteEstudiantesPanel() {
  const gestion = useDocenteStore((s) => s.gestion);
  const curso = useDocenteStore((s) => s.curso);
  const [estudiantes, setEstudiantes] = useState<
    { idInscripcion: number; nombre: string; rude: string }[]
  >([]);

  useEffect(() => {
    if (!curso) return;
    void (async () => {
      try {
        const res = await fetchEstudiantesCurso(
          curso.idGrado,
          curso.idParalelo,
          gestion ?? undefined,
        );
        setEstudiantes(res.estudiantes);
      } catch (e) {
        toast.error(mensajeDesdeApi(e));
      }
    })();
  }, [curso, gestion]);

  if (!curso) {
    return (
      <p className="text-sm text-muted-foreground">
        Selecciona un curso en la barra superior.
      </p>
    );
  }

  return (
    <table className="w-full text-left text-sm">
      <thead>
        <tr className="border-b border-border text-muted-foreground">
          <th className="py-2 pr-4">Estudiante</th>
          <th className="py-2">RUDE</th>
        </tr>
      </thead>
      <tbody>
        {estudiantes.map((e) => (
          <tr key={e.idInscripcion} className="border-b border-border/60">
            <td className="py-2 pr-4">{e.nombre}</td>
            <td className="py-2 font-mono text-xs">{e.rude}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}