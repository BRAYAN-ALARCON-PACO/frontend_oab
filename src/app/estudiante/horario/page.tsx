import { EstudianteHorarioPanel } from "@/features/estudiante/components/estudiante-horario-panel";
import { EstudiantePageShell } from "@/features/estudiante/components/estudiante-page-shell";

export default function EstudianteHorarioPage() {
  return (
    <EstudiantePageShell
      titulo="Horario semanal"
      subtitulo="Materias, días y horarios de tu gestión actual."
    >
      <EstudianteHorarioPanel />
    </EstudiantePageShell>
  );
}