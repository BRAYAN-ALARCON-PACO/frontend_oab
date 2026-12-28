import type { Metadata } from "next";

import { LoginPageView } from "@/features/auth/components/login-page-view";

export const metadata: Metadata = {
  title: "Iniciar sesión",
};

export default function LoginPage() {
  return <LoginPageView />;
}