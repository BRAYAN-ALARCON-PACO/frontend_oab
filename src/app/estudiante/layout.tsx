import type { Metadata } from "next";

import { RoleGuard } from "@/components/RoleGuard";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { EstudianteNavSecciones } from "@/features/estudiante/components/estudiante-nav-secciones";
import { ROLES } from "@/constants/roles";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function EstudianteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={[ROLES.ESTUDIANTE]}>
      <DashboardShell rol={ROLES.ESTUDIANTE}>
        <div className="mb-6">
          <EstudianteNavSecciones />
        </div>
        {children}
      </DashboardShell>
    </RoleGuard>
  );
}