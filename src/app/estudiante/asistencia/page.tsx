import { EstudianteAsistenciaPanel } from "@/features/estudiante/components/estudiante-asistencia-panel";
import { EstudiantePageShell } from "@/features/estudiante/components/estudiante-page-shell";

export default function EstudianteAsistenciaPage() {
  return (
    <EstudiantePageShell
      titulo="Asistencia"
      subtitulo="Calendario y registro de tu asistencia en la gestión actual."
    >
      <EstudianteAsistenciaPanel />
    </EstudiantePageShell>
  );
}