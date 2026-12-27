"use client";

import { Menu } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { BarraUtilidades } from "@/components/layout/barra-utilidades";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  construirNavegacion,
  construirPie,
  etiquetaDesdeRuta,
  idsGruposAbiertosPorRuta,
  type ContextoNav,
} from "@/config/navegacion";
import { ROLES, type NombreRol } from "@/constants/roles";
import { AdminContextoBar } from "@/features/admin/components/admin-contexto-bar";
import { DocenteContextoBar } from "@/features/docente/components/docente-contexto-bar";
import { SelectorEstudiante } from "@/features/tutor/components/selector-estudiante";
import { limpiarUltimoEstudiante } from "@/features/tutor/actions";
import {
  escribirColapsado,
  escribirGruposCerrados,
  leerColapsado,
  leerGruposCerrados,
  snapshotColapsadoServidor,
  snapshotGruposCerradosServidor,
  suscribirSidebarPersist,
} from "@/lib/sidebar-persist";
import { useAuthStore } from "@/stores/auth.store";
import { useDocenteStore } from "@/stores/docente.store";
import { useTutorStore } from "@/stores/tutor.store";

function useSidebarColapsado(rol: NombreRol) {
  return useSyncExternalStore(
    suscribirSidebarPersist,
    () => leerColapsado(rol),
    snapshotColapsadoServidor,
  );
}

function useGruposCerrados(rol: NombreRol) {
  return useSyncExternalStore(
    suscribirSidebarPersist,
    () => leerGruposCerrados(rol),
    snapshotGruposCerradosServidor,
  );
}

