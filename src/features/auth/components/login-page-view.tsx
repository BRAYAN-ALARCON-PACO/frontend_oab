import { LoginBrandPanel } from "@/features/auth/components/login-brand-panel";
import { LoginFormPanel } from "@/features/auth/components/login-form-panel";
import { LoginMobileThemeControls } from "@/features/auth/components/login-mobile-theme-controls";

export function LoginPageView() {
  return (
    <div className="login-page relative flex min-h-dvh w-full min-w-0 flex-col overflow-x-hidden lg:grid lg:h-dvh lg:max-h-dvh lg:min-h-0 lg:grid-cols-[55fr_45fr] lg:grid-rows-1 lg:items-stretch lg:overflow-hidden">
      <LoginMobileThemeControls />
      <LoginBrandPanel className="shrink-0 max-lg:min-h-0 lg:h-full lg:min-h-0" />
      <LoginFormPanel className="min-h-0 max-lg:flex-none lg:h-full lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain" />
    </div>
  );
}