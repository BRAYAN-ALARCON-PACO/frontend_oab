"use client";

import { AppToaster } from "@/components/auth/AppToaster";
import { AuthHydration } from "@/components/auth/AuthHydration";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AuthHydration />
      <AppToaster />
      {children}
    </>
  );
}