export const instant = false;

import { Suspense } from "react";

import { DocenteCursosHub } from "@/features/docente/components/docente-cursos-hub";

export default function DocenteCursosPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando…</p>}>
      <DocenteCursosHub />
    </Suspense>
  );
}