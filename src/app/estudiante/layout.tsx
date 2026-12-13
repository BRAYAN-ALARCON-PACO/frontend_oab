import { RoleGuard } from "@/components/RoleGuard";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ROLES } from "@/constants/roles";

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