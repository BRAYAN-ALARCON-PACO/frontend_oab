import { OrientacionTestPanel } from "@/features/estudiante/components/orientacion/orientacion-test-panel";
import { EstudiantePageShell } from "@/features/estudiante/components/estudiante-page-shell";

export default function EstudianteOrientacionTestPage() {
  return (
    <EstudiantePageShell
      titulo="Tests vocacionales"
      subtitulo="Responde cada dimensión en escala Likert de 1 a 5."
    >
      <OrientacionTestPanel />
    </EstudiantePageShell>
  );
}