import { RoleGuard } from "@/components/RoleGuard";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ROLES } from "@/constants/roles";

export default function TutorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={[ROLES.TUTOR]}>
      <DashboardShell rol={ROLES.TUTOR}>{children}</DashboardShell>
    </RoleGuard>
  );
}