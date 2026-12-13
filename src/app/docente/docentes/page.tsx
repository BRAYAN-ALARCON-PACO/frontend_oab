"use client";

import { useCallback } from "react";

import { PerfilesLista } from "@/features/usuario/perfiles-lista";
import { perfilService } from "@/services/usuario.service";

export default function DocenteColegasPage() {
  const cargar = useCallback(
    () => perfilService.listarDocentes() as Promise<Record<string, unknown>[]>,
    [],
  );

  return (
    <PerfilesLista
      titulo="Docentes"
      cargar={cargar}
      columnasExtra={[
        { key: "titulo", header: "Título", render: (r) => String(r.titulo ?? "") },
        {
          key: "esp",
          header: "Especialidad",
          render: (r) => String(r.especialidad ?? ""),
        },
      ]}
    />
  );
}