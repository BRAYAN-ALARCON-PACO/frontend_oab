import { AuthExperienceShell } from "@/features/auth/components/auth-experience-shell";
import { CambiarPasswordFormPanel } from "@/features/auth/components/cambiar-password-form-panel";

export function CambiarPasswordPageView() {
  return (
    <AuthExperienceShell
      rightColumn={<CambiarPasswordFormPanel />}
    />
  );
}