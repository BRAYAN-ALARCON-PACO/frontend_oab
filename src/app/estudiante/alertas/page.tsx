export const instant = false;

import { EstudianteAlertasPanel } from "@/features/estudiante/components/estudiante-alertas-panel";
import { EstudiantePageShell } from "@/features/estudiante/components/estudiante-page-shell";

export default function EstudianteAlertasPage() {
  return (
    <EstudiantePageShell
      titulo="Alertas de rendimiento"
      subtitulo="Seguimiento académico cuando tu promedio requiere atención."
    >
      <EstudianteAlertasPanel />
    </EstudiantePageShell>
  );
}