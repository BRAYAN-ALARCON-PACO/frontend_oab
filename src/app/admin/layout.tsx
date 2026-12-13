import { RoleGuard } from "@/components/RoleGuard";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ROLES } from "@/constants/roles";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={[ROLES.ADMINISTRADOR]}>
      <DashboardShell rol={ROLES.ADMINISTRADOR}>{children}</DashboardShell>
    </RoleGuard>
  );
}