import type { ReactNode } from "react";

import { EstudiantePageHero } from "@/features/estudiante/components/ui/estudiante-page-hero";

export function EstudiantePageShell({
  titulo,
  subtitulo,
  chips,
  children,
}: {
  titulo: string;
  subtitulo?: string;
  chips?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="space-y-6">
      <EstudiantePageHero
        titulo={titulo}
        subtitulo={subtitulo}
        chips={chips}
      />
      <div className="glass-panel rounded-2xl p-4 sm:p-6">{children}</div>
    </div>
  );
}