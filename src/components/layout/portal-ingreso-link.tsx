"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

import { site } from "@/config/site";
import { destinoTrasLogin } from "@/lib/auth-routing";
import { useAuthStore } from "@/stores/auth.store";

type PortalIngresoLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  className?: string;
};

export function PortalIngresoLink({
  children,
  className,
  ...rest
}: PortalIngresoLinkProps) {
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const usuario = useAuthStore((s) => s.usuario);

  const href =
    hasHydrated && usuario
      ? destinoTrasLogin(usuario, null)
      : site.loginHref;

  const label =
    hasHydrated && usuario ? "Ir a mi panel" : site.hero.primaryCta;

  return (
    <Link href={href} className={className} {...rest}>
      {children ?? label}
    </Link>
  );
}