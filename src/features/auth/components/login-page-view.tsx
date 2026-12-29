import { AuthExperienceShell } from "@/features/auth/components/auth-experience-shell";
import { LoginFormPanel } from "@/features/auth/components/login-form-panel";
import { LoginSessionGate } from "@/features/auth/components/login-session-gate";

export function LoginPageView() {
  return (
    <LoginSessionGate>
      <AuthExperienceShell
        rightColumn={
          <LoginFormPanel className="min-h-0 max-lg:flex-none lg:h-full lg:min-h-0" />
        }
      />
    </LoginSessionGate>
  );
}