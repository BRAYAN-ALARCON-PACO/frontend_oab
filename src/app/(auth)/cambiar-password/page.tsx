import type { Metadata } from "next";

import { RoleGuard } from "@/components/RoleGuard";
import { ROLES } from "@/constants/roles";
import { CambiarPasswordForm } from "@/features/auth/components/cambiar-password-form";

export const metadata: Metadata = {
  title: "Cambiar contraseña",
};

const TODOS_LOS_ROLES = [
  ROLES.ADMINISTRADOR,
  ROLES.DOCENTE,
  ROLES.ESTUDIANTE,
  ROLES.TUTOR,
] as const;

export default function CambiarPasswordPage() {
  return (
    <RoleGuard allowedRoles={[...TODOS_LOS_ROLES]} allowCambioPswd>
      <CambiarPasswordForm />
    </RoleGuard>
  );
}