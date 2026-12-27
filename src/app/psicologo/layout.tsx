import type { Metadata } from "next";
import { Suspense } from "react";

import { RoleGuard } from "@/components/RoleGuard";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ROLES } from "@/constants/roles";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export const instant = false;

export default function PsicologoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
          Cargando panel…
        </div>
      }
    >
      <RoleGuard allowedRoles={[ROLES.PSICOLOGO]}>
        <DashboardShell rol={ROLES.PSICOLOGO}>{children}</DashboardShell>
      </RoleGuard>
    </Suspense>
  );
}