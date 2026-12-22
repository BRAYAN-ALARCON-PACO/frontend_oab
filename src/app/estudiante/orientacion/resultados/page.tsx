import { OrientacionResultadosPanel } from "@/features/estudiante/components/orientacion/orientacion-resultados-panel";
import { EstudiantePageShell } from "@/features/estudiante/components/estudiante-page-shell";

export default function EstudianteOrientacionResultadosPage() {
  return (
    <EstudiantePageShell
      titulo="Resultados"
      subtitulo="Perfil por dimensión y afinidad con áreas académicas."
    >
      <OrientacionResultadosPanel />
    </EstudiantePageShell>
  );
}