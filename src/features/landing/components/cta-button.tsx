"use client";

import { PortalIngresoLink } from "@/components/layout/portal-ingreso-link";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { useAuthStore } from "@/stores/auth.store";

export function CtaPortalButton() {
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const usuario = useAuthStore((s) => s.usuario);
  const texto =
    hasHydrated && usuario ? "Ir a mi panel" : site.cta.button;

  return (
    <Button asChild size="lg" variant="celeste" className="mt-8">
      <PortalIngresoLink>{texto}</PortalIngresoLink>
    </Button>
  );
}