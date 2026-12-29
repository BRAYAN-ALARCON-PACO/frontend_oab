import { Suspense } from "react";

import { AdminReportesPageClient } from "@/app/admin/reportes/reportes-page-client";

export const instant = false;

export default function AdminReportesPage() {
  return (
    <Suspense
      fallback={<p className="text-sm text-muted-foreground">Cargando reportes…</p>}
    >
      <AdminReportesPageClient />
    </Suspense>
  );
}