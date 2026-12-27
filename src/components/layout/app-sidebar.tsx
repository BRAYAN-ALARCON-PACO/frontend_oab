"use client";

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
} from "lucide-react";
import Link from "next/link";
import { memo, useCallback } from "react";

import { BrandLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { GrupoNav, ItemNav, PieNav } from "@/config/navegacion";
import { esRutaActiva } from "@/config/navegacion";
import { nombreCompleto } from "@/lib/usuario-display";
import { cn } from "@/lib/utils";
import { useNotificacionStore } from "@/stores/notificacion.store";
import type { UsuarioPublico } from "@/types/auth";

type ModoSidebar = "desktop" | "drawer";

type Props = {
  grupos: GrupoNav[];
  pie: PieNav;
  pathname: string;
  modo: ModoSidebar;
  colapsado: boolean;
  onToggleColapsado?: () => void;
  gruposCerrados: readonly string[];
  onGrupoOpenChange: (grupoId: string, abierto: boolean) => void;
  onNavigate?: () => void;
  onLogout: () => void;
  usuario: UsuarioPublico | null;
  showClose?: boolean;
  onClose?: () => void;
};

function enlaceClass(colapsado: boolean) {
  return cn(
    "sidebar-nav-link flex items-center rounded-xl text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-celeste-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
    colapsado ? "justify-center px-2 py-2.5" : "gap-2 px-3 py-2",
  );
}

const NavEnlace = memo(function NavEnlace({
  item,
  active,
  colapsado,
  onNavigate,
  showLabel = true,
}: {
  item: ItemNav;
  active: boolean;
  colapsado: boolean;
  onNavigate?: () => void;
  showLabel?: boolean;
}) {
  const Icon = item.icon;
  const link = (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      data-active={active ? "true" : "false"}
      className={enlaceClass(colapsado)}
      title={colapsado ? undefined : item.label}
    >
      <Icon className="sidebar-nav-icon size-4 shrink-0" aria-hidden />
      {!colapsado && showLabel ? (
        <span className="truncate">{item.label}</span>
      ) : (
        <span className="sr-only">{item.label}</span>
      )}
    </Link>
  );

  if (!colapsado) return link;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right" className="border-border bg-card text-foreground">
        {item.label}
      </TooltipContent>
    </Tooltip>
  );
});

const PieNotificaciones = memo(function PieNotificaciones({
  item,
  active,
  colapsado,
  onNavigate,
}: {
  item: ItemNav;
  active: boolean;
  colapsado: boolean;
  onNavigate?: () => void;
}) {
  const noLeidas = useNotificacionStore((s) => s.noLeidas);
  const Icon = item.icon;

  const link = (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      data-active={active ? "true" : "false"}
      className={cn(enlaceClass(colapsado), "relative")}
    >
      <Icon className="sidebar-nav-icon size-4 shrink-0" aria-hidden />
      {!colapsado ? <span className="truncate">{item.label}</span> : null}
      {!colapsado && noLeidas > 0 ? (
        <span className="ml-auto rounded-full bg-gradient-to-br from-celeste-400 to-sky-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
          {noLeidas > 9 ? "9+" : noLeidas}
        </span>
      ) : null}
      {colapsado && noLeidas > 0 ? (
        <span className="absolute -right-0.5 -top-0.5 flex h-2 min-w-2 items-center justify-center rounded-full bg-celeste-400 ring-2 ring-[var(--sidebar-bg-to)]">
          <span className="sr-only">{noLeidas} sin leer</span>
        </span>
      ) : null}
    </Link>
  );

  if (!colapsado) return link;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">
        {item.label}
        {noLeidas > 0 ? ` (${noLeidas > 9 ? "9+" : noLeidas})` : ""}
      </TooltipContent>
    </Tooltip>
  );
});

