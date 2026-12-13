"use client";

import { useCallback } from "react";

import { PerfilesLista } from "@/features/usuario/perfiles-lista";
import { perfilService } from "@/services/usuario.service";

export default function DocenteEstudiantesPage() {
  const cargar = useCallback(
    () =>
      perfilService.listarEstudiantes() as Promise<Record<string, unknown>[]>,
    [],
  );

  return (
    <PerfilesLista
      titulo="Estudiantes"
      cargar={cargar}
      columnasExtra={[
        { key: "rude", header: "RUDE", render: (r) => String(r.rude ?? "") },
        { key: "paralelo", header: "Dirección", render: (r) => String(r.direccion ?? "") },
      ]}
    />
  );
}