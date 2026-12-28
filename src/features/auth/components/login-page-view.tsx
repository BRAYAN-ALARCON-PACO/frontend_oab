import { LoginBrandPanel } from "@/features/auth/components/login-brand-panel";
import { LoginFormPanel } from "@/features/auth/components/login-form-panel";

export function LoginPageView() {
  return (
    <div className="login-page flex min-h-dvh w-full min-w-0 flex-col overflow-x-hidden lg:grid lg:grid-cols-[55fr_45fr] lg:grid-rows-1">
      <LoginBrandPanel className="min-h-[min(42vh,320px)] shrink-0 lg:min-h-dvh" />
      <LoginFormPanel className="min-h-0 lg:min-h-dvh" />
    </div>
  );
}