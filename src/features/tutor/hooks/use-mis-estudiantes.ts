"use client";

import { useCallback, useEffect, useState } from "react";

import { mensajeDesdeApi } from "@/lib/api-error";
import { tutorService } from "@/services/tutor.service";
import { useAuthStore } from "@/stores/auth.store";
import { useTutorStore } from "@/stores/tutor.store";

export function useMisEstudiantes() {
  const idUsuario = useAuthStore((s) => s.usuario?.idUsuario ?? null);
  const idUsuarioTutor = useTutorStore((s) => s.idUsuarioTutor);
  const estudiantes = useTutorStore((s) => s.estudiantes);
  const setEstudiantes = useTutorStore((s) => s.setEstudiantes);
  const clear = useTutorStore((s) => s.clear);
  const [loading, setLoading] = useState(
    idUsuario != null && (idUsuarioTutor !== idUsuario || estudiantes.length === 0),
  );
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(async () => {
    if (idUsuario == null) {
      clear();
      return null;
    }
    setLoading(true);
    setError(null);
    try {
      const lista = await tutorService.misEstudiantes();
      setEstudiantes(idUsuario, lista);
      return lista;
    } catch (err) {
      setError(mensajeDesdeApi(err));
      return null;
    } finally {
      setLoading(false);
    }
  }, [clear, idUsuario, setEstudiantes]);

  useEffect(() => {
    if (idUsuario == null) {
      clear();
      return;
    }
    if (idUsuarioTutor === idUsuario && estudiantes.length > 0) {
      return;
    }
    if (idUsuarioTutor !== null && idUsuarioTutor !== idUsuario) {
      clear();
    }
    const timer = window.setTimeout(() => {
      void recargar();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [
    clear,
    estudiantes.length,
    idUsuario,
    idUsuarioTutor,
    recargar,
  ]);

  return { estudiantes, loading, error, recargar };
}