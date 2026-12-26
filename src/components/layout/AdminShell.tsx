"use client";

import { LogOut, Menu, UserCircle } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";

import { BrandLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { AdminContextoBar } from "@/features/admin/components/admin-contexto-bar";
import { puedeVer } from "@/features/admin/lib/cargos";
import { SECCIONES_ADMIN } from "@/features/admin/lib/secciones";
import { nombreCompleto } from "@/lib/usuario-display";
import { cn } from "@/lib/utils";
import { NotificacionesBell } from "@/features/notificacion/components/notificaciones-bell";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuthStore } from "@/stores/auth.store";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export function AdminShell({
  children,
  titulo,
}: {
  children: ReactNode;
  titulo?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const usuario = useAuthStore((s) => s.usuario);
  const logout = useAuthStore((s) => s.logout);
  const [navAbierto, setNavAbierto] = useState(false);

  const items = useMemo(
    () =>
      [
        ...SECCIONES_ADMIN.filter((s) => puedeVer(s.cargos, usuario)),
        { href: "/admin/perfil", label: "Mi perfil", icon: UserCircle },
      ] as const satisfies readonly NavItem[],
    [usuario],
  );

  const onLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <TooltipProvider>
    <div className="admin-panel isolate min-h-screen overflow-x-hidden bg-background text-foreground lg:grid lg:h-dvh lg:max-h-dvh lg:min-h-0 lg:overflow-hidden lg:grid-cols-[minmax(0,248px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,268px)_minmax(0,1fr)]">
      <aside className="relative z-20 hidden h-full min-h-0 flex-col overflow-hidden border-r border-white/15 bg-gradient-to-b from-[#0A1B3D] to-[#060F24] text-white shadow-[4px_0_28px_-6px_rgba(6,15,36,0.45)] lg:flex">
        <AdminSidebarNav
          items={items}
          pathname={pathname}
          usuario={usuario}
          onLogout={() => void onLogout()}
        />
      </aside>

      <div className="flex min-h-0 min-w-0 flex-col lg:h-full lg:overflow-hidden lg:border-l lg:border-border/60 lg:bg-background">
        <header className="z-10 shrink-0 border-b border-border bg-card px-3 py-3 sm:px-5 lg:px-6">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="shrink-0 lg:hidden"
                aria-label="Abrir menú"
                onClick={() => setNavAbierto(true)}
              >
                <Menu className="size-5" />
              </Button>
              <h1 className="min-w-0 flex-1 truncate text-base font-semibold tracking-tight text-foreground sm:text-lg lg:text-xl">
                {titulo ?? "Administración"}
              </h1>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <AdminContextoBar />
              <div className="flex shrink-0 items-center self-start">
                <NotificacionesBell />
              </div>
            </div>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-5 sm:py-6 lg:px-6">
            {children}
          </div>
        </main>
      </div>

      <Sheet open={navAbierto} onOpenChange={setNavAbierto}>
        <SheetContent
          side="left"
          className="flex w-[min(100vw-2rem,288px)] flex-col border-white/10 bg-gradient-to-b from-[#0A1B3D] to-[#060F24] p-0 text-white [&>button]:text-white"
        >
          <SheetHeader className="border-b border-white/10 px-4 py-3 text-left">
            <SheetTitle className="text-white">
              <BrandLogo className="h-8 w-auto brightness-0 invert" />
            </SheetTitle>
          </SheetHeader>
          <div className="flex min-h-0 flex-1 flex-col">
          <AdminSidebarNav
            items={items}
            pathname={pathname}
            usuario={usuario}
            onLogout={() => void onLogout()}
            onNavigate={() => setNavAbierto(false)}
            compact
          />
          </div>
        </SheetContent>
      </Sheet>
    </div>
    </TooltipProvider>
  );
}

function AdminSidebarNav({
  items,
  pathname,
  usuario,
  onLogout,
  onNavigate,
  compact,
}: {
  items: readonly NavItem[];
  pathname: string;
  usuario: ReturnType<typeof useAuthStore.getState>["usuario"];
  onLogout: () => void;
  onNavigate?: () => void;
  compact?: boolean;
}) {
  return (
    <div className={cn("flex h-full min-h-0 flex-col", compact && "flex-1")}>
      {!compact ? (
        <div className="flex shrink-0 items-center gap-2 border-b border-white/10 px-4 py-4">
          <BrandLogo className="h-9 w-auto brightness-0 invert" />
        </div>
      ) : null}
      <nav
        className={cn(
          "min-h-0 flex-1 space-y-0.5 overflow-y-auto overscroll-contain px-2 py-3",
          compact && "max-h-[calc(100dvh-8rem)]",
        )}
      >
        {items.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "border border-celeste-400/40 bg-white/10 text-white shadow-[0_0_20px_-6px_rgba(56,189,248,0.55)]"
                  : "text-white/80 hover:bg-white/5 hover:text-white",
              )}
            >
              <Icon className="size-4 shrink-0 text-celeste-300" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto shrink-0 border-t border-white/10 bg-[#060F24]/80 px-3 py-3 backdrop-blur-sm">
        <p className="truncate text-sm font-medium">
          {usuario ? nombreCompleto(usuario) : ""}
        </p>
        <p className="truncate text-xs text-white/60">@{usuario?.username}</p>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="mt-2 w-full border-white/20 bg-white/10 text-white hover:bg-white/20"
          onClick={onLogout}
        >
          <LogOut className="size-4" />
          Cerrar sesión
        </Button>
      </div>
    </div>
  );
}