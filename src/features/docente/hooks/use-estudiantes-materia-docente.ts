"use client";

import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { mensajeDesdeApi } from "@/lib/api-error";
import { fetchEstudiantesMateriaDocente } from "@/services/docente.service";
import type { DocenteEstudiantesMateria } from "@/schemas/docente-panel.schema";
import { useCallback, useState } from "react";

export function useEstudiantesMateriaDocente(
  idMateria: number | null,
  gestion?: number,
  curso?: { idGrado: number; idParalelo: number } | null,
) {
  const [data, setData] = useState<DocenteEstudiantesMateria | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    if (idMateria == null) {
      setData(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const resp = await fetchEstudiantesMateriaDocente(idMateria, {
        gestion,
        idGrado: curso?.idGrado,
        idParalelo: curso?.idParalelo,
      });
      setData(resp);
    } catch (e) {
      setError(mensajeDesdeApi(e));
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [curso, gestion, idMateria]);

  useCargarDatos(cargar, [cargar]);

  return { estudiantes: data?.estudiantes ?? [], loading, error, recargar: cargar };
}