"use client";

import { ThemeControls } from "@/components/layout/theme-controls";
import { NotificacionesBell } from "@/features/notificacion/components/notificaciones-bell";

export function BarraUtilidades() {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <ThemeControls size="panel" />
      <NotificacionesBell />
    </div>
  );
}