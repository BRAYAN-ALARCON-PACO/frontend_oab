"use client";

import { ThemeControls } from "@/components/layout/theme-controls";

export function LoginMobileThemeControls() {
  return (
    <div className="pointer-events-none absolute top-4 right-4 z-20 sm:top-6 sm:right-6 lg:hidden">
      <div className="pointer-events-auto">
        <ThemeControls size="panel" />
      </div>
    </div>
  );
}