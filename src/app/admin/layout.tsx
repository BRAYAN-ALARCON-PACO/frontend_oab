import type { Metadata } from "next";

import { RoleGuard } from "@/components/RoleGuard";
import { AdminShell } from "@/components/layout/AdminShell";
import { ROLES } from "@/constants/roles";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export const instant = false;

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={[ROLES.ADMINISTRADOR]}>
      <AdminShell>{children}</AdminShell>
    </RoleGuard>
  );
}