export function AppSidebar({
  grupos,
  pie,
  pathname,
  modo,
  colapsado,
  onToggleColapsado,
  gruposCerrados,
  onGrupoOpenChange,
  onNavigate,
  onLogout,
  usuario,
  showClose,
  onClose,
}: Props) {
  const colapsadoEfectivo = modo === "drawer" ? false : colapsado;

  const onNavKeyDown = useCallback((e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const nav = e.currentTarget;
    const links = [
      ...nav.querySelectorAll<HTMLAnchorElement>("a[href]"),
      ...nav.querySelectorAll<HTMLButtonElement>("button[type='button']"),
    ].filter((el) => !el.closest("[hidden]"));
    const idx = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (idx < 0) return;
    e.preventDefault();
    const next =
      e.key === "ArrowDown"
        ? links[Math.min(idx + 1, links.length - 1)]
        : links[Math.max(idx - 1, 0)];
    next?.focus();
  }, []);

  const renderGrupo = (grupo: GrupoNav) => {
    if (grupo.href && !grupo.items?.length) {
      const active = esRutaActiva(grupo.href, pathname);
      const Icon = grupo.icon ?? grupo.items?.[0]?.icon;
      if (!Icon) return null;
      return (
        <NavEnlace
          key={grupo.id}
          item={{ href: grupo.href, label: grupo.label, icon: Icon }}
          active={active}
          colapsado={colapsadoEfectivo}
          onNavigate={onNavigate}
        />
      );
    }

    const items = grupo.items ?? [];
    if (!items.length) return null;

    const controlledOpen = !gruposCerrados.includes(grupo.id);

    if (colapsadoEfectivo) {
      const HeaderIcon = grupo.icon ?? items[0].icon;
      return (
        <div key={grupo.id} className="space-y-0.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <span
                className="flex justify-center py-1"
                role="presentation"
              >
                <HeaderIcon className="sidebar-nav-icon size-4 opacity-80" />
              </span>
            </TooltipTrigger>
            <TooltipContent side="right">{grupo.label}</TooltipContent>
          </Tooltip>
          <div className="mx-2 border-l border-[var(--sidebar-border)] pl-1 space-y-0.5">
            {items.map((it) => (
              <NavEnlace
                key={it.href}
                item={it}
                active={esRutaActiva(it.href, pathname)}
                colapsado
                onNavigate={onNavigate}
                showLabel={false}
              />
            ))}
          </div>
        </div>
      );
    }

    return (
      <Collapsible
        key={grupo.id}
        open={controlledOpen}
        onOpenChange={(o) => onGrupoOpenChange(grupo.id, o)}
        className="space-y-0.5"
      >
        <CollapsibleTrigger
          type="button"
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-[var(--sidebar-fg-muted)] hover:bg-white/5 hover:text-[var(--sidebar-fg)]"
          aria-expanded={controlledOpen}
        >
          {grupo.icon ? (
            <grupo.icon className="sidebar-nav-icon size-4 shrink-0" />
          ) : null}
          <span className="min-w-0 flex-1 truncate">{grupo.label}</span>
          <ChevronDown
            className={cn(
              "size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none",
              controlledOpen && "rotate-180",
            )}
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="pl-2">
          <div className="space-y-0.5 border-l border-[var(--sidebar-border)] pl-2">
            {items.map((it) => (
              <NavEnlace
                key={it.href}
                item={it}
                active={esRutaActiva(it.href, pathname)}
                colapsado={false}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    );
  };

  return (
    <div
      className={cn(
        "sidebar-surface flex h-full min-h-0 w-full flex-col border-r",
      )}
    >
      <div
        className={cn(
          "flex shrink-0 border-b border-[var(--sidebar-border)] px-2 py-3",
          colapsadoEfectivo
            ? "flex-col items-center gap-2"
            : "flex-row items-center justify-between gap-2 px-3",
        )}
      >
        <BrandLogo
          className={cn(
            "w-auto shrink-0 brightness-0 invert",
            colapsadoEfectivo ? "h-7" : "h-8",
          )}
        />
        <div className="flex items-center gap-1">
          {showClose && onClose ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-[var(--sidebar-fg)] hover:bg-white/10"
              aria-label="Cerrar menú"
              onClick={onClose}
            >
              <X className="size-5" />
            </Button>
          ) : null}
          {modo === "desktop" && onToggleColapsado ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-[var(--sidebar-fg)] hover:bg-white/10"
              aria-label={colapsado ? "Expandir menú" : "Contraer menú"}
              onClick={onToggleColapsado}
            >
              {colapsado ? (
                <ChevronRight className="size-5" />
              ) : (
                <ChevronLeft className="size-5" />
              )}
            </Button>
          ) : null}
        </div>
      </div>

      <nav
        className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain px-2 py-3"
        aria-label="Navegación principal"
        onKeyDown={onNavKeyDown}
      >
        {grupos.map(renderGrupo)}
      </nav>

      <div className="mt-auto shrink-0 space-y-1 border-t border-[var(--sidebar-border)] bg-black/10 px-2 py-3 backdrop-blur-sm">
        <PieNotificaciones
          item={pie.notificaciones}
          active={esRutaActiva(pie.notificaciones.href, pathname)}
          colapsado={colapsadoEfectivo}
          onNavigate={onNavigate}
        />
        <NavEnlace
          item={pie.perfil}
          active={esRutaActiva(pie.perfil.href, pathname)}
          colapsado={colapsadoEfectivo}
          onNavigate={onNavigate}
        />
        {!colapsadoEfectivo ? (
          <>
            <p className="truncate px-3 pt-2 text-sm font-medium text-[var(--sidebar-fg)]">
              {usuario ? nombreCompleto(usuario) : ""}
            </p>
            <p className="truncate px-3 text-xs text-[var(--sidebar-fg-muted)]">
              @{usuario?.username}
            </p>
          </>
        ) : null}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className={cn(
            "mt-2 w-full border-[var(--sidebar-border)] bg-white/10 text-[var(--sidebar-fg)] hover:bg-white/20",
            colapsadoEfectivo && "px-2",
          )}
          onClick={onLogout}
        >
          <LogOut className="size-4" />
          {!colapsadoEfectivo ? "Cerrar sesión" : (
            <span className="sr-only">Cerrar sesión</span>
          )}
        </Button>
      </div>
    </div>
  );
}