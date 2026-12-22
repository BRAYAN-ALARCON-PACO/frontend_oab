import { EstudianteNotasPanel } from "@/features/estudiante/components/estudiante-notas-panel";
import { EstudiantePageShell } from "@/features/estudiante/components/estudiante-page-shell";

export default function EstudianteNotasPage() {
  return (
    <EstudiantePageShell
      titulo="Notas"
      subtitulo="Evaluaciones y actividades por materia y trimestre."
    >
      <EstudianteNotasPanel />
    </EstudiantePageShell>
  );
}