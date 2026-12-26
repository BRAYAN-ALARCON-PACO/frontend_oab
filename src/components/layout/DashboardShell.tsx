"use client";

import {
  AlertTriangle,
  Bell,
  BookOpen,
  CalendarDays,
  ClipboardList,
  Compass,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageSquare,
  Shield,
  UserCircle,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { BrandLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/button";
import { ROLES, type NombreRol } from "@/constants/roles";
import { nombreCompleto } from "@/lib/usuario-display";
import { cn } from "@/lib/utils";
import { NotificacionesBell } from "@/features/notificacion/components/notificaciones-bell";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DocenteContextoBar } from "@/features/docente/components/docente-contexto-bar";
import { SECCIONES_DOCENTE } from "@/features/docente/lib/secciones";
import { SelectorEstudiante } from "@/features/tutor/components/selector-estudiante";
import { limpiarUltimoEstudiante } from "@/features/tutor/actions";
import { useAuthStore } from "@/stores/auth.store";
import { useTutorStore } from "@/stores/tutor.store";

type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }> };

const NAV_POR_ROL: Record<NombreRol, NavItem[]> = {
  [ROLES.ADMINISTRADOR]: [
    { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/usuarios", label: "Usuarios", icon: Users },
    { href: "/admin/roles", label: "Roles", icon: Shield },
    { href: "/admin/supervision", label: "Supervisión", icon: BookOpen },
    { href: "/admin/consejo", label: "Consejo", icon: ClipboardList },
    { href: "/admin/perfil", label: "Mi perfil", icon: UserCircle },
  ],
  [ROLES.DOCENTE]: SECCIONES_DOCENTE.map((s) => ({
    href: s.href,
    label: s.label,
    icon: s.icon,
  })).concat([
    { href: "/docente/notificaciones", label: "Notificaciones", icon: Bell },
    { href: "/docente/perfil", label: "Mi perfil", icon: UserCircle },
  ]),
  [ROLES.ESTUDIANTE]: [
    { href: "/estudiante/dashboard", label: "Inicio", icon: LayoutDashboard },
    { href: "/estudiante/notas", label: "Notas", icon: ClipboardList },
    { href: "/estudiante/asistencia", label: "Asistencia", icon: CalendarDays },
    { href: "/estudiante/observaciones", label: "Observaciones", icon: MessageSquare },
    { href: "/estudiante/alertas", label: "Alertas", icon: AlertTriangle },
    { href: "/estudiante/comunicados", label: "Comunicados", icon: Megaphone },
    { href: "/estudiante/horario", label: "Horario", icon: CalendarDays },
    { href: "/estudiante/citaciones", label: "Citaciones", icon: Bell },
    { href: "/estudiante/notificaciones", label: "Notificaciones", icon: Bell },
    { href: "/estudiante/orientacion", label: "Orientación", icon: Compass },
    { href: "/estudiante/perfil", label: "Mi perfil", icon: UserCircle },
  ],
  [ROLES.TUTOR]: [
    { href: "/tutor", label: "Inicio", icon: LayoutDashboard },
    { href: "/tutor/estudiantes", label: "Estudiantes a cargo", icon: GraduationCap },
    { href: "/tutor/notificaciones", label: "Notificaciones", icon: Bell },
    { href: "/tutor/perfil", label: "Mi perfil", icon: UserCircle },
  ],
  [ROLES.PSICOLOGO]: [
    { href: "/psicologo/orientacion", label: "Orientación vocacional", icon: Compass },
    { href: "/psicologo/citaciones", label: "Citaciones", icon: CalendarDays },
    { href: "/psicologo/notificaciones", label: "Notificaciones", icon: Bell },
    { href: "/psicologo/perfil", label: "Mi perfil", icon: UserCircle },
  ],
};

export function DashboardShell({
  rol,
  titulo,
  children,
}: {
  rol: NombreRol;
  titulo?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const usuario = useAuthStore((s) => s.usuario);
  const logout = useAuthStore((s) => s.logout);
  const items = NAV_POR_ROL[rol];

  const onLogout = async () => {
    if (rol === ROLES.TUTOR) {
      useTutorStore.getState().clear();
      await limpiarUltimoEstudiante();
    }
    await logout();
    router.replace("/login");
  };

  return (
    <TooltipProvider>
    <div className="min-h-screen bg-fondo lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="flex flex-col border-r border-border/70 bg-card lg:sticky lg:top-0 lg:h-screen">
        <div className="flex items-center gap-2 border-b border-border/60 px-5 py-4">
          <BrandLogo className="h-9 w-auto" />
        </div>
        <nav className="space-y-1 px-3 py-4">
          {items.map((item) => {
            const active =
              item.href === "/tutor"
                ? pathname === "/tutor"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-marino-900 text-white dark:bg-celeste-400 dark:text-marino-950"
                    : "text-foreground/80 hover:bg-muted",
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto border-t border-border/60 px-4 py-4">
          <p className="truncate text-sm font-medium">
            {usuario ? nombreCompleto(usuario) : ""}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            @{usuario?.username}
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-3 w-full"
            onClick={() => void onLogout()}
          >
            <LogOut className="size-4" />
            Cerrar sesión
          </Button>
        </div>
      </aside>

      <PanelMain titulo={titulo} rol={rol}>
        {children}
      </PanelMain>
    </div>
    </TooltipProvider>
  );
}

function PanelMain({
  children,
  titulo,
  rol,
}: {
  children: ReactNode;
  titulo?: string;
  rol: NombreRol;
}) {
  return (
    <div className="min-w-0">
      <header className="border-b border-border/70 bg-card/80 px-4 py-4 backdrop-blur sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            {titulo ?? "Panel"}
          </h1>
          <div className="flex items-center gap-4">
            {rol === ROLES.TUTOR ? <SelectorEstudiante /> : null}
            {rol === ROLES.DOCENTE ? <DocenteContextoBar /> : null}
            <NotificacionesBell />
          </div>
        </div>
      </header>
      <main className="px-4 py-6 sm:px-8">{children}</main>
    </div>
  );
}