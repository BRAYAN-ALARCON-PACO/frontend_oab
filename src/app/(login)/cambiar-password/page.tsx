import type { Metadata } from "next";

import { RoleGuard } from "@/components/RoleGuard";
import { ROLES_SISTEMA } from "@/constants/roles";
import { CambiarPasswordPageView } from "@/features/auth/components/cambiar-password-page-view";

export const metadata: Metadata = {
  title: "Cambiar contraseña",
};

export default function CambiarPasswordPage() {
  return (
    <RoleGuard allowedRoles={[...ROLES_SISTEMA]} allowCambioPswd>
      <CambiarPasswordPageView />
    </RoleGuard>
  );
}