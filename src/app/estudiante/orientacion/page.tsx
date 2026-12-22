import { OrientacionHubPanel } from "@/features/estudiante/components/orientacion/orientacion-hub-panel";
import { EstudiantePageShell } from "@/features/estudiante/components/estudiante-page-shell";

export default function EstudianteOrientacionPage() {
  return (
    <EstudiantePageShell
      titulo="Orientación vocacional"
      subtitulo="Tests RIASEC y HEXACO, resultados y carreras sugeridas."
    >
      <OrientacionHubPanel />
    </EstudiantePageShell>
  );
}