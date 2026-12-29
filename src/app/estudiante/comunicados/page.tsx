export const instant = false;

import { EstudianteComunicadosPanel } from "@/features/estudiante/components/estudiante-comunicados-panel";
import { EstudiantePageShell } from "@/features/estudiante/components/estudiante-page-shell";

export default function EstudianteComunicadosPage() {
  return (
    <EstudiantePageShell
      titulo="Comunicados"
      subtitulo="Avisos y eventos publicados para tu curso."
    >
      <EstudianteComunicadosPanel />
    </EstudiantePageShell>
  );
}