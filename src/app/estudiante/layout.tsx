import type { Metadata } from "next";

import { RoleGuard } from "@/components/RoleGuard";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ROLES } from "@/constants/roles";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export const instant = false;

export default function EstudianteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={[ROLES.ESTUDIANTE]}>
      <DashboardShell rol={ROLES.ESTUDIANTE}>{children}</DashboardShell>
    </RoleGuard>
  );
}