"use client";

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
import { BarraSuperior } from "@/components/layout/barra-superior";
import { MigasProvider } from "@/components/layout/migas-context";
import { PanelRolTopbar } from "@/components/layout/panel-rol-topbar";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  construirNavegacion,
  construirPie,
  etiquetaDesdeRuta,
  idsGruposAbiertosPorRuta,
  type ContextoNav,
} from "@/config/navegacion";
import { ROLES, type NombreRol } from "@/constants/roles";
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

  const etiquetaSr =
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

  const anchoSidebar = colapsado
    ? "var(--sidebar-width-collapsed)"
    : "var(--sidebar-width-expanded)";

  return (
    <MigasProvider>
    <TooltipProvider>
      <div
        data-panel-shell
        className="isolate min-h-dvh overflow-x-hidden bg-background text-foreground lg:fixed lg:inset-0 lg:grid lg:min-h-0 lg:overflow-hidden"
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
          <BarraSuperior
            rol={rol}
            ctx={ctx}
            etiquetaSr={etiquetaSr}
            slotRol={<PanelRolTopbar rol={rol} />}
            onAbrirMenu={() => setNavMovilAbierto(true)}
          />

          <main className="min-h-0 flex-1 min-w-0 lg:overflow-y-auto lg:overscroll-contain">
            <div className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-5 sm:py-6 lg:px-6">
              {children}
            </div>
          </main>
        </div>

        <Sheet open={navMovilAbierto} onOpenChange={setNavMovilAbierto}>
          <SheetContent
            side="left"
            className="flex w-[min(100vw-2rem,288px)] flex-col gap-0 border-0 p-0 pt-[env(safe-area-inset-top)] [&>button]:hidden"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>Menú de navegación</SheetTitle>
              <SheetDescription>
                Secciones y opciones del panel
              </SheetDescription>
            </SheetHeader>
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
    </MigasProvider>
  );
}