export function PanelShell({
  rol,
  titulo,
  tituloPorDefecto = "Panel",
  children,
}: {
  rol: NombreRol;
  titulo?: string;
  tituloPorDefecto?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const usuario = useAuthStore((s) => s.usuario);
  const logout = useAuthStore((s) => s.logout);
  const estudianteActivo = useTutorStore((s) => s.estudianteActivo);
  const esAsesorAlgunCurso = useDocenteStore((s) => s.esAsesorAlgunCurso);

  const colapsado = useSidebarColapsado(rol);
  const gruposCerrados = useGruposCerrados(rol);
  const [navMovilAbierto, setNavMovilAbierto] = useState(false);

  const ctx: ContextoNav = useMemo(
    () => ({
      usuario,
      estudianteActivo,
      esAsesorVisible: rol === ROLES.DOCENTE ? esAsesorAlgunCurso : null,
    }),
    [usuario, estudianteActivo, esAsesorAlgunCurso, rol],
  );

  const grupos = useMemo(
    () => construirNavegacion(rol, ctx),
    [rol, ctx],
  );
  const pie = useMemo(() => construirPie(rol), [rol]);

  const tituloCabecera =
    titulo ??
    etiquetaDesdeRuta(pathname, rol, ctx) ??
    tituloPorDefecto;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const key = `oab-sidebar-groups-closed-${rol}`;
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      return;
    }
    if (raw !== null) return;

    const conItems = grupos
      .filter((g) => (g.items?.length ?? 0) > 0)
      .map((g) => g.id);
    const abrir = new Set(idsGruposAbiertosPorRuta(grupos, pathname));
    escribirGruposCerrados(
      rol,
      conItems.filter((id) => !abrir.has(id)),
    );
  }, [grupos, pathname, rol]);

  useEffect(() => {
    const abrir = idsGruposAbiertosPorRuta(grupos, pathname);
    if (!abrir.length) return;
    const abrirSet = new Set(abrir);
    const actual = leerGruposCerrados(rol);
    const siguiente = actual.filter((id) => !abrirSet.has(id));
    if (siguiente.length !== actual.length) {
      escribirGruposCerrados(rol, [...siguiente]);
    }
  }, [pathname, grupos, rol]);

  const onToggleColapsado = useCallback(() => {
    escribirColapsado(rol, !leerColapsado(rol));
  }, [rol]);

  const onGrupoOpenChange = useCallback(
    (grupoId: string, abierto: boolean) => {
      const actual = leerGruposCerrados(rol);
      const siguiente = abierto
        ? actual.filter((id) => id !== grupoId)
        : actual.includes(grupoId)
          ? [...actual]
          : [...actual, grupoId];
      escribirGruposCerrados(rol, siguiente);
    },
    [rol],
  );

  const onLogout = async () => {
    if (rol === ROLES.TUTOR) {
      useTutorStore.getState().clear();
      await limpiarUltimoEstudiante();
    }
    await logout();
    router.replace("/login");
  };

  const cerrarNavMovil = useCallback(() => setNavMovilAbierto(false), []);

  const barraContexto =
    rol === ROLES.TUTOR ? (
      <SelectorEstudiante />
    ) : rol === ROLES.DOCENTE ? (
      <DocenteContextoBar />
    ) : rol === ROLES.ADMINISTRADOR ? (
      <AdminContextoBar />
    ) : null;

  const anchoSidebar = colapsado
    ? "var(--sidebar-width-collapsed)"
    : "var(--sidebar-width-expanded)";

  return (
    <TooltipProvider>
      <div
        className="isolate min-h-screen overflow-x-hidden bg-background text-foreground lg:grid lg:h-dvh lg:max-h-dvh lg:min-h-0 lg:overflow-hidden"
        style={
          {
            "--sidebar-width": anchoSidebar,
            gridTemplateColumns: `minmax(0, var(--sidebar-width)) minmax(0, 1fr)`,
          } as React.CSSProperties
        }
      >
        <aside
          className="relative z-20 hidden h-full min-h-0 shrink-0 overflow-hidden transition-[width] duration-200 motion-reduce:transition-none lg:flex"
          style={{ width: "var(--sidebar-width)" }}
        >
          <AppSidebar
            grupos={grupos}
            pie={pie}
            pathname={pathname}
            modo="desktop"
            colapsado={colapsado}
            onToggleColapsado={onToggleColapsado}
            gruposCerrados={gruposCerrados}
            onGrupoOpenChange={onGrupoOpenChange}
            onLogout={() => void onLogout()}
            usuario={usuario}
          />
        </aside>

        <div className="flex min-h-0 min-w-0 flex-col lg:h-full lg:overflow-hidden lg:border-l lg:border-border/60">
          <header className="z-10 shrink-0 border-b border-border bg-card px-3 py-3 sm:px-5 lg:px-6">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="shrink-0 lg:hidden"
                  aria-label="Abrir menú"
                  onClick={() => setNavMovilAbierto(true)}
                >
                  <Menu className="size-5" />
                </Button>
                <h1 className="min-w-0 flex-1 truncate text-base font-semibold tracking-tight text-foreground sm:text-lg lg:text-xl">
                  {tituloCabecera}
                </h1>
                <div className="flex shrink-0 items-center gap-2 sm:hidden">
                  <BarraUtilidades />
                </div>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                {barraContexto ? (
                  <div className="min-w-0 flex-1">{barraContexto}</div>
                ) : (
                  <div className="hidden flex-1 sm:block" />
                )}
                <div className="hidden shrink-0 items-center sm:flex">
                  <BarraUtilidades />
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

        <Sheet open={navMovilAbierto} onOpenChange={setNavMovilAbierto}>
          <SheetContent
            side="left"
            className="flex w-[min(100vw-2rem,288px)] flex-col border-0 p-0 pt-[env(safe-area-inset-top)] [&>button]:hidden"
          >
            <AppSidebar
              grupos={grupos}
              pie={pie}
              pathname={pathname}
              modo="drawer"
              colapsado={false}
              gruposCerrados={gruposCerrados}
              onGrupoOpenChange={onGrupoOpenChange}
              onNavigate={cerrarNavMovil}
              onLogout={() => void onLogout()}
              usuario={usuario}
              showClose
              onClose={cerrarNavMovil}
            />
          </SheetContent>
        </Sheet>
      </div>
    </TooltipProvider>
  );
}