"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";

import { GuardarUltimoEstudiante } from "@/features/tutor/components/guardar-ultimo-estudiante";
import { ViendoEstudianteBanner } from "@/features/tutor/components/viendo-estudiante-banner";
import type { EstudianteSupervisado } from "@/schemas/tutor.schema";
import { useTutorStore } from "@/stores/tutor.store";

export function TutorEstudianteScope({
  estudiante,
  children,
}: {
  estudiante: EstudianteSupervisado;
  children: ReactNode;
}) {
  const setEstudianteActivo = useTutorStore((s) => s.setEstudianteActivo);

  useEffect(() => {
    setEstudianteActivo(estudiante);
    return () => setEstudianteActivo(null);
  }, [estudiante, setEstudianteActivo]);

  return (
    <>
      <GuardarUltimoEstudiante idEstudiante={estudiante.idEstudiante} />
      <ViendoEstudianteBanner estudiante={estudiante} />
      {children}
    </>
  );
}