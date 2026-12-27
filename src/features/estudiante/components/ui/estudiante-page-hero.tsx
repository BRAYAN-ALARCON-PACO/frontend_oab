import type { ReactNode } from "react";

import { PageHeader } from "@/components/shared/page-header";

export function EstudiantePageHero({
  titulo,
  subtitulo,
  chips,
  className,
}: {
  titulo: string;
  subtitulo?: string;
  chips?: ReactNode;
  className?: string;
}) {
  return (
    <PageHeader
      titulo={titulo}
      subtitulo={subtitulo}
      destacado
      filtros={chips}
      className={className}
    />
  );
}