import { LoginBrandPanel } from "@/features/auth/components/login-brand-panel";
import { LoginFormPanel } from "@/features/auth/components/login-form-panel";

export function LoginPageView() {
  return (
    <div className="login-page flex min-h-dvh w-full min-w-0 flex-col overflow-x-hidden lg:grid lg:h-dvh lg:max-h-dvh lg:min-h-0 lg:grid-cols-[55fr_45fr] lg:grid-rows-1">
      <LoginBrandPanel className="min-h-[min(42vh,320px)] shrink-0 lg:h-full lg:min-h-0" />
      <LoginFormPanel className="min-h-0 lg:h-full lg:min-h-0" />
    </div>
  );
}