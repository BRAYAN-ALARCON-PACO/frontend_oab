"use client";

import { TutorComunicadosPanel } from "@/features/tutor/components/tutor-comunicados-panel";
import { useTutorStore } from "@/stores/tutor.store";

export default function TutorComunicadosPage() {
  const estudiante = useTutorStore((s) => s.estudianteActivo);
  if (!estudiante) {
    return (
      <p className="text-muted-foreground text-sm">
        Cargando datos del estudiante…
      </p>
    );
  }
  return <TutorComunicadosPanel estudiante={estudiante} />;
}