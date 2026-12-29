export const instant = false;

import { EstudianteCitacionesPanel } from "@/features/estudiante/components/estudiante-citaciones-panel";
import { EstudiantePageShell } from "@/features/estudiante/components/estudiante-page-shell";

export default function EstudianteCitacionesPage() {
  return (
    <EstudiantePageShell
      titulo="Citaciones"
      subtitulo="Citas programadas con docentes y tutoría."
    >
      <EstudianteCitacionesPanel />
    </EstudiantePageShell>
  );
}