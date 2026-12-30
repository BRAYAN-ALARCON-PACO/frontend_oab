import type { ReactNode } from "react";

import { LoginBrandPanel } from "@/features/auth/components/login-brand-panel";
import { LoginMobileThemeControls } from "@/features/auth/components/login-mobile-theme-controls";
import { cn } from "@/lib/utils";

type AuthExperienceShellProps = {
  rightColumn: ReactNode;
  pageClassName?: string;
};

export function AuthExperienceShell({
  rightColumn,
  pageClassName,
}: AuthExperienceShellProps) {
  return (
    <div
      className={cn(
        "login-page relative flex min-h-dvh w-full min-w-0 flex-col overflow-x-hidden lg:grid lg:h-dvh lg:max-h-dvh lg:min-h-0 lg:grid-cols-[55fr_45fr] lg:grid-rows-1 lg:items-stretch lg:overflow-hidden",
        pageClassName,
      )}
    >
      <LoginMobileThemeControls />
      <LoginBrandPanel className="shrink-0 max-lg:min-h-0 lg:h-full lg:min-h-0" />
      <div className="flex min-h-0 min-w-0 flex-col max-lg:contents lg:h-full lg:overflow-hidden">
        {rightColumn}
      </div>
    </div>
  );
}