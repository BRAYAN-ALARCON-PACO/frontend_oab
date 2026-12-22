import { OrientacionInformePanel } from "@/features/estudiante/components/orientacion/orientacion-informe-panel";
import { EstudiantePageShell } from "@/features/estudiante/components/estudiante-page-shell";

export default function EstudianteOrientacionInformePage() {
  return (
    <EstudiantePageShell
      titulo="Informe vocacional"
      subtitulo="Disponible solo después de la aprobación institucional."
    >
      <OrientacionInformePanel />
    </EstudiantePageShell>
  );
}