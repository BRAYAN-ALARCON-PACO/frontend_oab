import { OrientacionCarrerasPanel } from "@/features/estudiante/components/orientacion/orientacion-carreras-panel";
import { EstudiantePageShell } from "@/features/estudiante/components/estudiante-page-shell";

export default function EstudianteOrientacionCarrerasPage() {
  return (
    <EstudiantePageShell
      titulo="Carreras sugeridas"
      subtitulo="Ranking calculado a partir de tu perfil vocacional."
    >
      <OrientacionCarrerasPanel />
    </EstudiantePageShell>
  );
}