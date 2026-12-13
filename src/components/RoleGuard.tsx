"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { ROLES, normalizarNombreRol, type NombreRol } from "@/constants/roles";
import {
  RUTAS_AUTH,
  dashboardPathForUsuario,
} from "@/lib/auth-routing";
import { useAuthStore } from "@/stores/auth.store";

type RoleGuardProps = {
  allowedRoles: NombreRol[];
  children: ReactNode;
  /** Permite acceso con cambio de contraseña pendiente (p. ej. /cambiar-password). */
  allowCambioPswd?: boolean;
};

export function RoleGuard({
  allowedRoles,
  children,
  allowCambioPswd = false,
}: RoleGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const usuario = useAuthStore((s) => s.usuario);

  useEffect(() => {
    if (!hasHydrated) return;

    if (!usuario) {
      router.replace(RUTAS_AUTH.login);
      return;
    }

    if (usuario.cambioPswd && !allowCambioPswd) {
      if (!pathname.startsWith(RUTAS_AUTH.cambiarPassword)) {
        router.replace(RUTAS_AUTH.cambiarPassword);
      }
      return;
    }

    if (usuario.rol?.activo === false) {
      return;
    }

    const rolUsuario = normalizarNombreRol(usuario.rol?.nombre ?? null);
    if (!rolUsuario || !allowedRoles.includes(rolUsuario)) {
      return;
    }
  }, [
    allowCambioPswd,
    allowedRoles,
    hasHydrated,
    pathname,
    router,
    usuario,
  ]);

  if (!hasHydrated) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
        Cargando sesión…
      </div>
    );
  }

  if (!usuario) {
    return null;
  }

  if (usuario.cambioPswd && !allowCambioPswd) {
    return null;
  }

  if (usuario.rol?.activo === false) {
    return (
      <AccessDenied
        titulo="Rol inactivo"
        detalle="Su rol fue desactivado. Contacte al administrador del sistema."
        href={RUTAS_AUTH.login}
        linkLabel="Ir al inicio de sesión"
      />
    );
  }

  const rolUsuario = normalizarNombreRol(usuario.rol?.nombre ?? null);
  if (!rolUsuario || !allowedRoles.includes(rolUsuario)) {
    const destino = dashboardPathForUsuario(usuario);
    return (
      <AccessDenied
        titulo="Acceso denegado"
        detalle="No tiene permiso para ver esta sección."
        href={destino}
        linkLabel="Volver a mi panel"
      />
    );
  }

  return <>{children}</>;
}

function AccessDenied({
  titulo,
  detalle,
  href,
  linkLabel,
}: {
  titulo: string;
  detalle: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold">{titulo}</h1>
      <p className="text-sm text-muted-foreground">{detalle}</p>
      <Button asChild>
        <Link href={href}>{linkLabel}</Link>
      </Button>
    </div>
  );
}

export { ROLES };