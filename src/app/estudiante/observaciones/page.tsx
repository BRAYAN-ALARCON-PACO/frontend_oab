import { EstudianteObservacionesPanel } from "@/features/estudiante/components/estudiante-observaciones-panel";
import { EstudiantePageShell } from "@/features/estudiante/components/estudiante-page-shell";

export default function EstudianteObservacionesPage() {
  return (
    <EstudiantePageShell
      titulo="Observaciones"
      subtitulo="Felicitaciones y observaciones registradas por tus docentes."
    >
      <EstudianteObservacionesPanel />
    </EstudiantePageShell>
  );
}